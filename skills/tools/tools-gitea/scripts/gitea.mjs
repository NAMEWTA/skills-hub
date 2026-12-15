import { parseArgs } from 'node:util';
import { credential, requireThat, resolveTarget } from './lib/target.mjs';
import { client, printable, redact } from './lib/client.mjs';
import { api } from './lib/api.mjs';
import { collaboration, paging } from './lib/collaboration.mjs';
import { releases } from './lib/release.mjs';

const common = 'host repo remote credential-user anonymous json';
const pages = 'page limit all';
const body = 'body body-file';
const edit = 'title assignee milestone ' + body;
const thread = {
  view: 'comments', comments: pages, comment: body, close: '', reopen: '',
};
const release = 'title target prerelease verify-tag ' + body;
const write = 'query param input file include-headers';
const commands = {
  version: { '': '' }, whoami: { '': '' }, repo: { view: '' },
  issue: { ...thread, list: pages + ' state label q', create: edit + ' label', edit },
  pr: { ...thread, list: pages + ' state label base', create: edit + ' label head base', edit: edit + ' base',
    diff: 'output', files: pages, commits: pages, reviews: pages,
    review: body + ' approve request-changes comment match-head',
    merge: 'match-head style squash auto delete-branch', 'cancel-auto': '' },
  label: { list: pages }, milestone: { list: pages + ' state' },
  search: { issues: pages + ' q type state owner' },
  release: { list: pages + ' draft prerelease', view: '', assets: '', create: release + ' draft',
    edit: release + ' draft', publish: 'verify-tag', delete: 'confirm-id', upload: 'name', download: 'output' },
  api: { search: '', describe: '', GET: 'param query paginate items include-headers output',
    POST: write, PATCH: write, PUT: write, DELETE: write },
};
const flags = new Set('anonymous json all comments approve request-changes comment squash auto delete-branch draft prerelease verify-tag paginate include-headers help'.split(' '));
const multiple = new Set(['label','query','param','assignee']);
const optionNames = [common, 'help', ...Object.values(commands).flatMap(Object.values)].join(' ').split(' ').filter(Boolean);
const options = Object.fromEntries(optionNames.map(key => [key, {
  type: flags.has(key) ? 'boolean' : 'string', multiple: multiple.has(key),
}]));
const globals = common.split(' ');

function argsFor(group, action) {
  if (group === 'api') return action === 'search' ? '<关键词>' : action === 'describe' ? '<operationId>' : '</路径>';
  if (['list','create'].includes(action) && group !== 'release') return '';
  if (group === 'release' && action !== 'list') return '<tag>' +
    (action === 'upload' ? ' <文件>' : action === 'download' ? ' <附件名>' : '');
  return ['pr','issue'].includes(group) ? '<编号>' : '';
}

function help(group, action) {
  console.log('node gitea.mjs <命令> [子命令] [参数]   输出 JSON，退出 0 成功，1 请求或参数失败');
  console.log('通用参数   --host 实例根地址  --repo owner/repo或链接  --remote 远端名  --credential-user 专用账号  --anonymous  --json');
  console.log('环境变量   GITEA_HOST  GITEA_TOKEN  GITEA_CREDENTIAL_USER  GITEA_REPO');
  console.log('正文用 --body-file 文件，--input 文件传 JSON，文件名 - 读取标准输入。--param 和 --query 用 键=值。');
  for (const [g, actions] of Object.entries(commands)) {
    if (group && group !== g) continue;
    if (!group) console.log(g.padEnd(12), Object.keys(actions).join(' '));
    else for (const [a, names] of Object.entries(actions)) {
      if (action && action !== a) continue;
      console.log(g, a, argsFor(g, a), names.split(' ').filter(Boolean).map(k =>
        '--' + k + (flags.has(k) ? '' : ' <值>') + (multiple.has(k) ? '…' : '')).join(' '));
    }
  }
}

let token = '';
let writing = false;
async function main() {
  const { values: o, positionals: [group, action = '', ...args], tokens } =
    parseArgs({ options, allowPositionals: true, tokens: true });
  if (!group || o.help) return help(group, action);
  requireThat(Object.hasOwn(commands, group) && Object.hasOwn(commands[group], action), '未知命令，请用 --help 核对');
  const allowed = commands[group][action].split(' ');
  const seen = new Set();
  for (const { kind, name, value } of tokens) {
    if (kind !== 'option') continue;
    requireThat(globals.includes(name) || allowed.includes(name), '该命令不支持 --' + name);
    requireThat(multiple.has(name) || !seen.has(name), '参数重复 --' + name);
    requireThat(name === 'body' || value == null || value.trim(), '参数值为空 --' + name);
    seen.add(name);
  }
  requireThat(!(o.body != null && o['body-file']) && !(o.input && o.file) &&
    !(o.paginate && (o.output || o['include-headers'])) && (!o.items || o.paginate), '输入或输出选项冲突');
  const expected = argsFor(group, action);
  requireThat(args.length === (expected ? expected.split(' ').length : 0), '请检查位置参数 ' + expected);
  const needsRepo = group === 'api' ? args[0].includes('{owner}/{repo}') :
    !['search','version','whoami'].includes(group);
  const target = resolveTarget(o, needsRepo);
  if (target.object) {
    const kind = { issue: 'issues', pr: 'pulls', release: 'releases' }[group];
    requireThat(kind === target.object.kind && args[0] === target.object.id &&
      action !== 'create', '命令与链接指向的对象不符，请使用对象对应的命令和编号');
  }
  token = credential(target, o);
  writing = group === 'api' ? ['POST','PATCH','DELETE','PUT'].includes(action) :
    ['edit','create','comment','close','reopen','review','merge','cancel-auto','upload','publish','delete'].includes(action);
  requireThat(!writing || token, '请绑定实例并提供 GITEA_TOKEN 或专用 Git 凭据');
  const c = client(target, token);
  const base = target.path;
  let result;
  switch (group) {
    case 'version': result = await c.get('/version'); break;
    case 'whoami': result = await c.get('/user'); break;
    case 'repo': result = await c.get(base); break;
    case 'api': result = await api(c, target, action, args[0], o); break;
    case 'release': result = await releases(c, target, action, args, o); break;
    case 'search': {
      const query = { ...paging(o), type: o.type ?? 'issues', state: o.state ?? 'open' };
      if (o.owner) query.owner = o.owner;
      if (o.q) query.q = o.q;
      result = await c.list('/repos/issues/search', query, o.all);
      break;
    }
    case 'milestone':
    case 'label': {
      const query = paging(o);
      if (o.state) query.state = o.state;
      result = await c.list(base + '/' + group + 's', query, o.all);
      break;
    }
    default: result = await collaboration(c, base, group, action, args[0], o);
  }
  console.log(typeof result === 'string' && !o.json ? redact(result, token) : printable(result, token));
}

try { await main(); }
catch (error) {
  const message = error instanceof SyntaxError || error.code === 'ERR_INVALID_URL' ? '输入格式错误' : error.message;
  console.error(redact(message, token || process.env.GITEA_TOKEN) + (writing ? '。请先回读目标，确认是否已生效再决定重试。' : ''));
  process.exitCode = 1;
}
