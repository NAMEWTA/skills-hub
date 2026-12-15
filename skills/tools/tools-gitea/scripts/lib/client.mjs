import { createWriteStream, openAsBlob } from 'node:fs';
import { rm } from 'node:fs/promises';
import { basename } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createHash } from 'node:crypto';
import { requireThat } from './target.mjs';

export function safePath(path) {
  requireThat(path.startsWith('/') && !path.startsWith('//') && !/[?#\\\s]/.test(path), '只接受实例内路径，查询参数用 --query');
  for (let part of path.split('/')) {
    while (true) {
      requireThat(!/[\x00-\x1f\\]/.test(part) && !part.split('/').some(p => p === '.' || p === '..'), '路径包含越界段');
      if (!/%[0-9a-f]{2}/i.test(part)) break;
      part = decodeURIComponent(part);
    }
  }
  return path;
}

export function redact(value, token) {
  let text = String(value);
  if (token) text = text.replaceAll(token, '[已隐藏]');
  return text.replace(/(https?:\/\/)[^/\s@]+@/gi, '$1[已隐藏]@')
    .replace(/([?&](?:access_token|token|signature|x-amz-signature)=)[^&\s"]+/gi, '$1[已隐藏]');
}

export function printable(data, token) {
  const secret = /^(?:authorization|password|passwd|token|access_token|refresh_token|secret|client_secret|private_key|sha1|secret_key|registration_token|auth_header|authorization_header)$/i;
  return redact(JSON.stringify(data, (key, value) => secret.test(key) && value ? '[已隐藏]' : value), token);
}

export async function attachment(file) {
  const body = new FormData();
  const blob = await openAsBlob(file);
  body.append('attachment', blob, basename(file));
  return body;
}

export function client(target, token) {
  const api = target.base + '/api/v1';
  async function send(method, path, { query, body, root = false, output } = {}) {
    requireThat(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method), '不支持的请求方法');
    requireThat(method === 'GET' || token, '写入需要实例专用令牌');
    const url = new URL((root ? target.base : api) + safePath(path));
    const params = new URLSearchParams(query);
    for (const key of params.keys()) {
      requireThat(!/^(?:token|access_token|sudo)$/i.test(key), '请勿通过查询串传递凭据或代用身份');
    }
    url.search = params.toString();
    const headers = { Accept: output ? '*/*' : 'application/json, text/plain, */*' };
    if (token) headers.Authorization = 'token ' + token;
    if (body !== undefined && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    let response;
    try {
      response = await fetch(url, { method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(output || body instanceof FormData ? 300000 : 60000) });
    } catch (error) {
      throw new Error((error.cause?.code || error.name) + ' 请求失败，请检查地址、网络和受信 CA');
    }
    const { status } = response;
    if (!response.ok) {
      let message;
      if (response.headers.get('content-type')?.includes('json')) {
        const detail = await response.json().catch(() => null);
        if (detail?.message) message = String(detail.message).slice(0, 600);
      } else await response.body?.cancel();
      if (status >= 300 && status < 400) message = '拒绝重定向，请检查实例根地址和资源权限';
      throw Object.assign(new Error('HTTP ' + status + ' ' + redact(message || response.statusText, token)), { status });
    }
    const type = response.headers.get('content-type') || '';
    requireThat(!type.includes('text/html'), '响应是 HTML，请核对实例子路径和登录要求');
    let data;
    if (output) {
      const dest = createWriteStream(output, { flags: 'wx', mode: 0o600 });
      let created = false;
      dest.once('open', () => { created = true; });
      try {
        await pipeline(response.body, dest);
      } catch (e) {
        if (created) await rm(output, { force: true });
        throw e;
      }
      data = { output, bytes: dest.bytesWritten };
    } else {
      requireThat(!type.includes('octet-stream') && !type.includes('application/zip'), '请用 --output 保存二进制内容');
      const raw = await response.text();
      if (!raw) data = null;
      else if (type.includes('json')) {
        try { data = JSON.parse(raw); } catch { throw new Error('服务端返回了无效的 JSON'); }
      } else data = raw;
    }
    return { status, data, headers: response.headers, url };
  }

  async function request(method, path, opts) {
    return (await send(method, path, opts)).data;
  }
  const get = (path, query) => request('GET', path, { query });

  async function list(path, params, all = false, field) {
    const query = new URLSearchParams(params);
    if (!all) return get(path, query);
    const result = [], fingerprints = new Set();
    let page = Number(query.get('page') || 1);
    const start = page;
    let total;
    try {
      for (;;) {
        requireThat(Number.isSafeInteger(page) && page > 0, '分页游标无效');
        query.set('page', String(page));
        const { data, headers, url } = await send('GET', path, { query });
        const key = field ?? ['data','workflow_runs','jobs','artifacts','workflows','runners','tasks'].find(k => Array.isArray(data?.[k]));
        const batch = key ? data?.[key] : data;
        requireThat(Array.isArray(batch) && data.ok !== false, '列表格式异常，包装对象请指定 --items');
        const fingerprint = createHash('sha256').update(JSON.stringify(batch)).digest('hex');
        requireThat(!fingerprints.has(fingerprint), '服务端重复返回同一页');
        fingerprints.add(fingerprint);
        for (const item of batch) result.push(item);
        const link = headers.get('link') || '';
        const next = link.match(/<([^>]+)>\s*;\s*rel="?next"?/i);
        const count = headers.get('x-total-count') ?? data.total_count;
        if (count != null) {
          requireThat(Number.isSafeInteger(Number(count)) && Number(count) >= 0 &&
            (total == null || total === Number(count)), '服务端总数无效或已变化');
          total = Number(count);
        }
        if (next) {
          const dest = new URL(next[1], url);
          requireThat(dest.origin === url.origin && dest.pathname === url.pathname && batch.length, '下一页不属于当前列表或页数据异常');
          // 只采用下一页页号，保留已验证的主机、路径和筛选条件。
          const number = Number(dest.searchParams.get('page'));
          requireThat(number === page + 1, '下一页不连续');
          page = number;
        } else if (!batch.length || /rel="?(?:prev|first|last)"?/i.test(link) || (start === 1 && result.length === total)) {
          requireThat(start !== 1 || !Number.isFinite(total) || result.length === total, '返回条数与服务端总数不一致');
          return result;
        } else page++;
      }
    } catch (err) {
      throw new Error('第 ' + page + ' 页未完成，已读取 ' + result.length + ' 条，不能当作全量。' + err.message);
    }
  }
  return { send, get, request, list };
}
