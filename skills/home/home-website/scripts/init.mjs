#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../assets/website/', import.meta.url));
const info = target => fs.lstatSync(target,{throwIfNoEntry:false});
function ensureDirectory(target) {
  try { fs.mkdirSync(target); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  if (!info(target)?.isDirectory()) throw Error('须使用普通目录：'+target);
}
function initialize(home) {
  const requested = path.resolve(home);
  if (!info(requested)?.isDirectory()) throw Error('Home 根须为已有普通目录。');
  const root = fs.realpathSync(requested);
  const website = path.join(root,'.agents','home','website');
  for (const directory of [path.join(root,'.agents'),path.join(root,'.agents','home'),website]) ensureDirectory(directory);
  const created = [], existing = [], conflicts = [];
  function copy(from, to, relative='') {
    for (const entry of fs.readdirSync(from,{withFileTypes:true})) {
      const name = entry.name === 'gitignore.tmpl' ? '.gitignore' : entry.name;
      const original = path.join(from,entry.name);
      const target = path.join(to,name);
      const label = relative+name;
      if (entry.isDirectory()) {
        ensureDirectory(target);
        copy(original,target,label+'/');
      } else if (entry.isFile()) {
        try {
          fs.copyFileSync(original,target,fs.constants.COPYFILE_EXCL);
          created.push(label);
        } catch (error) {
          if (error.code !== 'EEXIST') throw error;
          if (!info(target)?.isFile()) throw Error('须使用普通文件：'+label);
          if (fs.readFileSync(original).equals(fs.readFileSync(target))) existing.push(label);
          else conflicts.push(label);
        }
      } else throw Error('网站模板包含非普通文件：'+label);
    }
  }
  copy(source,website);
  return {status:created.length?'initialized':'existing',website,created,existing,conflicts,
    next:['npm --prefix .agents/home/website ci','npm --prefix .agents/home/website run build','npm --prefix .agents/home/website run preview']};
}
try {
  const {values} = parseArgs({options:{home:{type:'string'},help:{type:'boolean'}}});
  if (values.help) console.log('用法：node scripts/init.mjs --home <Home 根>');
  else {
    if (!values.home) throw Error('请显式提供 --home <Home 根>。');
    console.log(JSON.stringify(initialize(values.home),null,2));
  }
} catch (error) {
  console.error(JSON.stringify({status:'failed',message:error.message}));
  process.exitCode = 1;
}
