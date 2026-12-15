import { basename } from 'node:path';
import { statSync } from 'node:fs';
import { attachment } from './client.mjs';
import { description, paging } from './collaboration.mjs';
import { requireThat } from './target.mjs';

export async function releases(c, target, action, args, o) {
  const root = target.path + '/releases';
  const [tag, file] = args;
  if (action === 'list') {
    const query = paging(o);
    if (o.draft) query.draft = 'true';
    if (o.prerelease) query['pre-release'] = 'true';
    return c.list(root, query, o.all);
  }
  requireThat(tag && !tag.startsWith('-'), '请提供准确的发布标签');
  const key = encodeURIComponent(tag);
  const byTag = async () => {
    try { return await c.get(root + '/tags/' + key); }
    catch (e) {
      if (e.status !== 404) throw e;
      // 部分版本的按标签查询不返回草稿。
      return (await c.list(root, { draft: 'true' }, true)).find(r => r.tag_name === tag);
    }
  };
  const release = await byTag();
  if (action === 'create' || action === 'edit' || action === 'publish') {
    const create = action === 'create';
    requireThat(create ? !release : release?.id && release.tag_name === tag,
      create ? '已存在同标签的发布，请核对后使用 edit 或 publish' : '找不到目标发布');
    if (action === 'publish') requireThat(release.draft, '目标已发布');
    const draft = action === 'publish' ? false : o.draft || (create ? false : undefined);
    const body = { name: o.title, body: description(o), target_commitish: o.target,
      draft, prerelease: o.prerelease };
    if (create) body.tag_name = tag;
    requireThat(Object.values(body).some(v => v !== undefined), '缺少编辑字段');
    if (draft === false || o.target || o['verify-tag']) {
      let existing;
      try { existing = await c.get(target.path + '/tags/' + key); }
      catch (e) { if (e.status !== 404) throw e; }
      if (o['verify-tag']) requireThat(existing?.commit?.sha, '要求使用已有标签，未找到目标标签');
      if (o.target && existing) {
        const commit = await c.get(target.path + '/commits/' + encodeURIComponent(o.target));
        requireThat(commit.sha && existing.commit?.sha === commit.sha, '标签指向与目标提交不一致');
      }
      requireThat(existing || o.target || release?.target_commitish || draft, '创建新标签请明确 --target 分支或提交');
    }
    const result = await c.request(create ? 'POST' : 'PATCH', create ? root : root + '/' + release.id, { body });
    const after = await c.get(root + '/' + result.id);
    requireThat(after.id === result.id && after.tag_name === tag &&
      Object.entries(body).every(([k,v]) => v === undefined || after[k] === v), '发布回读字段与请求不符');
    if (after.draft) return after;
    const actual = await c.get(target.path + '/tags/' + key);
    return { release: after, tag: actual };
  }
  requireThat(release?.id && release.tag_name === tag, '找不到目标发布，请检查草稿可见性与标签');
  if (action === 'view') return release;
  const path = root + '/' + release.id;
  if (action === 'delete') {
    requireThat(o['confirm-id'] === String(release.id), '删除前请用 --confirm-id 指定已核对的 Release ID');
    await c.request('DELETE', path);
    try { await c.get(path); }
    catch (e) {
      if (e.status === 404) return { deleted: release.id, tag_name: tag };
      throw e;
    }
    throw new Error('Release 仍然可见');
  }
  const assets = await c.get(path + '/assets');
  if (action === 'assets') return assets;
  const name = o.name ?? basename(file);
  if (action === 'upload') {
    requireThat(!assets.some(a => a.name === name), '存在同名附件，请先核对，未覆盖');
    const result = await c.request('POST', path + '/assets', { query: { name }, body: await attachment(file) });
    const actual = await c.get(path + '/assets/' + result.id);
    requireThat(actual.name === name && actual.size === statSync(file).size, '附件名称或大小核对失败');
    return actual;
  }
  const hits = assets.filter(a => a.name === file);
  requireThat(hits.length === 1 && o.output, '下载需要唯一的附件名和 --output 路径');
  const asset = hits[0];
  const url = new URL(asset.browser_download_url, target.base + '/');
  const base = new URL(target.base + '/');
  requireThat(url.origin === base.origin && url.pathname.startsWith(base.pathname) &&
    !url.search && !url.hash && !url.username && !url.password, '仅下载同实例的附件');
  const relative = '/' + url.pathname.slice(base.pathname.length);
  const repoPath = target.path.slice('/repos'.length);
  requireThat((asset.uuid && relative === '/attachments/' + asset.uuid) ||
    relative.startsWith(repoPath + '/releases/download/'), '未识别的附件下载路径');
  const saved = await c.request('GET', relative, { root: true, output: o.output });
  requireThat(saved.bytes === asset.size, '下载大小与附件不匹配，请核对文件');
  return saved;
}
