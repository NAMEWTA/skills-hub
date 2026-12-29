import * as prompts from '@clack/prompts';
import { displayProgress, installSession } from './scripts/install-progress.mjs';
import { persistenceDomains } from './scripts/init-persistence.mjs';
import pc from 'picocolors';
import stringWidth from 'string-width';
import wrapAnsi from 'wrap-ansi';
import { join } from 'node:path';
import { select, withInstallDependencies, readUtf8, repositoryRoot } from './install.mjs';
import { isNpmInstallation, checkLatestVersion, installUpdate } from './scripts/update-cli.mjs';
import { treeSelect } from './tree-select.mjs';
export { matchesSkillSearch } from './tree-select.mjs';

export function formatSummary(names, columns = process.stdout.columns ?? 80) {
  const width = Math.max(20, Math.min(columns - 8, 100));
  const label = '已选择';
  return wrapAnsi(`${pc.bold(label)}${' '.repeat(Math.max(1, 8 - stringWidth(label)))}${names.join('、')}`, width, { hard: true });
}

export async function interactive({ argv = [], project = process.cwd(), ui = prompts, choose = treeSelect,
  output = ui === prompts ? process.stdout : undefined,
  requestVersion = isNpmInstallation(repositoryRoot) ? fetch : undefined, update = installUpdate } = {}) {
  if (argv.some(value => !['install', '--replace', '--dry-run'].includes(value))) {
    throw new Error('交互安装只接受 install、--replace 和 --dry-run。');
  }
  const ask = async promise => {
    const value = await promise;
    if (ui.isCancel(value)) { ui.cancel('已取消，未修改文件。'); throw new Cancelled(); }
    return value;
  };
  let session;
  try {
    ui.intro(pc.cyan('skills-hub · 按需安装中文技能'));
    const dryRun = argv.includes('--dry-run');
    const { version } = JSON.parse(readUtf8(join(repositoryRoot, 'package.json')));
    ui.note(version, '当前版本号');
    if (requestVersion && !dryRun) {
      const view = output && displayProgress('正在查询 npm 最新版本', output);
      const result = await checkLatestVersion(version, requestVersion).finally(() => view?.stop());
      ui.note(result?.latest ?? '未检测到最新版本号', '最新版本号');
      if (result?.hasUpdate && await ask(ui.select({
        message: '是否现在更新？',
        options: [{ value: true, label: '是，立即更新' }, { value: false, label: '否，直接进入' }],
        initialValue: false,
      }))) {
        try { return await update(result.latest, { root: repositoryRoot, project, argv, output }); }
        catch (error) { ui.note(error.message, '更新失败，可以继续使用当前版本'); }
      }
    }
    session = installSession(project, output);
    const catalog = await session.run({ task: 'catalog' }, '正在读取技能目录');
    project = catalog.project;
    ui.note(project, '目标项目（技能写入 .agents/skills/，提示词写入 .agents/skills-hub/prompts/）');
    ui.note('安装器尝试在 .claude/skills/ 建立指向 .agents/skills/ 的目录符号链接。Windows 新建链接遇到 EPERM 时仍安装本体，接替已有 Herdr 链接失败会回滚。仅接替可用旧链接时要求新链接成功。失效 Core 链接先备份。同名文件、目录或错向链接会阻止安装。通用提示词仅作为纯 .md 文件安装，不建立软链接或快捷指令。', '安装入口');
    const { skills, prompts: promptItems = [], initialNames, initialPrompts = [] } = catalog;
    if (initialNames.length || initialPrompts.length) {
      const parts = [];
      if (initialNames.length) parts.push(`${initialNames.length} 个已安装技能`);
      if (initialPrompts.length) parts.push(`${initialPrompts.length} 条已安装提示词`);
      ui.note(`已预选 ${parts.join('、')}。`, '当前项目');
    }
    const picked = await ask(choose({ skills, initialNames, prompts: promptItems, initialPrompts }));
    const promptSet = new Set(promptItems.map(item => item.name));
    const promptNames = picked.filter(name => promptSet.has(name));
    const skillNames = picked.filter(name => !promptSet.has(name));
    const selected = withInstallDependencies(skills, select(skills, [], skillNames));
    const selectedPrompts = promptItems.filter(item => promptNames.includes(item.name));
    if (!selected.length && !selectedPrompts.length) throw new Error('请至少勾选一个技能或提示词。');
    if (selected.length) ui.note(formatSummary(selected.map(skill => skill.name)), `${selected.length} 个技能`);
    if (selectedPrompts.length) {
      ui.note(formatSummary(selectedPrompts.map(item => item.name)), `${selectedPrompts.length} 条通用提示词`);
    }
    try {
      ui.note(await session.run({
        task: 'preview',
        names: selected.map(skill => skill.name),
        promptNames: selectedPrompts.map(item => item.name),
      }, '正在生成安装计划'), '项目安装计划');
    }
    catch (error) {
      ui.note(error.message, '安装冲突');
      ui.outro(pc.red('安装失败，未修改项目文件。'));
      return 1;
    }
    const domains = [...persistenceDomains(selected)].sort();
    ui.note(domains.length ? domains.join('、') : '无。所选技能不创建业务资料目录。', '本次初始化资料目录的领域');
    if (domains.length) {
      ui.note('将补齐所选领域的持久化目录和简短 AGENTS.md。Home 入口缺失时创建，已有文件原样保留。预览不写入。', '领域初始化');
    }
    if (!await ask(ui.confirm({ message: dryRun ? '检查安装计划？（不写入文件）' : '安装或更新以上内容？（有差异的现有文件会先备份）', initialValue: true }))) {
      ui.cancel('已取消，未修改文件。'); return 0;
    }
    const command = ['install'];
    if (selected.length) command.push('--skill', ...selected.map(skill => skill.name));
    if (selectedPrompts.length) command.push('--prompt', ...selectedPrompts.map(item => item.name));
    if (argv.includes('--replace')) command.push('--replace');
    if (dryRun) command.push('--dry-run');
    const started = performance.now();
    const { code, lines, counts } = await session.run({ task: 'run', command },
      dryRun ? '正在检查计划' : '正在核对安装计划');
    await session.close();
    session = undefined;
    const seconds = ((performance.now() - started) / 1000).toFixed(1);
    ui.note(lines.map(({ text, color }) => color ? pc[color](text) : text).join('\n'), '结果');
    const title = dryRun ? '预览完成，未写入文件。' : '安装完成。';
    const summary = counts ? `新增 ${counts.install}，更新 ${counts.replace}，未变 ${counts.unchanged}` +
      (counts.skipped ? `，跳过 ${counts.skipped} 个链接` : '') : '';
    ui.outro(code === 0 ? pc.green(`${title}${summary} · 用时 ${seconds} 秒`) :
      pc.red(`操作未完成，请查看上方原因及恢复情况。用时 ${seconds} 秒`));
    return code;
  } catch (error) { if (error instanceof Cancelled) return 0; throw error; }
  finally { await session?.close(); }
}
class Cancelled extends Error {}
