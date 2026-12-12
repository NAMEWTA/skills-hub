import fs from 'node:fs';
import path from 'node:path';
import { frame, logPath, projectPath } from '../site/templates/layout.mjs';
import { activityMonths, itemId, observationWindows, periodTitle, rangeLabel, statistics } from '../site/templates/model.mjs';
import { overview, catalog, detail, repositoryLog } from '../site/templates/pages.mjs';
import { changelog } from '../site/templates/ledger.mjs';
import { contributors, profile, commitsPage } from '../site/templates/people.mjs';
import { createMetrics, projectData, metrics } from '../site/templates/metrics.mjs';
import { publicProject } from '../site/templates/project-logs.mjs';

const json = value => JSON.stringify(value, null, 2) + '\n';

function transformHtml(html, page, base, notFound) {
  // The HTTP server may return the 404 page at a URL of any depth.
  if (page === '404.md') return html.replace('<div id="app"></div>', () => notFound);
  const depth = page.split('/').length - 1;
  const relativeRoot = '../'.repeat(depth) || './';
  return html.replace(/(<(?:link|script|img)\b[^>]*?\s(?:href|src)=")(\/[^"#?]+)"/gu, (tag, attribute, url) =>
    url.startsWith(base) && !url.startsWith('//') ? attribute + relativeRoot + url.slice(base.length) + '"' : tag);
}

export function render(website, run, model, media=new Map(), people=projectData(model.projects)) {
  const {title,base,projects} = model;
  const windows = observationWindows(projects);
  const stats = statistics(projects.flatMap(project => project.periods));
  const favicon = fs.readFileSync(path.join(website,'site/templates/favicon.png')).toString('base64');
  const source = path.join(run,'src');
  const dist = path.join(run,'dist');
  fs.cpSync(path.join(website,'site/.vitepress'),path.join(source,'.vitepress'),{recursive:true});
  fs.cpSync(path.join(website,'site/public'),path.join(source,'public'),{recursive:true});
  const shape = {
    title, base, outDir:dist, lang:'zh-CN', cleanUrls:true, appearance:false, lastUpdated:false, mpa:true,
    head:[
      ['link',{rel:'icon',type:'image/png',href:'data:image/png;base64,'+favicon}],
      ['link',{rel:'stylesheet',href:base+'home-assets/site.css'}],
      ['script',{src:base+'home-assets/start.js'}],
      ['script',{defer:'',src:base+'home-assets/search-index.js'}],
      ['script',{defer:'',src:base+'home-assets/app.js'}],
      ['script',{defer:'',src:base+'home-assets/metrics.js'}],
      ['script',{defer:'',src:base+'home-assets/activity.js'}],
    ]
  };
  // VitePress reserves 404.md and emits an empty app shell for it.
  const notFound = frame({base,title,section:'',content:'<h1>页面不存在</h1><p><a href="'+base+'">返回项目总览</a></p>'});
  fs.writeFileSync(path.join(source,'.vitepress/config.mjs'),
    'const config = '+json(shape)
    +transformHtml.toString()+'\n'
    +'config.transformHtml = (html, _filename, {page}) => transformHtml(html, page, config.base, '+JSON.stringify(notFound)+');\n'
    +'export default config;\n');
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
  page('',title,'home',overview(base,projects,stats,model,people));
  page('projects/','项目目录','projects',catalog(base,projects));
  page('changelog/','变更时间线','changelog',changelog(base,projects,windows,stats));
  urls.push('404.html');
  const index = [];
  const catalogData = {schemaVersion:2,stats,projects:[],months:activityMonths(projects).map(({key,changes,commits,groups}) => ({
    month:key === 'undated' ? null : key,changes,commits,
    projects:groups.map(({project,commits,rows}) => ({id:project.id,commits,changes:rows.filter(row=>row.index >= 0).length})),
  })),windows:windows.map(({key,from,to,at,fromAt,groups,rangeCount,stats}) => ({
    key, from, to, collectionAt:at ?? null, previousCollectionAt:fromAt ?? null,
    projects:groups.map(({project}) => project.id), rangeCount, stats,
  }))};
  const expectedData = new Map(media);
  expectedData.set('home-assets/metrics.js','window.homeMetrics = ('+createMetrics.toString()+')();\n');
  // Index once. A profile should not have to scan every commit in a busy repository.
  const byAuthor = new Map(people.ranking.map(person=>[person.id,[]]));
  for (const project of projects) for (const commit of project.activity?.commits ?? []) {
    byAuthor.get(commit.author).push({project,commit});
  }
  page('contributors/','贡献者','contributors',contributors(base,projects,people));
  const profiles = [];
  for (const person of people.ranking) {
    const {id,name,commits,additions,rows} = person;
    const url = 'contributors/'+id+'/';
    page(url,name+' · 贡献者','contributors',profile(base,projects,person,people.through,model.timezone,byAuthor.get(id)));
    index.push({kind:'贡献者',name,id,title:name,text:commits+' 次提交',url});
    profiles.push({id,name,commits,additions,projects:[...new Set(rows.map(r=>r[0]))].map(repo=>{
      const totals = metrics.sum(rows.filter(r=>r[0]===repo));
      return {id:repo,commits:totals.commits,additions:totals.additions};
    })});
  }
  expectedData.set('data/contributors.json',json({schemaVersion:1,through:people.through,timezone:model.timezone,
    projects:projects.map(p=>({id:p.id,coverage:p.activity?.coverage ?? 'missing'})),contributors:profiles}));
  for (const project of projects) {
    const {id,name,purpose,groups,periods,legacy} = project;
    const data = 'projects/'+id+'.json';
    const projected = publicProject(project);
    page(projectPath(project),name,'projects',detail(base,project,projected.stats,projects));
    page(projectPath(project)+'commits/',name+' · 提交记录','projects',commitsPage(base,project));
    page(projectPath(project)+'contributors/',name+' · 贡献者','projects',contributors(base,[project],projectData([project]),project));
    index.push({kind:'项目',name,id,title:name,text:purpose,group:groups.join(' '),url:projectPath(project)});
    page(logPath(project),name+' 变更日志','projects',repositoryLog(base,project,projected.stats));
    for (const period of periods) {
      const date = rangeLabel(period);
      if (!period.items.length || period.note) index.push({kind:'区间',name,id,title:periodTitle(period),text:period.note,date,url:logPath(project,period)});
      period.items.forEach(([category,text,markers,meta],i) => {
        index.push({kind:'变更',name,id,title:text,text:[category,meta?.area,...markers].filter(Boolean).join(' · '),
          date:meta?.date ?? date,url:logPath(project)+'#'+itemId(period,i)});
      });
    }
    if (legacy) index.push({kind:'补记',name,id,title:'历史补记',text:legacy,url:logPath(project)+'#legacy'});
    expectedData.set('data/'+data,json(projected));
    catalogData.projects.push({id,name,purpose,ranges:periods.length,entries:projected.stats.changes,
      commits:projected.stats.commits,headCommits:project.headCommits,data});
  }
  expectedData.set('data/catalog.json',json(catalogData));
  expectedData.set('home-assets/search-index.js','window.homeSearchIndex = '+JSON.stringify(index).replaceAll('<','\\u003c')+';\n');
  for (const [name,bytes] of expectedData) write('public/'+name,bytes);
  return {source,dist,urls,expectedData,index};
}
