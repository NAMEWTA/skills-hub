import { spawnSync } from 'node:child_process';

export function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

export function segment(value) {
  requireThat(value && !/[/\\\x00-\x1f?#]/.test(value) && !/^\.\.?$/.test(value), '无效的路径段');
  return encodeURIComponent(value);
}

function webRoot(value) {
  const url = new URL(value);
  requireThat(/^https?:$/.test(url.protocol) && !url.username && !url.password &&
    !url.search && !url.hash && !/(^|\.)github\.com$/i.test(url.hostname), '请指定 Gitea 实例根地址，不带凭据、查询串或片段');
  return url.href.replace(/\/+$/, '');
}

export function parseTarget(value, remote = false) {
  const scp = value.match(/^(?:[^/@:]+@)?(\[[^\]]+\]|[^/:]+):(?!(?:\/\/))(.+)$/);
  const url = new URL(scp ? 'ssh://' + scp[1] + '/' + scp[2] : value);
  const ssh = ['ssh:', 'git:'].includes(url.protocol);
  requireThat(ssh || /^https?:$/.test(url.protocol), '只识别 HTTP(S)、SSH 或 Git 远端');
  requireThat(remote || (!url.password && (ssh || !url.username)), '仓库链接不能携带凭据');
  const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  let object;
  if (!remote) {
    const match = parts.slice(2).findIndex((v, i) =>
      (['issues', 'pulls'].includes(v) && /^\d+$/.test(parts[i + 3])) ||
      (v === 'releases' && parts[i + 3] === 'tag' && parts[i + 4]));
    if (match >= 0) {
      const [kind, id, ...tag] = parts.splice(match + 2);
      object = { kind, id: kind === 'releases' ? tag.join('/') : id };
    }
  }
  requireThat(parts.length >= 2, '仓库地址缺少 owner/repo');
  const [owner, name] = parts.splice(-2);
  const repo = name.replace(/\.git$/, '');
  segment(owner);
  segment(repo);
  // SSH 端口不能用作 Web 端口。
  const root = webRoot((ssh ? 'https:' + '//' + url.hostname : url.origin) + '/' + parts.map(segment).join('/'));
  return { root, repo: owner + '/' + repo, ssh, object };
}

function git(args, input) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
  delete env.GITEA_TOKEN;
  const result = spawnSync('git', args, { input, encoding: 'utf8', env, windowsHide: true, timeout: 10000 });
  return result.status === 0 ? result.stdout.trim() : '';
}

function fromGit(remote, host) {
  const names = git(['remote']).split(/\r?\n/).filter(Boolean);
  requireThat(!remote || names.includes(remote), '指定的 Git remote 不存在');
  const found = new Map();
  for (const name of remote ? [remote] : names) {
    const value = git(['remote', 'get-url', '--', name]);
    if (!value) continue;
    let t;
    try { t = parseTarget(value, true); } catch { continue; }
    if (host && !matches(t, host)) continue;
    found.set(t.root + '/' + t.repo, t);
  }
  requireThat(found.size <= 1, '多个候选远端，请用 --remote 或 --repo 明确目标仓库');
  return found.values().next().value;
}

function matches(target, root) {
  return target.ssh ? new URL(target.root).hostname === new URL(root).hostname : target.root === root;
}

export function resolveTarget(o, needsRepo, env = process.env) {
  const host = o.host || env.GITEA_HOST;
  const root = host && webRoot(host);
  const spec = o.repo || (!o.remote && env.GITEA_REPO);
  requireThat(!(o.repo && o.remote), '--repo 和 --remote 只能指定一个');
  let t;
  if (spec && !spec.includes('://') && !spec.includes(':')) {
    const parts = spec.split('/');
    requireThat(parts.length === 2, '--repo 请传 owner/repo 或完整链接');
    parts.forEach(segment);
    t = { ...(root ? { root } : fromGit()), repo: spec };
  } else if (spec) {
    t = parseTarget(spec);
  } else if (needsRepo || o.remote || !root) {
    t = fromGit(o.remote, root);
  }
  requireThat(!root || !t || matches(t, root), '目标链接与已指定的实例不一致');
  const base = root || t?.root;
  requireThat(base && (!needsRepo || t?.repo) && (!o.remote || t), '请核对实例和仓库，使用 --host、--repo 或 --remote 指定');
  requireThat(!t?.ssh || root, 'SSH 只能确定仓库，请用 --host 或 GITEA_HOST 指定 Web 根地址');
  requireThat(root || !base.startsWith('http:'), '明文 HTTP 必须显式指定实例根地址');
  const repo = t?.repo;
  return { base, repo, object: t?.object, bound: Boolean(root),
    path: repo ? '/repos/' + repo.split('/').map(segment).join('/') : undefined };
}

export function credential(target, o, env = process.env) {
  if (o.anonymous) return '';
  const user = o['credential-user'] || env.GITEA_CREDENTIAL_USER;
  if (!user && !env.GITEA_TOKEN) return '';
  requireThat(target.bound, '向实例发送凭据前请用 GITEA_HOST 或 --host 绑定地址');
  requireThat(!env.GITEA_HOST || webRoot(env.GITEA_HOST) === target.base, '当前凭据属于另一实例，请切换环境或使用 --anonymous');
  if (env.GITEA_TOKEN && !o['credential-user']) {
    requireThat(env.GITEA_HOST, '使用环境令牌时必须以 GITEA_HOST 绑定实例');
    return env.GITEA_TOKEN;
  }
  // 只查询用户明确登记的 API 专用账号，避免使用 clone 的密码。
  const url = new URL(target.base + '/api/v1');
  const key = { protocol: url.protocol.slice(0, -1), host: url.host, path: decodeURIComponent(url.pathname.slice(1)), username: user };
  requireThat(!Object.values(key).some(v => /[\r\n\0]/.test(v)), '无效的凭据上下文');
  const input = Object.entries(key).map(([k,v]) => k + '=' + v).join('\n') + '\n\n';
  const answer = git(['-c', 'credential.useHttpPath=true', '-c', 'credential.interactive=false', 'credential', 'fill'], input);
  const fields = new Map(answer.split(/\r?\n/).map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]));
  requireThat(fields.get('password') && Object.entries(key).every(([k,v]) => fields.get(k) === v),
    '未找到匹配的 Git API 凭据，请核对实例、专用账号或改用 GITEA_TOKEN');
  return fields.get('password');
}
