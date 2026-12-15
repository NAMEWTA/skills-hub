import { readFileSync } from 'node:fs';
import { requireThat } from './target.mjs';
import { schema } from './api.mjs';

export function description(o) {
  return o['body-file'] ? readFileSync(o['body-file'] === '-' ? 0 : o['body-file'], 'utf8').replace(/^\uFEFF/, '') : o.body;
}

export function paging(o) {
  const query = {};
  for (const key of ['page', 'limit']) {
    if (o[key] == null) continue;
    requireThat(/^[1-9]\d*$/.test(o[key]), key + ' 必须是正整数');
    query[key] = o[key];
  }
  return query;
}

function state(o) {
  const value = o.state ?? 'open';
  requireThat(['open','closed','all'].includes(value), '状态应为 open、closed 或 all');
  return value;
}

async function labels(c, base, names) {
  const known = await c.list(base + '/labels', {}, true);
  return names.map(name => {
    const hits = known.filter(l => l.name === name || String(l.id) === name);
    requireThat(hits.length === 1, '标签不存在或名称与 ID 有歧义，请核对完整标签列表');
    return hits[0];
  });
}

async function fields(c, base, o, current) {
  const body = { title: o.title, body: description(o), base: o.base, head: o.head, assignees: o.assignee };
  if (o.label) body.labels = (await labels(c, base, o.label)).map(l => l.id);
  if (o.milestone) {
    requireThat(/^[1-9]\d*$/.test(o.milestone), '--milestone 需要里程碑 ID');
    body.milestone = Number(o.milestone);
  }
  requireThat(Object.values(body).some(v => v !== undefined), '缺少编辑字段');
  if (current?.content_version != null) body.content_version = current.content_version;
  return body;
}

function verifyFields(item, body, number) {
  const missing = [];
  const check = (key, actual) => {
    if (body[key] !== undefined && body[key] !== actual) missing.push(key);
  };
  check('state', item.state);
  check('title', item.title);
  check('body', item.body);
  check('base', item.base?.ref);
  check('milestone', item.milestone?.id);
  if (body.head && body.head.split(':').at(-1) !== item.head?.ref) missing.push('head');
  if (body.labels?.some(id => !item.labels?.some(l => l.id === id))) missing.push('labels');
  if (body.assignees?.some(login => !item.assignees?.some(a => a.login === login))) missing.push('assignees');
  requireThat(item.number === number && !missing.length,
    '#' + number + ' 回读编号或字段不符 ' + missing.join(', ') + '，请核实并补齐，勿重复提交');
  return item;
}

async function review(c, path, pr, o) {
  requireThat([o.approve, o['request-changes'], o.comment].filter(Boolean).length === 1, '请选择一种审查结论');
  const event = o.approve ? 'APPROVED' : o['request-changes'] ? 'REQUEST_CHANGES' : 'COMMENT';
  const body = description(o);
  requireThat(o.approve || body?.trim(), '请提供审查正文');
  const reviews = path + '/reviews';
  const result = await c.request('POST', reviews, { body: { event, body, commit_id: pr.head.sha } });
  const after = await c.get(reviews + '/' + result.id);
  requireThat(after.id === result.id && after.state === event && after.commit_id === pr.head.sha,
    '审查回读的状态或提交与请求不符');
  return after;
}

async function merge(c, path, pr, o) {
  requireThat(pr.state === 'open' && !pr.merged && !pr.draft, '仅能合并已就绪、未合并的开放 PR');
  requireThat(!(o.squash && o.style), '--squash 和 --style 不能同时传入');
  const style = o.squash ? 'squash' : o.style ?? 'merge';
  const spec = await schema(c);
  const options = (spec.definitions ?? spec.components?.schemas)?.MergePullRequestOption?.properties;
  const key = options?.do ? 'do' : options?.Do ? 'Do' : null;
  requireThat(key && options.head_commit_id && options.delete_branch_after_merge, '无法核实合并字段，请先核对当前实例的合并契约');
  requireThat(!o.auto || options.merge_when_checks_succeed, '当前实例未声明自动合并能力');
  requireThat(['merge','squash','rebase','rebase-merge','fast-forward-only'].includes(style) &&
    (!options[key].enum || options[key].enum.includes(style)), '实例不支持该合并方式');
  const body = { [key]: style, head_commit_id: pr.head.sha, delete_branch_after_merge: Boolean(o['delete-branch']) };
  if (o.auto) body.merge_when_checks_succeed = true;
  const { status } = await c.send('POST', path + '/merge', { body });
  const result = await c.get(path);
  requireThat(result.merged || (o.auto && status === 201), '请求已返回但未证实合并，请重新查询 PR');
  return { status: result.merged ? 'merged' : 'scheduled', pull: result };
}

export async function collaboration(c, base, group, action, id, o) {
  const isPR = group === 'pr';
  const root = base + (isPR ? '/pulls' : '/issues');
  if (action === 'list') {
    const query = new URLSearchParams({ ...paging(o), state: state(o) });
    if (!isPR) query.set('type', 'issues');
    if (o.q) query.set('q', o.q);
    if (o.base) query.set('base_branch', o.base);
    if (o.label) {
      const items = await labels(c, base, o.label);
      if (isPR) for (const label of items) query.append('labels', label.id);
      else query.set('labels', items.map(l => l.name).join(','));
    }
    return c.list(root, query, o.all);
  }
  if (action === 'create') {
    requireThat(o.title?.trim() && (!isPR || (o.head && o.base)), '创建需要 --title，PR 还需要 --head 和 --base');
    const body = await fields(c, base, o);
    const result = await c.request('POST', root, { body });
    requireThat(result?.number, '未返回新对象编号');
    const created = await c.get(root + '/' + result.number);
    return verifyFields(created, body, result.number);
  }
  requireThat(/^[1-9]\d*$/.test(id), '请提供仓库内编号');
  const path = root + '/' + id;
  const item = await c.get(path);
  requireThat(String(item?.number) === id && (isPR || !item.pull_request), '对象编号或类型不符，PR 请用 pr 命令');
  const comments = base + '/issues/' + id + '/comments';
  switch (action) {
    case 'view': return o.comments ? { item, comments: await c.list(comments, {}, true) } : item;
    case 'comments': return c.list(comments, paging(o), o.all);
    case 'comment': {
      const text = description(o);
      requireThat(text?.trim(), '缺少评论正文');
      const comment = await c.request('POST', comments, { body: { body: text } });
      const after = await c.get(base + '/issues/comments/' + comment.id);
      requireThat(after.id === comment.id && after.body === text, '评论回读不符');
      return after;
    }
    case 'edit':
    case 'close':
    case 'reopen': {
      const body = action === 'edit' ? await fields(c, base, o, item) : { state: action === 'close' ? 'closed' : 'open' };
      if (body.state === item.state && body.state) return item;
      await c.request('PATCH', path, { body });
      const after = await c.get(path);
      return verifyFields(after, body, item.number);
    }
    case 'diff': return c.request('GET', path + '.diff', { output: o.output });
    case 'reviews':
    case 'files':
    case 'commits': return c.list(path + '/' + action, paging(o), o.all);
    case 'cancel-auto':
      await c.request('DELETE', path + '/merge');
      return c.get(path);
    case 'review':
    case 'merge':
      requireThat(item.head?.sha && (!o['match-head'] || o['match-head'] === item.head.sha), 'PR 头提交不符，请重新审查');
      return action === 'review' ? review(c, path, item, o) : merge(c, path, item, o);
  }
}
