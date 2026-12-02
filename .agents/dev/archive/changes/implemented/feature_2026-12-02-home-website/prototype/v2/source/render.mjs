import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { projects, itemId, periodTitle, rangeLabel, sampleMode, useLocalHome } from './fixture.mjs';
import { frame, logPath, projectPath } from './layout.mjs';
import { overview, catalog, detail, repositoryLog, sample } from './pages.mjs';
import { changelog } from './ledger.mjs';
import { demo } from './demo.mjs';
import { publicProject, readHome } from './project-logs.mjs';

const {values} = parseArgs({options:{home:{type:'string'},out:{type:'string'}}});
const template = fileURLToPath(new URL('../',import.meta.url));
if (values.home && !values.out) throw Error('读取实际 Home 时用 --out 指定新的本地预览目录。');
const output = values.out ? path.resolve(values.out) : template;
if (values.out && fs.existsSync(output) && fs.readdirSync(output).length) throw Error('指定的本地预览目录已有文件。');
if (values.home) useLocalHome(readHome(values.home));
function write(filename,value) {
  const target = path.join(output,filename);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  if (fs.existsSync(target) && fs.readFileSync(target,'utf8')===value) return;
  fs.writeFileSync(target,value);
}
const json = data => JSON.stringify(data,null,2)+'\n';
if (values.out) {
  for (const file of ['site.css','start.js','app.js']) write('assets/'+file,fs.readFileSync(path.join(template,'assets',file),'utf8'));
}
function page(file,title,section,content) {
  write(file,frame({file,title,section,content}));
}
page('index.html','项目总览','home',overview);
page('projects/index.html','项目目录','projects',catalog);
page('changelog/index.html','变更时间线','changelog',changelog);
if (sampleMode) page('demo/index.html','Home 更新演示','',demo);
const searchItems=[];
const catalogRows=[];
for (const project of projects) {
  page(projectPath(project),project.name,'projects',root=>detail(root,project));
  searchItems.push({kind:'项目',name:project.name,id:project.id,title:project.name,text:project.purpose,group:project.group,url:projectPath(project)});
  if (project.periods.length || project.legacy) page(logPath(project),project.name+' 变更日志','projects',root=>repositoryLog(root,project));
  for (const period of project.periods) {
    const date=rangeLabel(period);
    if (!period.items.length) searchItems.push({kind:'区间',name:project.name,id:project.id,title:periodTitle(period),text:period.note ?? '',date,url:logPath(project,period)});
    period.items.forEach(([category,text,markers=[]],i)=>{
      searchItems.push({kind:'变更',name:project.name,id:project.id,title:text,text:[category,...markers].join(' · '),date,url:logPath(project)+'#'+itemId(period,i)});
    });
  }
  if(project.legacy) searchItems.push({kind:'补记',name:project.name,id:project.id,title:'历史补记',text:project.legacy,url:logPath(project)+'#legacy'});
  if(project.docs) page('samples/'+project.id+'-docs.html',project.docs,'',root=>sample(root,project,'docs'));
  if(project.source) page('samples/'+project.id+'-source.html',project.name+' 源代码','',root=>sample(root,project,'source'));
  const data=publicProject(project);
  write('data/projects/'+project.id+'.json',json(data));
  catalogRows.push({id:project.id,name:project.name,purpose:project.purpose,ranges:data.ranges.length,entries:project.periods.reduce((sum,r)=>sum+r.items.length,0),data:'projects/'+project.id+'.json'});
}
write('data/catalog.json',json({schemaVersion:1,projects:catalogRows}));
write('assets/search-index.js','window.homeSearchIndex = '+JSON.stringify(searchItems).replaceAll('<','\\u003c')+';\n');
