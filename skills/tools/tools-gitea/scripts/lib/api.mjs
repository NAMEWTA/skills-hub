import { readFileSync } from 'node:fs';
import { attachment } from './client.mjs';
import { requireThat, segment } from './target.mjs';

export function readInput(file) {
  const text = readFileSync(file === '-' ? 0 : file, 'utf8').replace(/^\uFEFF/, '');
  try { return JSON.parse(text); } catch { throw new Error('--input 需要 UTF-8 JSON'); }
}

export async function schema(client) {
  for (const path of ['/swagger.v1.json', '/openapi.v1.json']) {
    try {
      const spec = await client.request('GET', path, { root: true });
      if (spec?.paths && (spec.swagger || spec.openapi)) return spec;
    } catch (err) {
      if (![301,302,303,307,308,401,403,404].includes(err.status)) throw err;
    }
  }
  throw new Error('无法读取实例的 API 描述，请核对权限、实例版本和 Swagger 开关');
}

function resolve(spec, node) {
  if (!node?.$ref) return node;
  requireThat(node.$ref.startsWith('#/'), '不解析外部接口引用');
  return node.$ref.slice(2).split('/').reduce((a,b) => a?.[b], spec);
}

function shape(spec, value, depth = 0) {
  const v = resolve(spec, value);
  if (!v || depth > 2) return value?.$ref || v?.type;
  if (v.items) return [shape(spec, v.items, depth + 1)];
  if (v.properties) {
    return { required: v.required, fields: Object.fromEntries(
      Object.entries(v.properties).map(([k,p]) => [k, shape(spec, p, depth + 1)])) };
  }
  return { type: v.type, enum: v.enum, description: v.description, format: v.format };
}

export async function discover(client, action, keyword) {
  const spec = await schema(client);
  const results = [];
  for (const [path, group] of Object.entries(spec.paths)) {
    for (const [key, entry] of Object.entries(group)) {
      if (!/^(get|post|put|patch|delete)$/i.test(key)) continue;
      const { operationId, summary, tags } = entry;
      const row = { operationId, method: key.toUpperCase(), path, summary, tags };
      if (action === 'search') {
        if (Object.values(row).join(' ').toLowerCase().includes(keyword.toLowerCase())) results.push(row);
      } else if (operationId === keyword) {
        const parameters = [...(group.parameters || []), ...(entry.parameters || [])].map(v => resolve(spec, v));
        const body = resolve(spec, entry.requestBody)?.content?.['application/json']?.schema ??
          parameters.find(p => p.in === 'body')?.schema;
        const responses = Object.fromEntries(Object.entries(entry.responses ?? {}).map(([code, v]) => {
          const def = resolve(spec, v);
          const model = def?.schema ?? def?.content?.['application/json']?.schema;
          return [code, model ? shape(spec, model) : def?.description];
        }));
        return { version: spec.info?.version, ...row, parameters: parameters.filter(p => p.in !== 'body'),
          body: shape(spec, body), responses };
      }
    }
  }
  requireThat(action === 'search', '实例未列出该 operationId，先用 api search 查找');
  return results;
}

function pairs(entries = []) {
  return entries.map(item => {
    const split = item.indexOf('=');
    requireThat(split > 0, '参数格式为 name=value');
    return [item.slice(0, split), item.slice(split + 1)];
  });
}

export async function api(client, target, action, value, o) {
  if (action === 'search' || action === 'describe') return discover(client, action, value);
  const [owner, repo] = target.repo?.split('/') ?? [];
  const params = new Map(pairs(o.param));
  requireThat(params.size === (o.param?.length ?? 0), '路径参数重复');
  for (const key of params.keys()) requireThat(value.includes('{' + key + '}'), '路径没有对应占位符 ' + key);
  if (owner && value.includes('{owner}/{repo}')) {
    requireThat(!params.has('owner') && !params.has('repo'), '仓库参数请使用 --repo 指定');
    params.set('owner', owner);
    params.set('repo', repo);
  }
  const path = value.replace(/\{(\w+)\}/g, (_, key) => {
    requireThat(params.has(key), '缺少路径参数 --param ' + key + '=值');
    const part = params.get(key);
    requireThat(part.trim(), '路径参数为空 ' + key);
    return ['owner','repo','org'].includes(key) ? segment(part) : encodeURIComponent(part);
  });
  if (target.path && /^\/repos\/[^/]+\/[^/]+/.test(path) && path !== '/repos/issues/search') {
    const chosen = path.split('/').slice(2,4).map(decodeURIComponent).join('/');
    requireThat(chosen === target.repo, '请求路径与选定仓库不符');
  }
  if (target.repo && /^\/teams\/[^/]+\/repos\//.test(path)) {
    const chosen = path.split('/').slice(4,6).map(decodeURIComponent).join('/');
    requireThat(chosen === target.repo, '团队仓库路径与选定仓库不符');
  }
  const query = pairs(o.query);
  if (o.paginate) return client.list(path, query, true, o.items);
  const body = o.input ? readInput(o.input) : o.file ? await attachment(o.file) : undefined;
  const { data, status, headers } = await client.send(action, path, { body, query, output: o.output });
  if (!o['include-headers']) return data ?? { status };
  return { status, headers: Object.fromEntries([...headers].filter(([k]) =>
    ['content-type','link','x-total-count','retry-after','etag'].includes(k))), data };
}
