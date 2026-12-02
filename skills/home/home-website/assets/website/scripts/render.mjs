import fs from 'node:fs';
import path from 'node:path';
import { frame, logPath, projectPath } from '../site/templates/layout.mjs';
import { itemId, periodTitle, rangeLabel } from '../site/templates/model.mjs';
import { overview, catalog, detail, repositoryLog } from '../site/templates/pages.mjs';
import { changelog } from '../site/templates/ledger.mjs';
import { publicProject } from '../site/templates/project-logs.mjs';

const json = value => JSON.stringify(value, null, 2) + '\n';

export function render(website, run, model) {
  const {title,base,projects} = model;
  const source = path.join(run,'src');
  const dist = path.join(run,'dist');
  fs.cpSync(path.join(website,'site/.vitepress'),path.join(source,'.vitepress'),{recursive:true});
  fs.cpSync(path.join(website,'site/public'),path.join(source,'public'),{recursive:true});
  const shape = {
    title, base, outDir:dist, lang:'zh-CN', cleanUrls:true, appearance:false, lastUpdated:false, mpa:true,
    head:[
      ['link',{rel:'icon',href:'data:,'}],
      ['link',{rel:'stylesheet',href:base+'home-assets/site.css'}],
      ['script',{src:base+'home-assets/start.js'}],
      ['script',{defer:'',src:base+'home-assets/search-index.js'}],
      ['script',{defer:'',src:base+'home-assets/app.js'}],
    ]
  };
  // VitePress reserves 404.md and emits an empty app shell for it.
  const notFound = frame({base,title,section:'',content:'<h1>页面不存在</h1><p><a href="'+base+'">返回项目总览</a></p>'});
  fs.writeFileSync(path.join(source,'.vitepress/config.mjs'),
    'const config = '+json(shape)
    +'config.transformHtml = (html, filename) => filename.split(/[\\\\/]/).at(-1) === "404.html"'
    +' ? html.replace(\'<div id="app"></div>\', () => '+JSON.stringify(notFound)+') : html;\nexport default config;\n');
  const urls = [];
  function write(relative,data) {
    const filename = path.join(source,relative);
    fs.mkdirSync(path.dirname(filename),{recursive:true});
    fs.writeFileSync(filename,data);
  }
  function page(route, pageTitle, section, content) {
    const stem = route.endsWith('/') || !route ? route+'index' : route;
    const name = path.posix.basename(stem);
    const markup = frame({base,title,section,content});
    // Only markup from the controlled renderers enters Vue. Source text is already escaped.
    write(stem+'.content.json',json({markup}));
    write(stem+'.md','---\n'+JSON.stringify({title:pageTitle})+'\n---\n\n'
      +'<script setup>\nimport page from "./'+name+'.content.json";\n</script>\n\n<div v-html="page.markup"></div>\n');
    urls.push(stem+'.html');
  }
  page('',title,'home',overview(base,projects));
  page('projects/','项目目录','projects',catalog(base,projects));
  page('changelog/','变更时间线','changelog',changelog(base,projects));
  urls.push('404.html');
  const index = [], catalogRows = [];
  for (const project of projects) {
    const {id,name,purpose,groups,periods,legacy} = project;
    page(projectPath(project),name,'projects',detail(base,project));
    index.push({kind:'项目',name,id,title:name,text:purpose,group:groups.join(' '),url:projectPath(project)});
    if (periods.length || legacy) page(logPath(project),name+' 变更日志','projects',repositoryLog(base,project));
    for (const period of periods) {
      const date = rangeLabel(period);
      if (!period.items.length) index.push({kind:'区间',name,id,title:periodTitle(period),text:period.note,date,url:logPath(project,period)});
      period.items.forEach(([category,text,markers],i) => {
        index.push({kind:'变更',name,id,title:text,text:[category,...markers].join(' · '),date,url:logPath(project)+'#'+itemId(period,i)});
      });
    }
    if (legacy) index.push({kind:'补记',name,id,title:'历史补记',text:legacy,url:logPath(project)+'#legacy'});
    const data = 'projects/'+id+'.json';
    write('public/data/'+data,json(publicProject(project)));
    catalogRows.push({id,name,purpose,ranges:periods.length,entries:periods.reduce((sum,period) => sum+period.items.length,0),data});
  }
  write('public/data/catalog.json',json({schemaVersion:1,projects:catalogRows}));
  write('public/home-assets/search-index.js','window.homeSearchIndex = '+JSON.stringify(index).replaceAll('<','\\u003c')+';\n');
  return {source,dist,urls,catalogRows,index};
}
