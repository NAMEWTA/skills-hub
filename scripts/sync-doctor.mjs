// 将当前安装器的固定入口随 doctor 分发。旧文件或迁移分支不参与规则选择。
import fs from 'node:fs';
import { targets } from './init-persistence.mjs';

const assets = new URL('../skills/tools/tools-doctor/assets/navigation/', import.meta.url);
for (const [, template, directory] of [['', 'skills-hub', 'skills-hub'], ...targets]) {
  const source = new URL('./persistence/' + template + '.md', import.meta.url);
  const destination = new URL(directory + '.md', assets);
  const current = fs.lstatSync(destination, { throwIfNoEntry: false });
  if (current && !current.isFile()) throw new Error('导航模板目标必须是常规文件 ' + destination);
  if (current && fs.readFileSync(destination).equals(fs.readFileSync(source))) continue;
  if (!current) fs.mkdirSync(new URL('.', destination), { recursive: true });
  fs.copyFileSync(source, destination);
}
