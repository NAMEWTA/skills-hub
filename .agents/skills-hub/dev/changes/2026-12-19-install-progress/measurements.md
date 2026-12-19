# 只读测量复现

在提交 `ec2165e59e2935d84b4c333372a431aee757c381` 的仓库根目录用 PowerShell 分别执行各段。需要本地已有的依赖。安装目录和文件缓存属于本机现场，重新检出不会复原。每段独占一个 Node 进程，内存中的计数包装随进程退出消失。所有计时单位为毫秒。未启动材料脚本或写入安装目标。

## 预演耗时与调用计数

输出依次为轮次、选择数、退出码、总时间、首次 stdout 时间、计时器回调数、调用计数、子进程时间、读取字节数和未变技能数。初次枚举用于取得预选名单，不纳入统计。

```powershell
@'
import fs from 'node:fs';
import {createInstaller,main} from './install.mjs';
import cp from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
let calls={},gitMs=0,bytes=0;
const monitor=(obj,k)=>{let f=obj[k]; obj[k]=function(...a){let s=performance.now(),r=f.apply(this,a);calls[k]=(calls[k]||0)+1;if(k==='spawnSync')gitMs+=performance.now()-s;if(k==='readFileSync')bytes+=Buffer.byteLength(r);return r}};
for(let k of ['readFileSync','lstatSync','readdirSync'])monitor(fs,k);monitor(cp,'spawnSync');syncBuiltinESMExports();
let i=createInstaller(),skills=i.catalog(),names=i.installedNames(skills,process.cwd());console.log(skills.length,names.length);
for(let n=0;n<4;n++)for(let args of [['--skill','dev-breakthrough'],['--skill',...names],['--all']]){
calls={};gitMs=bytes=0;let start=performance.now(),events=0,first,lines=[],t=setInterval(()=>events++,100);
let code=main(['install','--dry-run',...args],{stdout:l=>{first??=performance.now()-start;lines.push(l)}});
let total=performance.now()-start;clearInterval(t);
console.log(n,args[1]?args.length-1:'all',code,Math.round(total),Math.round(first),events,JSON.stringify(calls),Math.round(gitMs),bytes,lines.filter(s=>s.startsWith('would unchanged')).length);
}
'@ | node --input-type=module
```

## 文件操作分解

每轮依次记录目录枚举和预选计划耗时及各同步调用累计时间，最后为迁移数和待建链接数。只记录超过 50 ms 的单次文件调用。

```powershell
@'
import fs from 'node:fs';
import {createInstaller} from './install.mjs';
import {spawnSync} from 'node:child_process';
const project=process.cwd(), stats={};
let fsOps={...fs};
for(let k of ['lstatSync','readFileSync','readdirSync','realpathSync','readlinkSync','statSync']){
fsOps[k]=Object.assign(function(...args){let start=performance.now();try{return fs[k](...args)}finally{let dt=performance.now()-start;stats[k]=(stats[k]??0)+dt;if(dt>50)console.log(k,args[0],dt)}},fs[k])}
let i=createInstaller({fsOps});
let measure=(fn)=>{let t=performance.now(),r=fn();console.log(Math.round(performance.now()-t),Object.entries(stats).map(([k,v])=>k+'='+v.toFixed(1)).join(' '));for(let k in stats)stats[k]=0;return r};
for(let j=0;j<3;j++){let s=measure(()=>i.catalog()),n=i.installedNames(s,project),p=measure(()=>i.installationInfo(s,s.filter(t=>n.includes(t.name)),project));console.log(p.moves.length,p.actions.filter(a=>a.link.kind==='link').length)}

'@ | node --input-type=module
```

## 交互路径

模拟选择和确认，记录转圈起止时差、50 ms 计时器触发次数、期间的 note 次数和退出码。没有测量终端绘制。

```powershell
@'
import {interactive} from './cli.mjs';
for(let j=0;j<3;j++){
let t,interval,ticks=0,notes=0;
let code=await interactive({argv:['install','--dry-run'], choose:async({initialNames})=>initialNames,ui:{
intro(){},outro(){},isCancel:()=>false,confirm:async()=>true,note(){if(interval)notes++},
spinner:()=>({start(){t=performance.now();interval=setInterval(()=>ticks++,50)},stop(){clearInterval(interval);interval=null;console.log(Math.round(performance.now()-t),ticks,notes)}})}});
console.log(code)}
'@ | node --input-type=module
```

## 十个普通 Git 对象

交错运行逐个读取与批量读取，将逐个结果补齐协议头和分隔符后逐字节比较。

```powershell
@'
import {execFileSync} from 'node:child_process';
let git=(args,input)=>execFileSync('git',['--no-optional-locks',...args],{input,windowsHide:true});
let ids=git(['ls-tree','-r','--format=%(objectname)','HEAD','--','scripts/persistence']).toString().trim().split('\n').slice(0,10);
console.log(ids.length);
for(let j=0;j<4;j++){let times={},buffers={};for(let kind of (j%2?['batch','single']:['single','batch'])){let t=performance.now();if(kind==='single'){buffers.single=Buffer.concat(ids.map(id=>{let b=git(['cat-file','blob',id]);return Buffer.concat([Buffer.from(id+' blob '+b.length+'\n'),b,Buffer.from('\n')])}))}else buffers.batch=git(['cat-file','--batch'],ids.join('\n')+'\n');times[kind]=Math.round(performance.now()-t)}console.log(times,buffers.single.equals(buffers.batch))}
'@ | node --input-type=module
```

## 确认后的规划成本

每行依次是 catalog、installationInfo、两次 plan 的独立耗时和动作列表一致性。这里以 plan 代替两次 prepare，没有拿锁，也没有比较锁前锁后的真实变化。

```powershell
@'
import {createInstaller} from './install.mjs';
const p=process.cwd(),i=createInstaller(),s=i.catalog(),n=i.installedNames(s,p),sel=s.filter(a=>n.includes(a.name));
for(let j=0;j<6;j++){
let t=performance.now(),row=[];
let lap=()=>{let now=performance.now();row.push(Math.round(now-t));t=now};
let cat=i.catalog();lap();let a=i.installationInfo(cat,sel,p);lap();
let b=i.plan(sel,p);lap();let c=i.plan(sel,p);lap();console.log(row,JSON.stringify(a.actions)===JSON.stringify(b)&&JSON.stringify(b)===JSON.stringify(c))}
'@ | node --input-type=module
```
