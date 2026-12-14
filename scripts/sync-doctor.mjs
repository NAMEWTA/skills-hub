// 将当前安装器的固定入口随 doctor 分发。旧文件或迁移分支不参与规则选择。
import fs from 'node:fs';
import { targets } from './init-persistence.mjs';

const assets = new URL('../skills/tools/tools-doctor/assets/navigation/', import.meta.url);
for (const [, template, directory] of [['', 'skills-hub', 'skills-hub'], ...targets]) {
  const source = new URL('./persistence/' + template + '.md', import.meta.url);
  const destination = new URL(directory + '.md', assets);
  fs.mkdirSync(new URL('.', destination), { recursive: true });
  fs.copyFileSync(source, destination);
}
