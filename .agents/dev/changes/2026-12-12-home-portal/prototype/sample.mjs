// Run from the repository root. Only creates new files in an isolated ignored directory.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const script = (skill,name) => import(pathToFileURL(path.resolve('skills/home',skill,'scripts',name+'.mjs')));
const { routeRepo } = await script('home-route','route');
const { apply, freeze, snapshot } = await script('home-project-changelog','changelog');
const { collectContributions } = await script('home-project-changelog','contributions');

const parent = path.resolve('temp/dev/home-portal');
fs.mkdirSync(parent,{recursive:true});
const root = fs.mkdtempSync(path.join(parent,'demo-'));
const home = path.join(root,'home');
fs.mkdirSync(home);
const run = (cmd,args,options={}) => execFileSync(cmd,args,{encoding:'utf8', ...options});
const setup = JSON.parse(run(process.execPath,['skills/home/home-website/scripts/init.mjs','--home',home]));
const site = setup.website;
const save = (name,body) => fs.writeFileSync(path.join(site,name),JSON.stringify(body,null,2)+'\n');
const projects = [
  ['atlas','Atlas Kit','开发工具','收集常用的界面组件、设计规范和代码示例，帮助团队搭建一致的产品体验。','v2.4.0','组件库','增加键盘导航与焦点提示','修复深色模式下图标对比度不足的问题'],
  ['echo','Echo Flow','协作应用','把语音笔记整理成可检索的会议记录，方便团队回顾讨论和追踪决定。','v1.8.2','语音转写','支持按发言人筛选会议片段','修复长录音末尾被截断的问题'],
  ['pilot','Pilot CLI','开发工具','一条命令检查开发环境、切换工作目录并运行常用的项目脚本。','v3.1.0','命令行','支持在命令面板中搜索项目','修复带空格路径的启动问题'],
  ['orbit','Orbit','开发工具','查看服务之间的调用关系，按时间追踪请求经过的节点。','v1.2.0','调用链','按服务展示最近的请求','恢复跨服务请求的追踪标记'],
  ['folio','Folio','协作应用','为个人和团队整理设计文档，支持本地阅读和全文检索。','v1.0.1','文档','支持在目录中固定常用文档','修复分享链接的段落定位'],
  ['grove','Grove','数据分析','将分散的项目记录整理成图表，帮助团队回顾每周的工作。','v0.9.5','分析','支持自定义每周起始日','修复跨月报表数据缺失'],
];
const identities = ['WTA','admin','Mina','Kai','Rui','Sofia','Amos'];
const email = name=>name.toLowerCase()+'@example.invalid';
const contributors = identities.filter(name=>name!=='admin').map(displayName=>({
  id:displayName.toLowerCase(),displayName,
  identities:(displayName==='WTA'?['WTA','admin']:[displayName]).map(name=>({name,email:email(name)})),
}));
save('contributors.json',{contributors});
const repos = projects.map(([id,,group,purpose])=>({id,groups:[group],purpose,localPath:'../'+id,primaryRemote:null,remotes:[],intent:'work'}));
save('../repos.json',{formatVersion:2,repos,projectNames:Object.fromEntries(projects.map(([id,name])=>[id,name]))});
save('site.config.json',{title:'HomeRepo',base:'/portfolio/',headline:'探索我们的项目',
  intro:'从开发工具到协作应用，了解每个项目的用途、最近的更新和背后的贡献者。',
  publicGroups:['开发工具','协作应用','数据分析'],timezone:'Asia/Taipei',
  overrides:Object.fromEntries(projects.map(([id,,,purpose,version,area,feature,fix],i)=>[id,{
    version,featured:i<3,publishCommits:i!==1,description:area+'是这个示例项目的主要功能。'+feature+'，并已'+fix+'。',
  }]))});
const now = Date.now()-86400000;
let seed = 621;
function random() {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/2**32;
}
const collectionAt = new Date().toISOString();
for (const [index,repo] of repos.entries()) {
  const dir = path.join(root,repo.id);
  const [,name,,,,area,feature,fix] = projects[index];
  run('git',['-c','init.defaultBranch=main','init','-q',dir]);
  let input = '';
  const days = [];
  for(let i=0;i<120-index*10;i++) {
    const ago = Math.floor(random()*395);
    for (let j=0;j<Math.ceil(random()*4);j++) days.push(ago+10);
  }
  days.sort((a,b)=>b-a);
  days.push(7+index, index);
  for(const [i,ago] of days.entries()) {
    const author = identities[Math.floor(random()**1.55*(identities.length-(index%3)))];
    const identity = author+' <'+email(author)+'> '+Math.floor((now-ago*86400000)/1000+i)+' +0800';
    const title = i===days.length-1 ? feature : i===days.length-2 ? fix : ['更新使用说明','调整键盘操作','补充自动化用例','优化加载速度'][i%4]+' · '+name;
    const body = ('// sample '+i+'\n').repeat(Math.ceil(random()*145));
    input += 'commit refs/heads/main\nauthor '+identity+'\ncommitter '+identity+'\ndata '+Buffer.byteLength(title)+'\n'+title+
      '\nM 100644 inline example.js\ndata '+Buffer.byteLength(body)+'\n'+body+'\n';
  }
  run('git',['-C',dir,'fast-import','--quiet'],{input:input+'done\n'});
  const route = routeRepo(home,repo,{branchOnly:true});
  const plan = snapshot(home,freeze(home,route,{collectionAt,timezone:'Asia/Taipei'}));
  apply(home,plan,{repoId:repo.id,rangeId:plan.record.rangeId,batches:[plan.commits],entries:[
    {category:'功能',text:feature,area,added:true,commits:plan.commits.slice(-2),deliveredBy:plan.commits.at(-1)},
    {category:'修复',text:fix,area,commits:[plan.commits.at(-2)]},
  ]});
  collectContributions(home,route);
}
console.log(site);
