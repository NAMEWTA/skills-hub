#!/usr/bin/env node
import fs from 'node:fs';
import { isMain, repositoryRoot } from '../../../../install.mjs';
import { assertRepo, history, inventory, rounds, scope, start, openRound } from './round.mjs';
import { applyGroup, prepare } from './sync.mjs';
import { draft, selection, sourceStatus, verify } from './delivery.mjs';

const usage = 'review.mjs  inspect | list | history | start | prepare ID [组名] | apply ID 组名 | status ID | draft ID | check ID | select ID [意见号…]';

export async function main(root,args) {
  assertRepo(root);
  const [command,id,...rest] = args;
  if (args.length===1) {
    if (command==='inspect') return console.log(scope(inventory(root)));
    if (command==='history') {
      const entries = history(root);
      if (!entries.length) console.log('未找到标准命名的正式轮次。更早的资料另查归档索引。');
      for (const r of entries) console.log(r.relative,r.status,...r.files);
      return;
    }
    if (command==='list') {
      for (const item of rounds(root)) console.log(item.id,!item.ready?'初始化未完成，请核对现场':item.planned?'有计划，请核对进度':'正在准备');
      return;
    }
    if (command==='start') {
      const r = start(root);
      console.log(r.id,r.change,r.temp);
      return;
    }
  }
  if (!id || !['prepare','apply','status','check','select','draft'].includes(command)) throw Error(usage);
  const round = openRound(root,id);
  if (['prepare','apply','draft'].includes(command) && fs.existsSync(round.change+'/evidence.md')) throw Error('本轮已经结束');
  if (command==='prepare' && rest.length<=1) {
    const results = await prepare(round,rest[0]);
    for (const item of results) {
      if (item.error) console.error(item.key,'受阻',item.error);
      else console.log(item.key,item.report,...item.projects.map(p=>p.project+'@'+p.revision));
    }
    return results.some(r=>r.error) ? 1 : 0;
  }
  if (command==='apply' && rest.length===1) return console.log(await applyGroup(round,rest[0]));
  if (command==='select') {
    const rows = selection(round,rest);
    for (const id of new Set(rows.map(r=>r.意见号))) {
      console.log(id,...new Set(rows.filter(r=>r.意见号===id).map(r=>r.实施票)));
    }
    if (!rows.length) console.log('没有可实施的意见。');
    return;
  }
  if (rest.length) throw Error(usage);
  if (command==='status') {
    for (const row of sourceStatus(round)) console.log('| '+row.join(' | ')+' |');
    return;
  }
  if (command==='draft') return console.log('已创建，保留已有文件',...draft(round));
  if (command==='check') {
    const rows = verify(round);
    console.log('覆盖与引用核对通过。意见',new Set(rows.map(r=>r.意见号)).size,'关系',rows.length);
    return;
  }
  throw Error(usage);
}

if (isMain(import.meta.url)) {
  try {
    if (fs.realpathSync(process.cwd())!==fs.realpathSync(repositoryRoot)) throw Error('从本技能所在的 skills-hub 源仓根运行。');
    process.exitCode = (await main(repositoryRoot,process.argv.slice(2))) ?? 0;
  } catch(error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
