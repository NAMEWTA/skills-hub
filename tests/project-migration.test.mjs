import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createInstaller, main, repositoryRoot } from '../install.mjs';
import { temporary, write, snapshot, command, isolatedGitEnvironment } from './helpers.mjs';

const version = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'package.json'), 'utf8')).version;
const hub = '.agents/skills-hub';
const record = hub + '/version.json';
function install(root, ...args) {
  return command(process.execPath, [path.join(repositoryRoot, 'install.mjs'), 'install', '--skill', ...args], { cwd: root });
}

test('安装前只认项目本地版本，部分更新和同版重装不误报', t => {
  const root = temporary(t);
  const file = write(path.join(root, record), '{"version":"0.0.1"}\n');
  const first = install(root, 'dev-intake');
  assert.equal(first.status, 0, first.stderr);
  assert.ok(first.stdout.includes('项目未安装 → 本次安装 ' + version), first.stdout);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)), { version });
  fs.unlinkSync(file);
  const before = snapshot(root);
  const preview = install(root, 'dev-intake', '--dry-run');
  assert.match(preview.stdout, /已安装，版本未知/);
  assert.deepEqual(snapshot(root), before);
  assert.equal(install(root, 'dev-intake').status, 0);
  fs.writeFileSync(file, '{"version":"0.0.1"}');
  const upgrade = install(root, 'dev-workflow');
  assert.ok(upgrade.stdout.includes('项目已安装 0.0.1 → 本次安装 ' + version), upgrade.stdout);
  assert.match(upgrade.stdout, /未选/);
  const stamp = fs.statSync(file, { bigint: true }).mtimeNs;
  assert.ok(install(root, 'dev-workflow').stdout.includes('项目已安装 ' + version));
  assert.equal(fs.statSync(file, { bigint: true }).mtimeNs, stamp);
  fs.writeFileSync(file, '{"version":"not-semver"}');
  assert.match(install(root, 'dev-workflow').stdout, /版本未知.*version\.json/s);
  assert.deepEqual(JSON.parse(fs.readFileSync(file)), { version });
  for (const invalid of ['{', '{"version":"1.0.0","mine":true}']) {
    fs.writeFileSync(file, invalid);
    const result = install(root, 'dev-workflow');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /version\.json/);
    assert.equal(fs.readFileSync(file, 'utf8'), invalid);
  }
});

test('旧资料和临时目录整体移动，迁移所选领域并保护本机映射和工作树', t => {
  const root = temporary(t, '迁移 测试 ');
  const domains = ['dev', 'home', 'ops', 'system'];
  for (const domain of domains) {
    write(path.join(root, '.agents', domain, 'source/.history'), domain);
    write(path.join(root, 'temp', domain, 'run/.raw'), domain);
  }
  write(path.join(root, '.agents/home/AGENTS.md'), '已有入口');
  write(path.join(root, '.agents/home/local.json'), '私有数据');
  write(path.join(root, '.agents/dev/notes/subsystems/AGENTS.md'), '用户索引');
  write(path.join(root, 'temp/other/artifact'), '无关内容');
  write(path.join(root, 'AGENTS.md'), '用户项目');
  write(path.join(root, '.gitignore'), '/.agents/dev/worktree/\n/.agents/home/local.json\n!/temp/\n');
  const before = snapshot(root);
  const preview = install(root, 'dev-intake', 'home-setup', 'ops-inspect', 'system-inspect', '--dry-run');
  assert.equal(preview.status, 0, preview.stderr);
  assert.deepEqual(snapshot(root), before);
  const result = install(root, 'dev-intake', 'home-setup', 'ops-inspect', 'system-inspect');
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout + result.stderr, /私有数据/);
  for (const domain of domains) {
    for (const parent of ['.agents', 'temp']) {
      assert.ok(preview.stdout.includes(parent + '/' + domain + ' → ' + parent + '/skills-hub/' + domain));
      assert.equal(fs.existsSync(path.join(root, parent, domain)), false);
      assert.equal(fs.readFileSync(path.join(root, parent, 'skills-hub', domain,
        parent === 'temp' ? 'run/.raw' : 'source/.history'), 'utf8'), domain);
    }
  }
  assert.equal(fs.readFileSync(path.join(root, hub, 'home/AGENTS.md'), 'utf8'), '已有入口');
  assert.equal(fs.readFileSync(path.join(root, hub, 'dev/notes/subsystems/AGENTS.md'), 'utf8'), '用户索引');
  assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), '用户项目');
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')), ['dev-intake', 'home-setup', 'ops-inspect', 'system-inspect']);
  assert.equal(fs.readFileSync(path.join(root, 'temp/other/artifact'), 'utf8'), '无关内容');
  const rules = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  for (const rule of ['/temp/skills-hub/', '!/temp/', '/.agents/skills-hub/home/local.json']) {
    assert.ok(rules.split('\n').includes(rule), rules);
  }
  const after = snapshot(root);
  assert.equal(install(root, 'dev-intake', 'home-setup', 'ops-inspect', 'system-inspect').status, 0);
  assert.deepEqual(snapshot(root), after);
});

test('新旧根分域可接续，同域冲突或临时根联接均在写入前停止', t => {
  const root = temporary(t);
  write(path.join(root, '.agents/home/AGENTS.md'), '旧入口');
  write(path.join(root, hub, 'dev/notes/index.md'), '知识');
  write(path.join(root, 'temp/dev/run.log'), '原件');
  for (const conflict of ['.agents/skills-hub/home', 'temp/skills-hub/dev', '.agents/ops', 'temp/system']) {
    const file = path.join(root, conflict);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (conflict.includes('skills-hub')) fs.mkdirSync(file);
    else if (conflict === 'temp/system') fs.symlinkSync(temporary(t), file, 'junction');
    else fs.writeFileSync(file, '占用');
    const prior = snapshot(root);
    for (const extra of [[], ['--dry-run']]) {
      const result = install(root, 'home-setup', 'dev-intake', 'ops-inspect', 'system-inspect', ...extra);
      assert.notEqual(result.status, 0);
      assert.ok(result.stderr.replaceAll('\\', '/').includes(conflict), result.stderr);
      assert.deepEqual(snapshot(root), prior);
    }
    if (conflict.includes('skills-hub')) fs.rmdirSync(file);
    else fs.unlinkSync(file);
  }
  const result = install(root, 'home-setup', 'dev-intake');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(path.join(root, hub, 'home/AGENTS.md'), 'utf8'), '旧入口');
  assert.equal(fs.readFileSync(path.join(root, hub, 'dev/notes/index.md'), 'utf8'), '知识');
  assert.equal(fs.readFileSync(path.join(root, 'temp/skills-hub/dev/run.log'), 'utf8'), '原件');
});

for (const fault of ['move', 'link', 'version']) test('迁移失败逆序还原旧目录和项目版本 ' + fault, t => {
  const root = fs.realpathSync(temporary(t));
  write(path.join(root, record), '{"version":"0.0.1"}\n');
  write(path.join(root, '.agents/dev/AGENTS.md'), '旧导航');
  write(path.join(root, '.agents/dev/source/issue.md'), '原件');
  write(path.join(root, 'temp/dev/output'), '临时');
  write(path.join(root, '.gitignore'), '# 用户规则');
  const before = snapshot(root);
  const installer = createInstaller({ fsOps: { ...fs,
    renameSync(from, to) {
      if (fault === 'move' && from === path.join(root, 'temp/dev')) throw new Error('fixture move');
      fs.renameSync(from, to);
    },
    symlinkSync(...args) {
      assert.equal(fs.readFileSync(path.join(root, record), 'utf8'), '{"version":"0.0.1"}\n');
      assert.ok(fs.existsSync(path.join(root, 'temp/skills-hub/dev/output')));
      if (fault === 'link') throw new Error('fixture link');
      fs.symlinkSync(...args);
    },
    openSync(filename, ...args) {
      if (fault === 'version' && filename === path.join(root, record)) throw new Error('fixture version');
      return fs.openSync(filename, ...args);
    },
  } });
  assert.throws(() => installer.apply(installer.catalog().filter(s => s.name === 'dev-intake'), root), new RegExp('fixture ' + fault));
  assert.deepEqual(snapshot(root), before);
});

test('仍登记的工作树阻止旧域移动', t => {
  const root = temporary(t);
  const env = isolatedGitEnvironment(temporary(t));
  const git = (...args) => {
    const result = command('git', args, { cwd: root, env });
    assert.equal(result.status, 0, result.stderr);
  };
  git('init', '--quiet');
  git('-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', 'commit', '--allow-empty', '-qm', 'fixture');
  git('worktree', 'add', '-q', '--detach', 'temp/dev/session/active');
  const before = snapshot(root);
  const result = install(root, 'dev-intake');
  assert.notEqual(result.status, 0, result.stdout + result.stderr + JSON.stringify(before['.git/worktrees/active/gitdir']));
  assert.match(result.stderr, /工作树.*active/);
  assert.deepEqual(snapshot(root), before);
});

test('按选中域分次迁移 Home 托管规则，避免本机路径、网站缓存和运维配置失去保护', t => {
  const root = temporary(t);
  const env = isolatedGitEnvironment(temporary(t));
  const git = (...args) => command('git', args, { cwd: root, env });
  assert.equal(git('init', '--quiet').status, 0);
  const block = ['# BEGIN home-setup Git scope', '/.agents/home/local.json', '/.agents/dev/worktree/',
    '/.agents/home/website/dist/', '/.agents/ops/**/env.md', '/.agents/home/**/*.png',
    '!/.agents/home/website/site/templates/favicon.png', '# END home-setup Git scope'];
  const user = '# 自定义\r\n/.agents/home/old-only/\r\n';
  const ignore = write(path.join(root, '.gitignore'), '\uFEFF' + block.join('\r\n') + '\r\n' + user);
  for (const relative of ['home/local.json', 'home/website/dist/index.html', 'ops/project/env.md']) {
    write(path.join(root, '.agents', relative), '私有资料');
  }
  const result = install(root, 'dev-intake');
  assert.equal(result.status, 0, result.stderr);
  for (const relative of ['home/local.json', 'home/website/dist/index.html', 'ops/project/env.md']) {
    assert.equal(git('check-ignore', '-q', '.agents/' + relative).status, 0, relative);
    assert.ok(fs.existsSync(path.join(root, '.agents', relative)));
  }
  assert.equal(install(root, 'home-setup','ops-inspect').status, 0);
  for (const relative of ['home/local.json', 'home/website/dist/index.html', 'ops/project/env.md']) {
    assert.equal(git('check-ignore', '-q', hub + '/' + relative).status, 0, relative);
  }
  assert.equal(git('check-ignore', '-q', hub + '/home/website/site/templates/favicon.png').status, 1);
  const content = fs.readFileSync(ignore, 'utf8');
  assert.ok(content.endsWith(user));
  assert.ok(content.includes(block.filter(line => !line.includes('worktree')).join('\r\n').replaceAll('/.agents/', '/.agents/skills-hub/')));
});

test('旧目录缺席时也拒绝新根异常，不接触重定向目标', t => {
  for (const parent of ['.agents', 'temp']) {
    const root = temporary(t);
    const directory = path.join(root, parent, 'skills-hub');
    fs.mkdirSync(directory, { recursive: true });
    const outside = temporary(t);
    write(path.join(outside, 'AGENTS.md'), '# 用户资料');
    const original = snapshot(outside);
    const target = path.join(directory, 'home');
    for (const type of ['file', 'junction']) {
      if (type === 'file') fs.writeFileSync(target, '占用');
      else fs.symlinkSync(outside, target, 'junction');
      const before = snapshot(root);
      for (const extra of [[], ['--dry-run']]) {
        const result = install(root, 'home-setup', ...extra);
        assert.notEqual(result.status, 0);
        assert.ok(result.stderr.includes(target), result.stderr);
        assert.deepEqual(snapshot(root), before);
        assert.deepEqual(snapshot(outside), original);
      }
      fs.unlinkSync(target);
    }
  }
});

test('中断后只装上游也按现有资料补齐忽略规则，不生成未选领域导航', t => {
  for (const domain of ['dev', 'home', 'temp']) {
    const root = temporary(t);
    const secret = domain === 'dev' ? hub + '/dev/worktree/task/config'
      : domain === 'home' ? hub + '/home/local.json' : 'temp/skills-hub/ops/diagnostics';
    write(path.join(root, secret), '私有资料');
    const before = snapshot(root);
    const preview = install(root, 'zh-archify', '--dry-run');
    assert.equal(preview.status, 0, preview.stderr);
    assert.match(preview.stdout, /would create\s+\.gitignore/);
    assert.deepEqual(snapshot(root), before);
    const result = install(root, 'zh-archify');
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stdout + result.stderr, /私有资料/);
    const rules = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
    assert.equal(rules, '/temp/skills-hub/\n' + (domain === 'dev' ? '/.agents/skills-hub/dev/worktree/\n' : '') +
      (domain === 'home' ? '/.agents/skills-hub/home/local.json\n' : ''));
    assert.equal(fs.existsSync(path.join(root, hub, domain, 'AGENTS.md')), false);
    assert.equal(fs.readFileSync(path.join(root, secret), 'utf8'), '私有资料');
  }
});

test('外仓登记在本项目工作树目录的检出不能被自动迁移', t => {
  const project = temporary(t);
  const owner = temporary(t);
  const env = isolatedGitEnvironment(temporary(t));
  const git = (...args) => {
    const result = command('git', args, { cwd: owner, env });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  git('init', '--quiet');
  git('-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', 'commit', '--allow-empty', '-qm', 'fixture');
  const checkout = path.join(project, '.agents/dev/worktree/foreign');
  git('worktree', 'add', '-q', '--detach', checkout);
  const prior = snapshot(project);
  const registrations = git('worktree', 'list', '--porcelain');
  for (const extra of [['--dry-run'], []]) {
    const result = install(project, 'dev-intake', ...extra);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /工作树.*foreign/);
    assert.deepEqual(snapshot(project), prior);
    assert.equal(git('worktree', 'list', '--porcelain'), registrations);
  }
});

test('预发布版本的数字段拒绝前导零，构建信息仍允许前导零', t => {
  const root = temporary(t);
  write(path.join(root, '.agents/skills/dev-intake/SKILL.md'), '已有入口');
  const file = path.join(root, record);
  for (const candidate of ['1.0.0-01', '1.0.0-test.0001', '1.0.0-rc.0+01', '1.0.0-01alpha']) {
    write(file, JSON.stringify({ version: candidate }));
    const preview = install(root, 'dev-intake', '--dry-run');
    assert.equal(preview.status, 0, preview.stderr);
    if (['1.0.0-01', '1.0.0-test.0001'].includes(candidate)) assert.match(preview.stdout, /版本未知/);
    else assert.ok(preview.stdout.includes('项目已安装 ' + candidate));
    assert.deepEqual(JSON.parse(fs.readFileSync(file)), { version: candidate });
  }
});

test('安装完成后清理锁失败只报告警告和位置，保留实际版本', t => {
  const project = fs.realpathSync(temporary(t));
  const lock = path.join(project, '.agents/.skills-hub-install.lock');
  const remove = fs.rmdirSync;
  const output = [], warnings = [], errors = [];
  const stub = t.mock.method(fs, 'rmdirSync', (file, ...args) => {
    if (file === lock) throw new Error('fixture cleanup');
    return remove(file, ...args);
  });
  const result = main(['install', '--skill', 'dev-intake'], {
    project, stdout: line => output.push(line), warn: line => warnings.push(line), stderr: line => errors.push(line),
  });
  stub.mock.restore();
  assert.equal(result, 0, errors.join('\n'));
  assert.deepEqual(errors, []);
  assert.match(warnings.join('\n'), /安装已完成.*清理.*\.skills-hub-install\.lock.*fixture cleanup/);
  assert.ok(fs.existsSync(lock));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/dev-intake/SKILL.md')));
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(project, record))), { version });
});

test('拒绝经硬链接更新导航、忽略规则或版本记录，内容无变化时仍可保留', t => {
  for (const filename of [hub + '/AGENTS.md', hub + '/dev/AGENTS.md', '.gitignore', record]) {
    const project = temporary(t);
    const original = write(path.join(project, 'AGENTS.md'), filename === record ? '{"version":"0.0.1"}' : '根指令');
    const target = path.join(project, filename);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.linkSync(original, target);
    const before = snapshot(project);
    for (const extra of [['--dry-run'], []]) {
      const result = install(project, 'dev-intake', ...extra);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /硬链接/);
      assert.ok(result.stderr.includes(target));
      assert.deepEqual(snapshot(project), before);
    }
    fs.unlinkSync(target);
    assert.equal(install(project, 'dev-intake').status, 0);
    fs.linkSync(target, path.join(project, 'unchanged'));
    const after = snapshot(project);
    assert.equal(install(project, 'dev-intake').status, 0);
    assert.deepEqual(snapshot(project), after);
  }
});

test('单装工具避开冲突旧域并保留在途派发及用户剧本', t => {
  const root = temporary(t);
  const installer = createInstaller();
  const files = ['.agents/dev/note', hub+'/dev/note', '.agents/system/herdr/task/manifest.tsv',
    'temp/system/herdr/task/log', hub+'/tools/playbooks/AGENTS.md', hub+'/tools/playbooks/user.md',
    hub+'/tools/playbooks/common/AGENTS.md', hub+'/tools/playbooks/common/delivery.md',
    hub+'/tools/runs/active.md', '.agents/skills/system-herdr/SKILL.md', '.agents/home/local.json'];
  const stamps = files.map(f => fs.statSync(write(path.join(root, f), f)).mtimeMs);
  for (const name of ['tools-doctor', 'tools-playbook']) {
    const choice = [{ domain: 'tools', name }];
    const plan = installer.persistencePlan(choice, root);
    assert.ok(plan.some(x => x.path === hub+'/tools/AGENTS.md'));
    assert.ok(!plan.some(x => x.action === 'move'));
    const result = install(root, name);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(path.join(root, '.agents/skills', name, 'SKILL.md')));
    assert.deepEqual(files.map(f => fs.statSync(path.join(root, f)).mtimeMs), stamps);
    for (const f of files) assert.equal(fs.readFileSync(path.join(root,f),'utf8'), f);
  }
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')).sort(), ['system-herdr','tools-doctor','tools-playbook']);
  assert.match(fs.readFileSync(path.join(root,'.gitignore'),'utf8'), /[.]agents\/home\/local.json/);
  assert.throws(() => installer.persistencePlan([{domain:'system'}], root), /Herdr/);
});

test('分批安装保留 ops 环境文件的 Git 保护，未选目录异常不阻断 doctor', t => {
  const root = temporary(t);
  const env = isolatedGitEnvironment(temporary(t));
  const git = (...args) => command('git', args, { cwd: root, env });
  assert.equal(git('init', '--quiet').status, 0);
  write(path.join(root, '.agents/ops/host/env.md'), 'fixture');
  write(path.join(root, '.agents/dev'), 'conflict');
  assert.equal(install(root, 'tools-doctor').status, 0);
  assert.equal(git('check-ignore', '-q', '.agents/ops/host/env.md').status, 0);
  const installer = createInstaller({fsOps: {...fs, renameSync(from, to) {
    if (from === path.join(fs.realpathSync(root), '.agents/ops')) {
      for (const prefix of ['.agents', hub]) {
        assert.equal(git('check-ignore', '-q', prefix + '/ops/host/env.md').status, 0);
      }
    }
    fs.renameSync(from, to);
  }}});
  installer.apply(installer.catalog().filter(s => s.name === 'ops-inspect'), root);
  assert.equal(git('check-ignore', '-q', hub + '/ops/host/env.md').status, 0);
  assert.equal(fs.readFileSync(path.join(root,'.agents/dev'), 'utf8'), 'conflict');
});

test('截断失败时不覆盖并发写入的导航', t => {
  const root = fs.realpathSync(temporary(t));
  const file = write(path.join(root,hub,'AGENTS.md'), 'original');
  const installer = createInstaller({fsOps: {...fs, ftruncateSync() {
    fs.writeFileSync(file, 'concurrent');
    throw new Error('truncate fault');
  }}});
  assert.throws(() => installer.apply(installer.catalog().filter(s => s.name === 'tools-doctor'), root), /manual recovery/);
  assert.equal(fs.readFileSync(file,'utf8'), 'concurrent');
});
