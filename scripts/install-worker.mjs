import fs from 'node:fs';
import { parentPort, workerData } from 'node:worker_threads';
import { createInstaller, main, select, selectItems, withInstallDependencies } from '../install.mjs';
import { git, mainRoot } from './install-moves.mjs';

const cancelled = () => Atomics.load(workerData.cancel, 0) !== 0;
function onProgress(event) {
  // 按技能发出，主线程合并绘制。这里丢弃事件会让长等待指向上一个技能。
  parentPort.postMessage({ progress: event });
}

const installer = createInstaller({ onProgress, cancelled });
let project, skills, prompts;
function execute({ task, names = [], promptNames = [], command }) {
  if (task === 'catalog') {
    project = mainRoot(workerData.project, fs, (...args) => {
      onProgress({ phase: '正在通过 Git 核对工作树登记' });
      return git(...args);
    });
    skills = installer.catalog();
    prompts = installer.promptCatalog();
    return {
      project,
      skills,
      prompts,
      initialNames: installer.installedNames(skills, project),
      initialPrompts: installer.installedPrompts(prompts, project),
    };
  }
  if (task === 'preview') {
    const selected = withInstallDependencies(skills, select(skills, [], names));
    const { prompts: selectedPrompts } = selectItems(skills, prompts, { promptNames });
    return installer.installationInfo(skills, selected, project, true, prompts, selectedPrompts).summary;
  }
  if (task !== 'run') throw new Error('未知安装阶段');
  const lines = [];
  let counts;
  const code = main(command, {
    project, onProgress, cancelled, onResult: result => { counts = result; },
    stdout: text => lines.push({ text }),
    stderr: text => lines.push({ text, color: 'red' }),
    warn: text => lines.push({ text, color: 'yellow' }),
  });
  return { code, lines, counts };
}

// 一个会话只处理来自主线程的串行请求。等待选择和确认时不持有安装锁。
parentPort.on('message', request => {
  if (request.task === 'close') return parentPort.close();
  try { parentPort.postMessage({ result: execute(request) }); }
  catch (error) { parentPort.postMessage({ error: error.message }); }
});
