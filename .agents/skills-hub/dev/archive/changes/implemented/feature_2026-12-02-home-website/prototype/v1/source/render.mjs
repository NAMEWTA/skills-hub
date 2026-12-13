import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects, periodTitle, rangeLabel } from './fixture.mjs';
import { frame, logPath, projectPath } from './layout.mjs';
import { overview, catalog, changelog, detail, repositoryLog, sample } from './pages.mjs';
import { demo } from './demo.mjs';

const output = fileURLToPath(new URL('../', import.meta.url));
const write = (filename, value) => {
  const target = path.join(output, filename);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === value) return;
  fs.writeFileSync(target, value);
};
function page(file, title, section, content) {
  write(file, frame({ file, title, section, content }));
}
page('index.html','项目总览','home',overview);
page('projects/index.html','项目目录','projects',catalog);
page('changelog/index.html','变更时间线','changelog',changelog);
page('demo/index.html','Home 更新演示','',demo);
const searchItems = [];
for (const project of projects) {
  page(projectPath(project),project.name,'projects',root=>detail(root,project));
  searchItems.push({ kind:'项目', name:project.name, id:project.id, title:project.name, text:project.purpose, group:project.group, url:projectPath(project) });
  if (project.periods.length) page(logPath(project),project.name+' 变更日志','projects',root=>repositoryLog(root,project));
  for (const period of project.periods) {
    searchItems.push({kind:'变更',name:project.name,id:project.id,title:periodTitle(period),text:[...period.items.map(([,txt])=>txt),period.note].filter(Boolean).join(' · '),date:rangeLabel(period),url:logPath(project,period)});
  }
  if (project.legacy) searchItems.push({kind:'补记',name:project.name,id:project.id,title:'历史补记',text:project.legacy,url:logPath(project)+'#legacy'});
  if (project.docs) page('samples/'+project.id+'-docs.html',project.docs,'',root=>sample(root,project,'docs'));
  if (project.source) page('samples/'+project.id+'-source.html',project.name+' 源代码','',root=>sample(root,project,'source'));
}
write('assets/search-index.js','window.homeSearchIndex = ' + JSON.stringify(searchItems, null, 2).replaceAll('<','\\u003c') + ';\n');
