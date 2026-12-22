import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { command, isolatedGitEnvironment, temporary, write } from './helpers.mjs';
import { routeRepo } from '../skills/home/home-route/scripts/route.mjs';
import { apply, freeze, snapshot } from '../skills/home/home-project-changelog/scripts/changelog.mjs';
import { collectContributions } from '../skills/home/home-project-changelog/scripts/contributions.mjs';
import { openStore } from '../skills/home/home-project-changelog/scripts/storage.mjs';
import { diagnoseHome } from '../skills/tools/tools-doctor/scripts/home.mjs';
import { initGit, inspectGit } from '../skills/home/home-setup/scripts/git.mjs';
import { inputs } from '../skills/home/home-website/assets/website/scripts/inputs.mjs';
import { render } from '../skills/home/home-website/assets/website/scripts/render.mjs';
import { metrics, projectData } from '../skills/home/home-website/assets/website/site/templates/metrics.mjs';

const init = fileURLToPath(new URL('../skills/home/home-website/scripts/init.mjs',import.meta.url));
const cli = fileURLToPath(new URL('../skills/home/home-project-changelog/scripts/changelog.mjs',import.meta.url));
const read = file => JSON.parse(fs.readFileSync(file));
const mail = name => name.toLowerCase() + '@example.invalid';
const mapping = { contributors: [{ id:'wta', displayName:'WTA',
  identities:[{email:'WTA@Example.invalid'}, {name:'admin',repoId:'alpha'}] }] };

function fixture(t) {
  const root = temporary(t, 'home-contributions-');
  const home = path.join(root, 'Home');
  const website = path.join(home, '.agents/skills-hub/home/website');
  fs.mkdirSync(home);
  const env = isolatedGitEnvironment(path.join(root,'git-config'));
  function run(bin,args,options={}) {
    const result = command(bin, args, { env:{...env,...options} });
    assert.equal(result.status,0,result.stderr);
    return result.stdout.trim();
  }
  const install = () => JSON.parse(run(process.execPath,[init,'--home',home]));
  install();
  const json = (name,obj) => write(path.join(website,name),JSON.stringify(obj)+'\n');
  const repos = [];
  const configure = (overrides={},extra={}) => json('site.config.json',{
    title:'Portal',base:'/demo/',timezone:'Asia/Taipei',publicGroups:['Public'],overrides,...extra,
  });
  configure();
  json('contributors.json',mapping);
  function create(id) {
    const checkout = path.join(root,id);
    const git = (args,vars) => run('git',['-C',checkout,...args],vars);
    fs.mkdirSync(checkout);
    git(['init','-q','-b','main']);
    git(['config','user.name','Integrator']);
    git(['config','user.email',mail('integrator')]);
    git(['config','core.autocrlf','false']);
    const repo = {id,purpose:'Public project '+id,groups:['Public','Internal'],localPath:'../'+id,
      remotes:[],primaryRemote:null,intent:'reference'};
    repos.push(repo);
    json('../repos.json',{formatVersion:2,repos});
    const route = () => routeRepo(home,repo,{branchOnly:true});
    const filename = path.join(website,'contributions',id+'.json');
    const log = path.join(website,'changelogs',id+'.json');
    const commit = (name, files, time='2024-02-29T16:01:00Z', subject='internal-raw-subject') => {
      for (const [file,bytes] of Object.entries(files)) write(path.join(checkout,file),bytes);
      git(['add','-A']);
      git(['commit','-qm',subject,'--allow-empty'],{
        GIT_AUTHOR_NAME:name,GIT_AUTHOR_EMAIL:mail(name),
        GIT_AUTHOR_DATE:'2024-01-01T02:00:00Z',GIT_COMMITTER_DATE:time,
      });
      return git(['rev-parse','HEAD']);
    };
    function save(selection={}, taskCount=1) {
      const plan = snapshot(home,freeze(home,route(),{timezone:'Asia/Taipei',...selection}));
      const entries = Array.from({length:taskCount},(_,i)=>({category:'功能',text:'可见变更 '+(i+1),
        commits:plan.commits,deliveredBy:plan.commits.at(-1)}));
      const candidate = {repoId:id,rangeId:plan.record.rangeId,batches:[plan.commits],entries,
        ...(!entries.length && {noSignificantChanges:true})};
      assert.equal(apply(home,plan,plan.commits.length ? candidate : undefined).status,'saved');
      return plan;
    }
    return { checkout,filename,log,route,git,commit,save,collect:options=>collectContributions(home,route(),options) };
  }
  return {root,home,website,install,json,configure,create,run};
}

test('counts each commit once across tasks, merges, renames, ignored trees and changes of HEAD', t => {
  const {home,website,create,configure} = fixture(t);
  const a = create('alpha');
  const odd = process.platform==='win32' ? 'name.txt' : 'name\twith\nnewline';
  const first = a.commit('WTA',{[odd]:'a\nb\n','materials/doc':'0\n1\n','vendor/foo':'v\n','binary.dat':Buffer.from([0,1,2])});
  a.git(['switch','-q','-c','topic']);
  const second = a.commit('admin',{'feature.txt':'one\ntwo\nthree\n'});
  a.git(['switch','-q','main']);
  a.git(['mv',odd,first]);
  const third = a.commit('WTA',{});
  a.git(['merge','-q','--no-ff','topic','-m','private merge'],{GIT_AUTHOR_DATE:'2024-03-01T00:00:00Z',GIT_COMMITTER_DATE:'2024-03-01T00:00:00Z'});
  const head = a.git(['rev-parse','HEAD']);
  a.save({},2);
  const original = fs.readFileSync(a.log);
  const after = a.commit('WTA',{'feature.txt':'next\n'},'2024-03-02T00:00:00Z');
  assert.deepEqual(a.collect(),{id:'alpha',status:'saved',count:4,collected:4});
  const data = read(a.filename);
  assert.equal(data.head,head);
  assert.deepEqual(new Map(data.rows.map(r=>[r.oid,r.additions])),new Map([[first,2],[second,3],[third,0],[head,0]]));
  assert.equal(data.rows.find(r=>r.oid===head).merge,true);
  assert.ok(data.rows.every(r=>!Object.hasOwn(r,'subject')));
  const {model,pending} = inputs(website);
  const {ranking,totals} = projectData(model.projects);
  assert.deepEqual(totals,{projects:1,commits:4,additions:5});
  assert.deepEqual(ranking[0].rows,[['alpha','2024-03-01',3,5]]);
  assert.equal(ranking[0].id,'wta');
  assert.equal(pending.length,1);
  assert.equal(model.projects[0].activity.commits[0].tasks.length,2);
  const before = fs.statSync(a.filename).mtimeMs;
  assert.equal(a.collect().status,'unchanged');
  assert.equal(fs.statSync(a.filename).mtimeMs,before);
  assert.deepEqual(fs.readFileSync(a.log),original);
  a.save({},0);
  assert.equal(inputs(website).model.projects[0].activity.coverage,'missing');
  assert.ok(diagnoseHome(home).findings.some(x=>x.code==='CONTRIBUTIONS_STALE'));
  assert.deepEqual(a.collect(),{id:'alpha',status:'saved',count:5,collected:1});
  assert.equal(read(a.filename).rows.at(-1).oid,after);
  assert.equal(projectData(inputs(website).model.projects).totals.additions,6);
  assert.equal(diagnoseHome(home).findings.some(x=>x.code.startsWith('CONTRIBUTIONS_')),false);
  configure({alpha:{excludePaths:[]}});
  assert.equal(inputs(website).model.projects[0].activity.coverage,'missing');
  assert.equal(a.collect().collected,5);
  assert.equal(projectData(inputs(website).model.projects).totals.additions,9);
  const saved = read(a.filename);
  saved.rows[0].additions = 999;
  write(a.filename,JSON.stringify(saved));
  assert.throws(()=>a.collect(),{code:'CONTRIBUTIONS'});
  assert.throws(()=>inputs(website),/贡献文件损坏/u);
  assert.ok(diagnoseHome(home).findings.some(x=>x.code==='CONTRIBUTIONS_FORMAT'));
  assert.equal(a.collect({rebuild:true}).collected,5);
  assert.equal(projectData(inputs(website).model.projects).totals.additions,9);
});

test('scoped aliases aggregate across projects, profiles regroup offline and no private identities are published',t=>{
  const {root,website,create,json,configure,install,home,run} = fixture(t);
  const a = create('alpha'), b = create('beta'), c = create('hidden');
  a.commit('admin',{'a.txt':'1\n2\n'});
  b.commit('admin',{'b.txt':'3\n'});
  const sensitive = b.commit('WTA',{'c.txt':'4\n5\n'},'2024-02-28T17:13:40Z','patch bot@example.invalid git@secret.invalid:private/key');
  c.commit('SecretName',{'hidden':'x\n'});
  for (const repo of [a,b,c]) { repo.save(); repo.collect(); }
  configure({hidden:{hidden:true}});
  const initial = inputs(website);
  assert.deepEqual(initial.pending.map(p=>[p.repoId,p.name,p.commits]),[['beta','admin',1]]);
  const guest = initial.pending[0].id;
  assert.match(guest,/^guest-/u);
  const stats = projectData(initial.model.projects);
  assert.deepEqual(stats.ranking.map(p=>[p.id,p.commits,p.additions,p.projects]),[['wta',2,4,2],[guest,1,1,1]]);
  const {expectedData,source,urls} = render(website,path.join(root,'generated'),initial.model);
  assert.ok(urls.includes('contributors/wta/index.html') && urls.includes('projects/alpha/commits/index.html'));
  const pages = urls.filter(url=>url!=='404.html').map(url=>read(path.join(source,url.replace('.html','.content.json'))).markup);
  const published = [...expectedData.values(), ...pages, JSON.stringify(initial.model)].join('\n');
  assert.doesNotMatch(published,/example\.invalid|internal-raw-subject|admin|SecretName|hidden\/|Internal|\.agents|[a-f0-9]{40}/u);
  assert.ok(!published.includes(sensitive.slice(0,12)));
  const exported = JSON.parse(expectedData.get('data/contributors.json'));
  assert.deepEqual(exported.contributors[0].projects.map(p=>p.commits),[1,1]);
  const site = path.join(website,'scripts/site.mjs');
  assert.ok(!run(process.execPath,[site,'audit']).includes(mail('admin')));
  assert.equal(JSON.parse(run(process.execPath,[site,'identities'])).pending[0].name,'admin');
  const scoped = structuredClone(mapping);
  scoped.contributors[0].identities.push({repoId:'beta',name:'admin'});
  json('contributors.json',scoped);
  assert.equal(install().conflicts.includes('contributors.json'),false);
  assert.deepEqual(read(path.join(website,'contributors.json')),scoped);
  assert.equal(projectData(inputs(website).model.projects).ranking[0].commits,3);
  json('contributors.json',{contributors:[...scoped.contributors,{id:'other',displayName:'Other',identities:[{repoId:'beta',name:'admin'}]}]});
  assert.throws(()=>inputs(website),/重叠/u);
  const diagnostics = diagnoseHome(home);
  assert.ok(diagnostics.findings.some(x=>x.code==='CONTRIBUTORS_FORMAT'));
  assert.ok(!JSON.stringify(diagnostics).includes(mail('admin')));
  json('contributors.json',{contributors:[{id:'unsafe',displayName:'Unsafe',identities:[{name:'admin'}]}]});
  assert.throws(()=>inputs(website),/项目 ID/u);
  json('contributors.json',mapping);
  configure({hidden:{hidden:true},beta:{publishCommits:true}});
  const route = write(path.join(root,'route.json'),JSON.stringify(b.route()));
  assert.equal(JSON.parse(run(process.execPath,[cli,'contributions','--home',home,'--route',route,'--rebuild'])).collected,2);
  const opted = inputs(website).model.projects.find(p=>p.id==='beta').activity.commits.find(r=>r.short===sensitive.slice(0,12));
  assert.equal(opted.title,'patch 〔邮箱〕 〔链接〕');
  configure({hidden:{hidden:true}});
  assert.equal(inputs(website).model.projects.find(p=>p.id==='beta').activity.coverage,'missing');
  assert.equal(b.collect().collected,2);
  assert.ok(!fs.readFileSync(b.filename,'utf8').includes('secret.invalid'));
});

test('an explicit baseline limits metrics, missing samples preserve history and attribute changes invalidate cached line counts', t=>{
  const {website,create} = fixture(t);
  const repo = create('alpha');
  const start = repo.commit('WTA',{'before.txt':'unmeasured\n'},'2023-01-09T02:00:00Z');
  repo.save({mode:'baseline'});
  assert.equal(repo.collect().count,0);
  assert.equal(read(repo.filename).start,start);
  assert.equal(inputs(website).model.projects[0].activity.coverage,'partial');
  repo.commit('WTA',{'a.txt':'4\n5\n6\n'});
  repo.save();
  repo.collect();
  assert.equal(projectData(inputs(website).model.projects).totals.additions,3);
  repo.commit('WTA',{'.gitattributes':'a.txt -diff\n'},'2024-03-02T09:15:00Z');
  repo.save();
  assert.equal(repo.collect().collected,2);
  const totals = () => projectData(inputs(website).model.projects).totals;
  assert.deepEqual(totals(),{commits:2,projects:1,additions:1});
  const incremental = read(repo.filename);
  repo.collect({rebuild:true});
  assert.deepEqual(read(repo.filename),incremental);
  const info = write(path.join(repo.checkout,'.git/info/attributes'),'*.txt diff\n');
  assert.equal(repo.collect().collected,2);
  assert.equal(totals().additions,null);
  fs.unlinkSync(info);
  repo.collect();
  assert.equal(totals().additions,1);
  fs.unlinkSync(repo.filename);
  const source = inputs(website);
  assert.equal(source.model.projects[0].activity.coverage,'missing');
  assert.equal(source.model.projects[0].periods.length,3);
  assert.ok(source.warnings.some(s=>s.includes('补采')));
  repo.save({rebaselineReason:'确认新的统计起点。'});
  assert.equal(repo.collect().count,0);
  assert.equal(inputs(website).model.projects[0].activity.commits.length,0);
});

test('calendar uses real calendar years, daily commit totals, inclusive windows and stable ties',()=>{
  const rows = [['a','2024-02-29',3,7],['b','2024-02-29',4,1000],['a','2024-01-01',1,0]];
  const cal = metrics.calendar(rows,'2024','2024-03-31');
  const cell = cal.cells.find(c=>c.date==='2024-02-29');
  assert.equal(cal.cells.length,366);
  assert.equal(cell.row,4);
  assert.equal(cell.level,3);
  assert.equal(cell.count,7);
  assert.deepEqual(cell.projects,['a','b']);
  assert.equal(cal.cells.at(-1).future,true);
  assert.equal(cal.cells.filter(c=>!c.future).length,91);
  assert.deepEqual(metrics.range('rolling','2024-02-29'),['2023-03-01','2024-02-29']);
  assert.deepEqual(metrics.range('rolling','2025-02-28'),['2024-02-29','2025-02-28']);
  assert.deepEqual(metrics.range('week','2025-01-02'),['2024-12-27','2025-01-02']);
  assert.deepEqual(metrics.range('month','2024-03-01'),['2024-02-01','2024-03-01']);
  assert.deepEqual(metrics.range('year','2024-03-01'),['2024-01-01','2024-03-01']);
  assert.equal(metrics.sum([['a','2024-02-29',2,null],...rows]).additions,null);
  const tied = ['c','a','b'].map(id=>({id,commits:1,additions:1})).sort((a,b)=>metrics.compare(a,b,'commits'));
  assert.deepEqual(tied.map(x=>x.id),['a','b','c']);
});

test('Home Git ignores private samples but preserves curated images and identity rules, including on a template upgrade', t=>{
  const {home,website,create,configure,json,install,run,root} = fixture(t);
  const repo = create('alpha');
  repo.commit('WTA',{'a':'one\n'});
  repo.save();
  repo.collect();
  const logo = 'assets/projects/alpha/logo.png', avatar = 'assets/contributors/wta.png';
  const logoBytes = fs.readFileSync(path.join(website,'site/templates/favicon.png'));
  write(path.join(website,logo),logoBytes);
  write(path.join(website,avatar),logoBytes);
  write(path.join(website,'assets/unused.png'),logoBytes);
  write(path.join(website,'assets/projects/alpha/no.mp4'),Buffer.from([0,1,2]));
  configure({alpha:{logo,cover:logo,screenshots:[logo],description:'Example',version:'v1.0'}});
  const people = structuredClone(mapping);
  people.contributors[0].avatar=avatar;
  json('contributors.json',people);
  const {model,media} = inputs(website);
  assert.equal(media.size,1);
  const {expectedData} = render(website,path.join(root,'images'),model,media);
  assert.deepEqual(expectedData.get(model.projects[0].cover),logoBytes);
  assert.match(model.projects[0].logo,/^home-assets\/media\/[a-f0-9]{24}\.png$/u);
  const before = read(path.join(website,'contributors.json'));
  const original = write(path.join(website,'.gitignore'),'/node_modules/\r\n/.cache/\r\n/dist/\r\n/.refresh.lock/\r\n');
  assert.deepEqual(install().updated,['.gitignore']);
  assert.match(fs.readFileSync(original,'utf8'),/\/contributions\/\r\n/u);
  assert.deepEqual(read(path.join(website,'contributors.json')),before);
  const initialized = initGit(home,inspectGit(home).ignoreRevision);
  const files = initialized.trackable.filter(f=>f.startsWith('.agents/skills-hub/home/website/')).map(f=>f.slice('.agents/skills-hub/home/website/'.length));
  assert.ok(files.includes(logo) && files.includes(avatar) && files.includes('contributors.json'));
  assert.ok(files.includes('site/templates/favicon.png'));
  assert.ok(!files.includes('assets/unused.png') && !files.includes('assets/projects/alpha/no.mp4'));
  assert.ok(!files.includes('contributions/alpha.json'));
  assert.match(run('git',['-C',home,'check-ignore','--','.agents/skills-hub/home/website/contributions/alpha.json']),/contributions/u);
  configure({alpha:{cover:'assets/projects/../../outside.png'}});
  assert.throws(()=>inputs(website),/图片/u);
  configure({alpha:{cover:'assets/projects/not.png'}});
  write(path.join(website,'assets/projects/not.png'),'<svg onload="fail"></svg>');
  assert.throws(()=>inputs(website),/扩展名/u);
});

test('contribution writers reject concurrent edits and refuse linked sample directories',t=>{
  const {root,home,website,create,configure} = fixture(t);
  const a = create('alpha');
  a.commit('WTA',{'readme.md':'one\n'});
  a.save();
  a.collect();
  const store = openStore(home);
  const before = store.activityInputs('alpha');
  const data = read(a.filename);
  configure({alpha:{excludePaths:[]}});
  assert.throws(()=>store.saveActivity('alpha',data,before),{code:'STALE_CANDIDATE'});
  assert.deepEqual(fs.readFileSync(a.filename),before.before);
  const sameSettings = store.activityInputs('alpha');
  a.collect();
  const updated = fs.readFileSync(a.filename);
  assert.throws(()=>store.saveActivity('alpha',data,sameSettings),{code:'STALE_CANDIDATE'});
  assert.deepEqual(fs.readFileSync(a.filename),updated);
  const sameSample = store.activityInputs('alpha');
  a.commit('WTA',{'guide.md':'two\n'},'2024-03-02T20:00:00Z');
  a.save();
  assert.throws(()=>store.saveActivity('alpha',data,sameSample),{code:'STALE_CANDIDATE'});
  const folder = path.join(website,'contributions');
  const external = path.join(root,'external');
  fs.renameSync(folder,external);
  try { fs.symlinkSync(external,folder,process.platform==='win32'?'junction':'dir'); }
  catch (error) {
    if (['EPERM','EACCES','ENOSYS'].includes(error.code)) {
      t.diagnostic('Link creation unavailable. Concurrent modification checks completed.');
      return;
    }
    throw error;
  }
  assert.throws(()=>a.collect({rebuild:true}),{code:'UNSAFE_PATH'});
  assert.throws(()=>inputs(website),/普通目录/u);
  assert.ok(diagnoseHome(home).findings.some(f=>f.code==='CONTRIBUTIONS_PATH'));
  assert.deepEqual(fs.readFileSync(path.join(external,'alpha.json')),updated);
});
