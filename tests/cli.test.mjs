import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import threads from 'node:worker_threads';
import { interactive, formatSummary, matchesSkillSearch } from '../cli.mjs';
import { createSkillTree } from '../tree-select.mjs';
import { repositoryRoot } from '../install.mjs';
import { temporary, snapshot } from './helpers.mjs';
import { checkLatestVersion, isNpmInstallation } from '../scripts/update-cli.mjs';

const { version: currentVersion } = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'package.json'), 'utf8'));
const newerVersion = `${BigInt(currentVersion.split('.')[0]) + 1n}.0.0`;
const reply = version => async () => ({ ok: true, json: async () => ({ name: '@namewta/skills-hub', version }) });
const offline = async () => { throw new Error('offline'); };

function context(names, confirm = true) {
  const notes = [];
  const outros = [];
  return { ui: { notes, outros, intro() {}, outro(text) { outros.push(text); }, cancel() {}, note(text) { notes.push(text); },
    confirm: async () => confirm, isCancel: value => typeof value === 'symbol',
    spinner: () => ({ start() {}, stop() {} }) }, choose: async () => names };
}

function assertInstalledEntry(project, ctx, name, expected = 'link') {
  const output = ctx.ui.notes.join('\n');
  const alias = path.join(project, '.claude/skills', name);
  const source = path.join(project, '.agents/skills', name);
  assert.ok(fs.lstatSync(path.join(source, 'SKILL.md')).isFile());
  const line = output.split(/\r?\n/).find(row => row.includes('.claude/skills/' + name + ' -> '));
  assert.ok(line, output);
  if (/\|\s+skipped\s+/.test(line)) {
    assert.equal(process.platform, 'win32');
    assert.match(output, /警告.*EPERM.*管理员.*开发人员模式/);
    assert.equal(fs.lstatSync(alias, { throwIfNoEntry: false }), undefined);
  } else {
    assert.equal(line.split('|')[1].trim().split(/\s+/)[0], expected);
    assert.ok(fs.lstatSync(alias).isSymbolicLink());
    assert.equal(fs.realpathSync(alias), fs.realpathSync(source));
  }
}

test('update checks compare stable npm versions numerically and tolerate unavailable metadata', async () => {
  for (const [version, hasUpdate] of [
    ['0.1.9', true], ['0.1.18-rc.1', true], ['0.1.18', false], ['0.1.18+build-id', false], ['0.2.0', false],
  ]) {
    assert.deepEqual(await checkLatestVersion(version, reply('0.1.18')), { latest: '0.1.18', hasUpdate }, version);
  }
  assert.equal(await checkLatestVersion('0.1.9', reply('0.1.18-beta.1')), undefined);
  assert.equal(await checkLatestVersion('0.1.9', offline), undefined);
  assert.equal(isNpmInstallation(path.join('cache', 'node_modules', '@namewta', 'skills-hub')), true);
  assert.equal(isNpmInstallation(path.join('code', 'skills-hub')), false);
});

test('startup displays both versions when no update is needed and reports lookup failures', async t => {
  const project = temporary(t, 'skills-hub version ');
  for (const [lookup, status] of [
    [reply(currentVersion), currentVersion], [reply('0.0.0'), '0.0.0'], [offline, '未检测到最新版本号'],
  ]) {
    const ctx = context(Symbol('cancel'));
    let beforeLookup;
    ctx.choose = async () => {
      assert.deepEqual(ctx.ui.notes.slice(0, 2), [currentVersion, status]);
      return Symbol('cancel');
    };
    assert.equal(await interactive({ project, ...ctx, requestVersion(...args) {
      beforeLookup = [...ctx.ui.notes];
      return lookup(...args);
    } }), 0);
    assert.deepEqual(beforeLookup, [currentVersion]);
  }
});

test('startup stops waiting at 3 seconds even if a late response body ignores abort', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const project = temporary(t, 'skills-hub version timeout ');
  const ctx = context(Symbol('cancel'));
  ctx.choose = async () => {
    assert.deepEqual(ctx.ui.notes.slice(0, 2), [currentVersion, '未检测到最新版本号']);
    return Symbol('cancel');
  };
  const headers = Promise.withResolvers();
  const body = Promise.withResolvers();
  const readingBody = Promise.withResolvers();
  let signal;
  const launch = interactive({ project, ...ctx, requestVersion(_url, options) {
    signal = options.signal;
    return headers.promise;
  } });
  assert.deepEqual(ctx.ui.notes, [currentVersion]);
  t.mock.timers.tick(2_000);
  headers.resolve({ ok: true, json() { readingBody.resolve(); return body.promise; } });
  await readingBody.promise;
  t.mock.timers.tick(999);
  assert.equal(signal.aborted, false);
  assert.deepEqual(ctx.ui.notes, [currentVersion]);
  t.mock.timers.tick(1);
  assert.equal(await launch, 0);
  assert.equal(signal.aborted, true);
  const notes = [...ctx.ui.notes];
  body.resolve({ name: '@namewta/skills-hub', version: newerVersion });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(ctx.ui.notes, notes);
});

test('declining enters the picker, next launch asks again, and accepting launches the selected version', async t => {
  const project = temporary(t, 'skills-hub update ');
  const ctx = context(Symbol('cancel'));
  let requests = 0;
  let prompts = 0;
  let picks = 0;
  ctx.ui.select = async ({ message, options, initialValue }) => {
    assert.equal(message, '是否现在更新？');
    assert.deepEqual(options.map(option => option.label), ['是，立即更新', '否，直接进入']);
    assert.equal(initialValue, false);
    assert.deepEqual(ctx.ui.notes, [currentVersion, newerVersion]);
    return ++prompts === 2;
  };
  ctx.choose = async () => { picks++; return Symbol('cancel'); };
  const launches = [];
  const options = {
    project, ...ctx, requestVersion: () => { requests++; return reply(newerVersion)(); },
    update(version, { project: target, argv }) {
      launches.push({ version, target, argv });
      return 0;
    },
  };
  assert.equal(await interactive(options), 0);
  assert.equal(picks, 1);
  ctx.ui.notes.length = 0;
  assert.equal(await interactive({ ...options, argv: ['install'] }), 0);
  assert.equal(picks, 1);
  assert.deepEqual(launches, [{ version: newerVersion, target: project, argv: ['install'] }]);
  ctx.ui.notes.length = 0;
  assert.equal(await interactive({ ...options, argv: ['install', '--dry-run'] }), 0);
  assert.equal(ctx.ui.notes[0], currentVersion);
  assert.equal(picks, 2);
  assert.equal(requests, 2);
  assert.equal(prompts, 2);
  assert.equal(fs.existsSync(path.join(project, '.agents')), false);
});

test('tree skill install, repeat and preview preserve core behavior', async t => {
  const project = temporary(t, 'skills-hub cli ');
  assert.equal(await interactive({ project, argv: ['install', '--dry-run'], ...context(['dev-spec']) }), 0);
  assert.equal(fs.existsSync(path.join(project, '.agents')), false);
  assert.equal(fs.existsSync(path.join(project, '.claude')), false);
  for (let i = 0; i < 2; i++) {
    if (i === 1) fs.appendFileSync(path.join(project, '.agents/skills/dev-spec/SKILL.md'), '\n旧版本内容\n');
    const ctx = context([]);
    ctx.choose = async ({ skills, initialNames }) => {
      assert.deepEqual(initialNames, i ? ['dev-spec'] : []);
      const tree = createSkillTree(skills, initialNames);
      if (!i) tree.toggle('dev-spec');
      return tree.names();
    };
    assert.equal(await interactive({ project, ...ctx }), 0);
    assert.equal(ctx.ui.notes[0], currentVersion);
    assert.ok(ctx.ui.notes.join('\n').includes(i ? 'replace' : 'install'));
    assert.match(ctx.ui.notes.join('\n'), /Windows 新建链接遇到 EPERM 时仍安装本体，接替已有 Herdr 链接失败会回滚/);
    assertInstalledEntry(project, ctx, 'dev-spec', i ? 'preserved' : 'link');
  }
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/dev-spec/SKILL.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/dev/AGENTS.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/dev/archive/changes/rejected/AGENTS.md')));
  assert.equal(fs.existsSync(path.join(project, '.agents/skills-hub/system')), false);
  assert.equal(fs.existsSync(path.join(project, '.agents/skills-hub-licenses')), false);
});

test('one tree mixes a domain, a child exclusion and another domain leaf', async t => {
  const project = temporary(t, 'skills-hub mixed tree ');
  const ctx = context([]);
  ctx.choose = async ({ skills }) => {
    const tree = createSkillTree(skills);
    tree.toggle('@domain:dev'); tree.toggle('dev-spec'); tree.toggle('system-clash-proxy-config');
    return tree.names();
  };
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/dev-build/SKILL.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/system-clash-proxy-config/SKILL.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/dev/AGENTS.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/system/AGENTS.md')));
  assert.match(ctx.ui.notes.join('\n'), /\.gitignore/);
  assert.match(ctx.ui.notes.join('\n'), /\/temp\//);
  assert.equal(fs.readFileSync(path.join(project, '.gitignore'), 'utf8'), '/temp/skills-hub/\n');
  assert.equal(fs.existsSync(path.join(project, '.agents/skills/dev-spec')), false);
  assert.equal(fs.existsSync(path.join(project, '.agents/skills/system-clean')), false);
  assert.equal(fs.existsSync(path.join(project, '.claude/skills/dev-spec')), false);
  assertInstalledEntry(project, ctx, 'system-clash-proxy-config');
});

test('interactive upstream installation uses the shared installer without domain initialization', async t => {
  const project = temporary(t, 'skills-hub upstream tree ');
  const ctx = context(['zh-archify']);
  assert.equal(await interactive({ project, argv: ['install', '--dry-run'], ...ctx }), 0);
  assert.equal(fs.existsSync(path.join(project, '.agents')), false);
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/zh-archify/SKILL.md')));
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents')), ['skills', 'skills-hub']);
  assert.ok(!ctx.ui.notes.some(note => note.includes('将补齐所选领域')));
  const root = path.join(project, '.agents', 'skills');
  const installed = path.join(root, 'zh-archify', 'SKILL.md');
  fs.appendFileSync(installed, '\n本地修改\n');
  fs.mkdirSync(path.join(root, 'dev-spec'));
  fs.symlinkSync(path.join(root, 'zh-archify'), path.join(root, 'system-clash-proxy-config'), 'junction');
  fs.mkdirSync(path.join(root, 'unknown-skill'));
  fs.writeFileSync(path.join(root, 'unknown-skill', 'SKILL.md'), '# Unknown');
  fs.mkdirSync(path.join(project, '.claude/skills/dev-intake'));
  fs.writeFileSync(path.join(project, '.claude/skills/dev-intake/SKILL.md'), '# Personal Claude entry');
  const preview = context([]);
  preview.choose = async ({ skills, initialNames }) => {
    assert.deepEqual(initialNames, ['zh-archify']);
    assert.equal(createSkillTree(skills, initialNames).state('@domain:upstream-skills'), 'partial');
    return initialNames;
  };
  assert.equal(await interactive({ project, argv: ['install', '--dry-run'], ...preview }), 0);
  assert.match(preview.ui.notes.join('\n'), /would replace\s+zh-archify/);
  assert.match(fs.readFileSync(installed, 'utf8'), /本地修改/);
  assert.equal(await interactive({ project, ...context(['ops-inspect']) }), 0);
  assert.match(fs.readFileSync(installed, 'utf8'), /本地修改/);
  assert.equal(fs.existsSync(path.join(project, '.agents', '.skills-hub-backups')), false);
});

test('tree cancellation and declined confirmation do not write', async t => {
  const project = temporary(t, 'skills-hub tree cancel ');
  assert.equal(await interactive({ project, ...context(Symbol('cancel')) }), 0);
  assert.equal(await interactive({ project, ...context(['system-inspect'], false) }), 0);
  assert.equal(fs.existsSync(path.join(project, '.agents')), false);
  assert.equal(fs.existsSync(path.join(project, '.gitignore')), false);
  assert.equal(fs.existsSync(path.join(project, '.claude')), false);
});

test('确认前展示项目版本、包版本和实际迁移范围，拒绝时不写入', async t => {
  const project = temporary(t);
  fs.mkdirSync(path.join(project, '.agents/skills/dev-intake'), { recursive: true });
  fs.writeFileSync(path.join(project, '.agents/skills/dev-intake/SKILL.md'), '# 已有入口');
  fs.mkdirSync(path.join(project, '.agents/skills-hub'));
  fs.writeFileSync(path.join(project, '.agents/skills-hub/version.json'), '{"version":"0.0.1"}');
  fs.mkdirSync(path.join(project, '.agents/home'));
  fs.mkdirSync(path.join(project, 'temp/ops'), { recursive: true });
  const before = snapshot(project);
  const ctx = context(['dev-intake', 'home-setup']);
  ctx.ui.confirm = async () => {
    const output = ctx.ui.notes.join('\n');
    assert.ok(output.includes('项目已安装 0.0.1 → 本次安装 ' + currentVersion));
    assert.ok(output.includes('.agents/home → .agents/skills-hub/home'));
    assert.ok(!output.includes('temp/ops → temp/skills-hub/ops'));
    return false;
  };
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.deepEqual(snapshot(project), before);
});

test('interactive link conflicts return failure and preserve the complete project', async t => {
  const project = temporary(t, 'skills-hub Claude conflict ');
  const entry = path.join(project, '.claude/skills/dev-spec');
  fs.mkdirSync(entry, { recursive: true });
  fs.writeFileSync(path.join(entry, 'SKILL.md'), 'User-owned Claude skill.\n');
  const before = snapshot(project);
  const ctx = context(['dev-spec']);
  assert.equal(await interactive({ project, argv: ['install', '--replace'], ...ctx }), 1);
  assert.deepEqual(snapshot(project), before);
  assert.match(ctx.ui.notes.join('\n'), /Claude skill entry conflict/);
  assert.match(ctx.ui.outros.join('\n'), /安装失败/);
  assert.doesNotMatch(ctx.ui.outros.join('\n'), /安装完成/);
});

test('interactive Windows EPERM reports the missing Claude link as a warning', { skip: process.platform !== 'win32' }, async t => {
  const project = temporary(t, 'skills-hub Claude permission ');
  // 链接由安装线程创建，主线程的 fs 替身不会随 Worker 一起加载。
  const marker = path.join(project, 'link-attempt');
  const preload = 'data:text/javascript,' + encodeURIComponent(`
    import fs from 'node:fs';
    fs.symlinkSync = (_, destination) => {
      fs.writeFileSync(${JSON.stringify(marker)}, destination);
      throw Object.assign(new Error('fixture symlink permission denied'), { code: 'EPERM' });
    };
  `);
  const OriginalWorker = threads.Worker;
  threads.Worker = class extends OriginalWorker {
    constructor(entry, options) {
      super(entry, { ...options, execArgv: ['--import', preload] });
    }
  };
  syncBuiltinESMExports();
  t.after(() => {
    threads.Worker = OriginalWorker;
    syncBuiltinESMExports();
  });
  const ctx = context(['home-route']);
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.equal(fs.readFileSync(marker, 'utf8'), path.join(fs.realpathSync(project), '.claude/skills/home-route'));
  const output = ctx.ui.notes.join('\n');
  assert.match(output, /skipped\s+\.claude\/skills\/home-route/);
  assert.match(output, /警告.*EPERM.*管理员.*开发人员模式/);
  assert.match(ctx.ui.outros.join('\n'), /安装完成/);
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/home-route/SKILL.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/home/AGENTS.md')));
  assert.equal(fs.lstatSync(path.join(project, '.claude/skills/home-route'), { throwIfNoEntry: false }), undefined);
});

test('interactive Home selection reports its local mapping rule and creates the same skill link', async t => {
  const project = temporary(t, 'skills-hub Home tree ');
  const ctx = context(['home-setup']);
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.match(ctx.ui.notes.join('\n'), /\/\.agents\/skills-hub\/home\/local\.json/);
  assert.equal(fs.readFileSync(path.join(project, '.gitignore'), 'utf8'), '/temp/skills-hub/\n/.agents/skills-hub/home/local.json\n');
  assertInstalledEntry(project, ctx, 'home-setup');
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents/skills-hub/home')), ['AGENTS.md']);
});

test('the confirmation reports final selected domains after an installed domain is deselected', async t => {
  const project = temporary(t, 'skills-hub Home final selection ');
  assert.equal(await interactive({ project, ...context(['dev-spec']) }), 0);
  const navigation = path.join(project, '.agents/skills-hub/dev/AGENTS.md');
  const original = fs.readFileSync(navigation);
  const mtime = fs.statSync(navigation, { bigint: true }).mtimeNs;
  const ctx = context([]);
  ctx.choose = async ({ initialNames }) => {
    assert.deepEqual(initialNames, ['dev-spec']);
    return ['home-knowledge'];
  };
  ctx.ui.confirm = async () => {
    assert.ok(ctx.ui.notes.includes('home'));
    assert.ok(!ctx.ui.notes.includes('dev、home'));
    assert.ok(!fs.existsSync(path.join(project, '.agents/skills-hub/home')));
    return true;
  };
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.deepEqual(fs.readFileSync(navigation), original);
  assert.equal(fs.statSync(navigation, { bigint: true }).mtimeNs, mtime);
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents/skills-hub/home')), ['AGENTS.md']);
});

test('offices 导航的交互预览与海报选择一致', async t => {
  for (const name of ['offices-human', 'offices-pdf', 'offices-poster']) {
    const project = temporary(t);
    const ctx = context([name]);
    assert.equal(await interactive({ project, argv: ['--dry-run'], ...ctx }), 0);
    assert.equal(ctx.ui.notes.includes('offices'), name === 'offices-poster');
    assert.equal(ctx.ui.notes.join('\n').includes('.agents/skills-hub/offices/AGENTS.md'), name === 'offices-poster');
    assert.deepEqual(snapshot(project), {});
  }
});

test('学习技能在交互预览中只列出固定导航', async t => {
  const project = temporary(t);
  const ctx = context(['learning-daily-insight']);
  assert.equal(await interactive({ project, argv: ['--dry-run'], ...ctx }), 0);
  assert.ok(ctx.ui.notes.includes('learning'));
  const preview = ctx.ui.notes.join('\n');
  assert.match(preview, /\.agents\/skills-hub\/learning\/AGENTS\.md/);
  assert.doesNotMatch(preview, /learning\/learning-daily-insight\/AGENTS\.md/);
  assert.deepEqual(snapshot(project), {});
});

test('search matches names, abbreviations, domains and Chinese descriptions', () => {
  const option = { value: 'dev-spec', label: 'dev-spec', hint: 'dev · 整理开发规格，定义验收标准' };
  for (const term of ['', '   ', 'SPEC', 'ｓｐｅｃ', 'dvsp', '规格', '验标', 'dev 规格', '规格 dev']) {
    assert.equal(matchesSkillSearch(term, option), true, term);
  }
  for (const term of ['proxy', '不存在', 'spec 代理', 'cep']) assert.equal(matchesSkillSearch(term, option), false, term);
});

test('non-TTY requires explicit selection; Chinese/emoji summary wraps', () => {
  const result = spawnSync(process.execPath, [path.join(repositoryRoot, 'install.mjs')], { encoding: 'utf8' });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /list or install/);
  assert.ok(formatSummary(['中文技能😀'.repeat(12)], 30).includes('\n'));
});

test('tools 搜索、选择树、最终预览与安装一致', async t => {
  const project = temporary(t);
  const ctx = context([]);
  const names = ['tools-doctor', 'tools-gitea', 'tools-herdr-core', 'tools-playbook', 'tools-prompt-audit'];
  ctx.choose = async ({skills}) => {
    const tree = createSkillTree(skills);
    tree.toggle('@domain:tools');
    assert.deepEqual(tree.names().sort(), names);
    for (const name of names) assert.ok(matchesSkillSearch('tools', {value:name, label:name, hint:'tools'}));
    return tree.names();
  };
  assert.equal(await interactive({ project, ...ctx }), 0);
  assert.ok(ctx.ui.notes.includes('tools'));
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents/skills')).sort(), names);
  assert.deepEqual(fs.readdirSync(path.join(project,'.agents/skills-hub/tools')), ['AGENTS.md']);
});

test('从技术专项分组选择单项时，交互预览只列出共享资料，不安装依赖', async t => {
  const project = temporary(t);
  const ctx = context([]);
  ctx.choose = async ({skills}) => {
    const tree = createSkillTree(skills);
    tree.toggle('@domain:tech');
    assert.deepEqual(tree.names().sort(), skills.filter(skill => skill.domain === 'tech').map(skill => skill.name).sort());
    tree.toggle('@domain:tech');
    tree.toggle('tech-ios');
    assert.deepEqual(tree.names(), ['tech-ios']);
    return tree.names();
  };
  assert.equal(await interactive({ project, argv: ['--dry-run'], ...ctx }), 0);
  const preview = ctx.ui.notes.join('\n');
  assert.match(preview, /无。所选技能不创建业务资料目录/);
  assert.match(preview, /\.agents\/skills-hub\/version\.json/);
  assert.doesNotMatch(preview, /\.agents\/skills-hub\/(?:tech|dev)\//);
  assert.deepEqual(snapshot(project), {});
});
