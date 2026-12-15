import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { once } from 'node:events';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTarget } from '../skills/tools/tools-gitea/scripts/lib/target.mjs';

const cli = fileURLToPath(new URL('../skills/tools/tools-gitea/scripts/gitea.mjs', import.meta.url));
const secret = 'mock-test-credential';

async function fixture(t, handler) {
  const dir = mkdtempSync(join(tmpdir(), 'gitea test '));
  const calls = [];
  const server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const url = new URL(req.url, host);
    const body = Buffer.concat(chunks);
    const call = { path: url.pathname.replace(/^\/git\/api\/v1/, ''), query: url.searchParams,
      method: req.method, auth: req.headers.authorization, type: req.headers['content-type'],
      body: body.length && req.headers['content-type'] === 'application/json' ? JSON.parse(body) : body };
    calls.push(call);
    res.setHeader('Content-Type', 'application/json');
    const result = handler(call, res, calls);
    if (!res.writableEnded) res.end(JSON.stringify(result));
  });
  // Windows 可把 6000、6667 等 Fetch 禁用的端口分给 listen(0)。
  for (let n = 0; ; n++) {
    server.listen(randomInt(16000, 65536), '127.0.0.1');
    try { await once(server, 'listening'); break; }
    catch (err) { if (n >= 9 || !['EADDRINUSE','EACCES'].includes(err.code)) throw err; }
  }
  const host = 'http://127.0.0.1:' + server.address().port + '/git';
  t.after(() => { server.close(); rmSync(dir, { recursive: true, force: true }); });
  async function run(args, { input = '', fail = false, env = {} } = {}) {
    const proc = spawn(process.execPath, [cli, ...args], { cwd: dir, windowsHide: true,
      env: { ...process.env, GITEA_TOKEN: secret, GITEA_REPO: 'team/demo', GITEA_HOST: host, GITEA_CREDENTIAL_USER: '', ...env } });
    let out = '', err = '';
    proc.stdout.setEncoding('utf8').on('data', s => { out += s; });
    proc.stderr.setEncoding('utf8').on('data', s => { err += s; });
    proc.stdin.end(input);
    const [code] = await once(proc, 'close');
    assert.ok(!(out + err).includes(secret));
    assert.equal(code, fail ? 1 : 0, err || out);
    if (fail) return err;
    return JSON.parse(out);
  }
  return { dir, host, calls, run };
}

test('目标定位保留 Web 子路径和端口，SSH 独立解析，不向其他实例发令牌', async t => {
  assert.equal(parseTarget('ssh://git@forge.example:2222/a/b.git').root, 'https://forge.example');
  assert.equal(parseTarget('git@forge.example:a/b.git').repo, 'a/b');
  assert.throws(() => parseTarget('git@github.com:a/b.git'));
  const { dir, host, calls, run } = await fixture(t, () => ({ full_name: 'team/demo', number: 31 }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, windowsHide: true });
  git('init', '-q');
  git('remote', 'add', 'origin', host + '/team/demo.git');
  const env = { GITEA_REPO: '' };
  await run(['repo','view'], { env });
  git('remote','add','fork',host + '/other/demo.git');
  assert.match(await run(['repo','view'], { env, fail: true }), /多个候选/);
  await run(['repo','view','--remote','origin']);
  await run(['pr','view','31','--repo',host + '/team/demo/pulls/31']);
  await run(['repo','view','--host',host], { env: { GITEA_HOST: '' }, fail: true });
  for (const args of [
    ['issue','close','31','--repo',host + '/team/demo/pulls/31'],
    ['repo','view','--host',host + '/other'], ['api','GET','//example.com/x'],
    ['api','GET','/repos/%252e%252e/%2E%2e/admin'], ['api','GET','/user','--query','token=bad'],
    ['issue','close','31','--anonymous'], ['issue','close','31','--all'],
    ['issue','close','31','--repo',''], ['pr','merge','31','--match-head',' '],
    ['api','PATCH','/repos/other/demo/issues/1'], ['api','DELETE','/repos/team/other'],
    ['api','PUT','/teams/3/repos/{org}/{repo}','--param','org=other','--param','repo=demo'],
    ['api','PATCH','/repos/{owner}/{repo}/issues/1','--param','repo=other'],
  ]) await run(args, { fail: true });
  assert.deepEqual(calls.map(c => c.path), ['/repos/team/demo','/repos/team/demo','/repos/team/demo/pulls/31']);
  assert.ok(calls.every(c => c.auth === 'token ' + secret));
});

test('短页、包装对象、重复页、总数不符、重定向和拒绝响应', async t => {
  const { run, calls } = await fixture(t, ({ path, query }, res) => {
    const page = Number(query.get('page'));
    if (path === '/repos/search') return { ok: true, data: page <= 2 ? [page] : [] };
    if (path.endsWith('/runs')) return { total_count: 2, workflow_runs: [page] };
    if (path === '/cycle') return [1];
    if (path === '/lost') { if (page === 1) res.setHeader('X-Total-Count', '4'); return page === 1 ? [1] : []; }
    if (path === '/short') { res.setHeader('X-Total-Count', '5'); return page === 1 ? [1] : []; }
    if (path === '/bad') { res.setHeader('Link', '<https://example.com/bad?page=2>; rel="next"'); return [1]; }
    if (path === '/redirect') { res.writeHead(302, { location: '/user' }); return {}; }
    res.statusCode = 403;
    return { message: 'scope missing ' + secret };
  });
  for (const path of ['/repos/search', '/repos/team/demo/actions/runs']) {
    assert.deepEqual(await run(['api','GET',path,'--paginate']), [1,2]);
  }
  for (const path of ['/cycle','/short','/bad','/lost']) {
    assert.match(await run(['api','GET',path,'--paginate'], { fail: true }), /未完成/);
  }
  assert.match(await run(['api','GET','/redirect'], { fail: true }), /重定向/);
  assert.equal(calls.some(c => c.path === '/user'), false);
  assert.match(await run(['whoami'], { fail: true }), /403.*隐藏/);
});

test('Issue 分页取标签 ID、保留 Markdown、读回指派，拒绝误关 PR', async t => {
  const { dir, calls, run } = await fixture(t, ({ path, query, method }, res) => {
    if (path.endsWith('/labels')) {
      res.setHeader('X-Total-Count', '2');
      return query.get('page') === '1' ? [{ id: 1, name: 'foo' }] : [{ id: 2, name: '修复' }];
    }
    if (path.endsWith('/issues') && method === 'GET') return [];
    if (path.endsWith('/issues/9')) return { number: 9, pull_request: {} };
    return { number: 7, title: '测试', body: '# 测试\n`$hello`\n', labels: [{ id: 2 }], assignees: [{ login: 'test' }] };
  });
  writeFileSync(join(dir,'正文.md'), '# 测试\n`$hello`\n');
  await run(['issue','list','--state','all']);
  assert.equal(calls[0].query.get('type'),'issues');
  await run(['issue','create','--title','测试','--body-file','正文.md','--label','修复','--assignee','test']);
  assert.deepEqual(calls.at(-2).body, { title: '测试', body: '# 测试\n`$hello`\n', labels: [2], assignees: ['test'] });
  assert.equal(calls.at(-1).path, '/repos/team/demo/issues/7');
  await run(['issue','close','9'], { fail: true });
  await run(['issue','create','--title','测试','--label','缺失'], { fail: true });
  assert.equal(calls.filter(c => c.method !== 'GET').length, 1);
  assert.match(await run(['issue','edit','7','--title','新标题'], {fail:true}), /回读.*title/);
  await run(['pr','list','--label','foo','--label','修复']);
  assert.deepEqual(calls.at(-1).query.getAll('labels'), ['1','2']);
});

test('PR 走独立评论与评审路径，锁定审查头，兼容两版合并字段和排队状态', async t => {
  let field = 'do', state = 'APPROVED';
  const { calls, run } = await fixture(t, ({ path, method }, res) => {
    if (path.endsWith('swagger.v1.json')) return { swagger: '2.0', paths: {}, definitions: {
      MergePullRequestOption: { properties: { [field]: {}, head_commit_id: {}, delete_branch_after_merge: {}, merge_when_checks_succeed: {} } },
    } };
    if (path.endsWith('/merge')) { res.statusCode = 201; return; }
    if (method === 'POST' || path.endsWith('/8')) return { id: 8, body: '说明', state, commit_id: 'abc' };
    return { number: 3, state: 'open', merged: false, head: { sha: 'abc' } };
  });
  await run(['pr','comment','3','--body','说明']);
  assert.equal(calls.at(-2).path, '/repos/team/demo/issues/3/comments');
  await run(['pr','review','3','--approve','--match-head','abc']);
  assert.deepEqual(calls.at(-2).body, { event: 'APPROVED', commit_id: 'abc' });
  state = 'PENDING';
  assert.match(await run(['pr','review','3','--approve'], {fail:true}), /审查回读/);
  await run(['pr','merge','3','--match-head','def'], { fail: true });
  for (field of ['Do','do']) {
    assert.equal((await run(['pr','merge','3','--squash','--auto'])).status, 'scheduled');
    assert.deepEqual(calls.at(-2).body, { [field]: 'squash', head_commit_id: 'abc', delete_branch_after_merge: false, merge_when_checks_succeed: true });
  }
  assert.equal(calls.filter(c => c.path.endsWith('/merge')).length,2);
});

test('Release 附件按 ID 上传下载，禁止覆盖文件和跨站下载', async t => {
  let external = false;
  const { dir, host, calls, run } = await fixture(t, ({ path }, res) => {
    const asset = { id: 4, name: 'a.bin', size: 3, uuid: 'abc',
      browser_download_url: (external ? 'https://other.example' : host) + '/attachments/abc' };
    if (path.endsWith('/tags/v1')) return { id: 11, tag_name: 'v1' };
    if (path === '/git/attachments/abc') { res.setHeader('Content-Type','application/octet-stream'); res.end(Buffer.from([3,0,255])); return; }
    if (path.endsWith('/assets') && calls.at(-1).method === 'GET') return calls.length < 3 ? [] : [asset];
    return asset;
  });
  writeFileSync(join(dir,'a.bin'), Buffer.from([3,0,255]));
  await run(['release','upload','v1','a.bin']);
  assert.equal(calls[2].path, '/repos/team/demo/releases/11/assets');
  assert.match(calls[2].body.toString(), /name="attachment"; filename="a.bin"/);
  const download = ['release','download','v1','a.bin','--output','saved.bin'];
  await run(download);
  await run(download, { fail: true });
  assert.deepEqual(readFileSync(join(dir,'saved.bin')),Buffer.from([3,0,255]));
  external = true;
  assert.match(await run(download, { fail: true }), /同实例/);
  await run(['release','delete','v1','--confirm-id','10'], { fail: true });
  assert.equal(calls.filter(c => c.method !== 'GET').length,1);
});

test('OpenAPI 3 降级与非仓库路径，管理类写入仅指向模拟实例', async t => {
  const { run, calls } = await fixture(t, ({ path },res) => {
    if (path.endsWith('swagger.v1.json')) { res.statusCode = 404; return {}; }
    if (path.endsWith('openapi.v1.json')) return { openapi: '3.0.0', paths: { '/admin/users': { post: {
      operationId: 'adminCreateUser', requestBody: { content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
    } } }, components: { schemas: { User: { properties: { login: { type: 'string' } } } } } };
    if (path === '/admin/users') return { token: 'hidden', login: 'mock' };
    return { ok: true };
  });
  const env = { GITEA_REPO: '' };
  assert.equal((await run(['api','search','users'],{ env }))[0].method, 'POST');
  assert.equal((await run(['api','describe','adminCreateUser'],{ env })).body.fields.login.type,'string');
  const data = await run(['api','POST','/admin/users','--input','-'], { env, input: '{"login":"mock"}' });
  assert.equal(data.token,'[已隐藏]');
  assert.equal(calls.at(-1).body.login,'mock');
  await run(['api','GET','/orgs/{org}/teams','--param','org=team'],{ env });
  assert.equal(calls.at(-1).path, '/orgs/team/teams');
  await run(['api','PUT','/teams/{id}/repos/{org}/{repo}','--param','id=3','--param','org=team','--param','repo=demo'],{env});
  assert.equal(calls.at(-1).path, '/teams/3/repos/team/demo');
  await run(['api','GET','/repos/{owner}/{repo}/branches/{branch}','--param','branch=fix/login']);
  assert.equal(calls.at(-1).path, '/repos/team/demo/branches/fix%2Flogin');
});

test('Git 凭据按实例端口、子路径和专用账号精确查询，禁止回落到不同账号', async t => {
  const { dir, host, calls, run } = await fixture(t, () => ({ full_name: 'team/demo' }));
  // 隔离系统配置，只使用临时目录里的合成凭据。
  writeFileSync(join(dir, 'config'), '[credential]\n  helper = store --file=fake-store\n');
  const key = new URL(host + '/api/v1');
  key.username = 'api-bot';
  key.password = secret;
  writeFileSync(join(dir, 'fake-store'), key.href + '\n');
  const env = { GITEA_TOKEN: '', GITEA_CREDENTIAL_USER: 'api-bot', GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: join(dir,'config'), GIT_CONFIG_COUNT: '0', GIT_ASKPASS: '', SSH_ASKPASS: '' };
  await run(['repo','view'], { env });
  assert.equal(calls[0].auth, 'token ' + secret);
  await run(['repo','view','--credential-user','other'], { env, fail:true });
  await run(['repo','view'], { env:{...env,GITEA_HOST:host + '/other'}, fail:true });
  assert.equal(calls.length,1);
});

test('发布草稿、已有标签约束、重复发布和回读不符', async t => {
  let release, tag, mismatch = false;
  const { run, calls } = await fixture(t, ({ path, method, body }, res) => {
    if (method === 'POST') {
      release = { id: 13, ...body };
      return release;
    }
    if (method === 'PATCH') {
      if (!mismatch) Object.assign(release,body);
      if (!release.draft) tag = { commit: { sha:'abc' } };
      return release;
    }
    if (path.endsWith('/releases')) return [];
    const item = path.includes('/releases/') ? release : tag;
    if (!item) res.statusCode = 404;
    return item;
  });
  assert.match(await run(['release','create','v1','--verify-tag'], {fail:true}), /已有标签/);
  const draft = await run(['release','create','v1','--draft','--target','main','--title','草稿']);
  assert.equal(draft.draft,true);
  await run(['release','create','v1','--draft'], {fail:true});
  assert.equal(calls.filter(c => c.method === 'POST').length,1);
  assert.equal((await run(['release','publish','v1'])).tag.commit.sha,'abc');
  mismatch = true;
  assert.match(await run(['release','edit','v1','--title','修订版'], {fail:true}), /回读/);
  await run(['release','publish','v1'],{fail:true});
});
