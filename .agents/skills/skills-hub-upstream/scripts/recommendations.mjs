import fs from 'node:fs';
import path from 'node:path';
import {
  assertRelativePath, isRuntimeFilePath, parseTsvTable, resolveMaterialPath, stringifyTsv,
} from '../../../../scripts/materials-manifest.mjs';

export const columns = '意见号 关系号 动作 处置 优先级 现有任务 当前文件 建议归属 问题与改法 必须保留 验收示例 风险 来源单元 原路径 旧提交 候选路径 候选提交 来源变化 实施票 依据'.split(' ');
export const formatOpinions = rows => stringifyTsv(rows, columns);
const actions = ['合并', '拆分', '精简', '补充', '保留'];
const decisions = ['建议采纳', '已采纳', '保留', '暂缓', '待验证', '待联动', '已拒绝', '范围外', '已实施'];
const actionable = row => ['建议采纳', '已采纳'].includes(row.处置) && row.动作 !== '保留';

export function selectOpinions(rows, ids = []) {
  const selected = rows.filter(row => actionable(row) && (!ids.length || ids.includes(row.意见号)));
  for (const id of ids) {
    if (!selected.some(row => row.意见号 === id)) throw Error(`意见 ${id} 不存在或不可实施`);
  }
  return selected;
}

function runtimePath(root, value, required) {
  const name = value.split('#')[0];
  assertRelativePath(name);
  if (name !== 'AGENTS.md' && !isRuntimeFilePath(name)) throw Error(`运行文件越界 ${name}`);
  if (/[. ](?:\/|$)|[<>"|?*]/.test(name)) throw Error(`运行文件路径异常 ${name}`);
  // 拟新增或已迁走的文件可以缺失，已有的父目录仍须逐层检查。
  if (required) resolveMaterialPath(root, name);
  else {
    let current = root;
    const parts = name.split('/');
    for (const [i, part] of parts.entries()) {
      current = path.join(current, part);
      const stat = fs.lstatSync(current, { throwIfNoEntry: false });
      if (!stat) break;
      if (i === parts.length - 1 ? !stat.isFile() : !stat.isDirectory()) throw Error(`归属路径异常 ${name}`);
    }
  }
  return name;
}

function sources(model) {
  const projects = new Map(model.projects.map(p => [p.project, p.revision]));
  const files = new Map(model.rows.map(r => [`${r.project}/${r.path}`, r]));
  return { projects, file: (project, name) => files.get(`${project}/${name}`) };
}

function checkSource(row, current, target, old, next) {
  const { 来源单元: project, 原路径, 旧提交, 候选路径, 候选提交 } = row;
  if (!project) {
    if (原路径 || 旧提交 || 候选路径 || 候选提交) throw Error('版本或来源路径缺少来源单元');
    return;
  }
  if (!old.projects.has(project)) throw Error(`未知来源单元 ${project}`);
  if (!原路径 && !候选路径) throw Error('缺少来源路径');
  const previous = old.file(project, 原路径);
  const candidate = next.file(project, 候选路径);
  if ((原路径 || 旧提交) && old.projects.get(project) !== 旧提交) throw Error('旧提交与同步前的清单不符');
  if (原路径 ? !previous : old.file(project, 候选路径)) throw Error('原路径与同步前的清单不符');
  if (next.projects.has(project)) {
    if (next.projects.get(project) !== 候选提交 || (候选路径 ? !candidate : next.file(project, 原路径))) {
      throw Error('候选路径或候选提交与准备版本不符');
    }
  } else if (候选路径 || 候选提交 || actionable(row)) throw Error('缺少可核对的候选版本');
  // 新来源或尚未采用的资料只有拟议去向。已采用的旧资料仍按覆盖前的映射核对。
  const mapped = previous?.runtime_paths || candidate?.runtime_paths;
  const linked = !previous?.runtime_paths && row.处置 === '已实施' ? target : current;
  if (mapped && !mapped.split(';').includes(linked)) throw Error(`来源没有映射到 ${linked}`);
}

export function checkOpinions({ root, change, before, candidates = { projects: [], rows: [] }, draft = false }) {
  const directory = resolveMaterialPath(root, path.relative(root, change).split(path.sep).join('/'), 'directory');
  const name = 'recommendations.tsv';
  const content = fs.readFileSync(resolveMaterialPath(directory, name), 'utf8').replace(/^\uFEFF/, '');
  const { rows } = parseTsvTable(content, columns, name);
  const old = sources(before), next = sources(candidates);
  const groups = new Map(), ids = new Set(), links = new Set();
  for (const [i, row] of rows.entries()) {
    const { 意见号, 关系号, 动作, 处置, 实施票 } = row;
    try {
      for (const key of [...columns.slice(0, 12), '来源变化', '依据']) {
        if (!row[key].trim()) throw Error(`缺少${key}`);
      }
      if (![意见号, 关系号].every(id => /^[a-zA-Z0-9][a-zA-Z0-9-]*$/.test(id))) throw Error('意见号或关系号格式错误');
      if (!actions.includes(动作) || !decisions.includes(处置)) throw Error('未知动作或处置');
      if (动作 === '保留' && ['建议采纳', '已采纳'].includes(处置)) throw Error('保留项不可安排实施');
      const first = groups.get(意见号);
      if (first && (first.动作 !== 动作 || first.处置 !== 处置)) throw Error('同一意见的动作或处置不一致');
      groups.set(意见号, row);
      const link = JSON.stringify([意见号, row.现有任务, row.当前文件, row.建议归属, row.来源单元, row.原路径, row.候选路径]);
      if (ids.has(关系号) || links.has(link)) throw Error('重复的关系号或映射');
      ids.add(关系号);
      links.add(link);
      const current = runtimePath(root, row.当前文件, 处置 !== '已实施');
      const target = runtimePath(root, row.建议归属, 处置 === '已实施');
      checkSource(row, current, target, old, next);
      resolveMaterialPath(directory, row.依据.split('#')[0]);
      if ((actionable(row) || 处置 === '已实施') && !实施票) throw Error('缺少实施票');
      if (实施票) {
        if (!/^tasks\/[^/#]+\.md$/.test(实施票)) throw Error('实施票必须是 tasks 下的 Markdown 文件');
        if (!draft || fs.existsSync(path.join(directory, 实施票))) resolveMaterialPath(directory, 实施票);
        else if (!/^tasks\/\d{2,}-[a-z0-9-]+\.md$/.test(实施票)) throw Error('新增票应使用 tasks/NN-slug.md');
      }
    } catch (error) {
      throw Error(`${name} 第 ${i + 1} 条关系 ${意见号} ${关系号}，${error.message}`);
    }
  }
  return rows;
}
