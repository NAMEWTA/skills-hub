#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../assets/website/', import.meta.url));
const info = target => fs.lstatSync(target,{throwIfNoEntry:false});
// SHA-256 of the released v0.1.49 templates after normalizing CRLF to LF.
const previousTemplates = new Map([
  ['.gitignore', '3e548ce55c9b444f162d57048a5140770100dc1fea996f50a7aaa7b961fd3382'],
  ['package-lock.json', '97f8aedc5debd8a6461d070daaa3d9319aa1812ff94b04c3c441495d4d761b95'],
  ['package.json', '42e49990dd323ae74fbd5a06adc45f8c76d2df0e779bfcfc15687a872d145252'],
  ['scripts/artifact.mjs', 'b205c029b8482c80238ab2e294cb51860bd65b73da9e08cb7565f7719938a970'],
  ['scripts/inputs.mjs', '654c18df6dd6b01354da2a1134f3a0ae8beab302f7386888e16ad8761e7daf48'],
  ['scripts/preview.mjs', '1d01fe7e59129ee5c6a1d5d59c883119eaefa2fb762dabfb9f94a5b9518cc4d5'],
  ['scripts/render.mjs', 'ac63efa16c2501f8a018aec48abda2de6672888aade0a16c173d693157aa832e'],
  ['scripts/site.mjs', 'ff2d93d6ea09dd0cb072b2bad37314c9217b7f2f633945613ba03f831a88cc2f'],
  ['site.config.json', '2d3fa1c572d570b41828b5bf7a6a2ecc505e9c8c5c31a5d85a507c3964834e9f'],
  ['site/.vitepress/theme/index.js', '651b344b41958327aa7112c858699472e20c519bc82befe0bf9aee4d381edbf9'],
  ['site/public/home-assets/app.js', 'bed4876ba180b439aca70983f71ff5f740700240a7dca376fa069035d401df62'],
  ['site/public/home-assets/site.css', 'd92ec8cd248fc553213a98d0a1921a817459df441dcd9c828c9780e804b79a68'],
  ['site/public/home-assets/start.js', 'c1d5bb4733ec037d8cb47eae5491dd85b34ca866f142d83477eba3ce0d48ed8a'],
  ['site/templates/layout.mjs', 'dbab5669592247ac987a583f2b3f4f4956b75f8651c45133cd552cbcf2890c97'],
  ['site/templates/ledger.mjs', 'eff0d8079d7d52d31bf643ebbe060226f0005b01ca8e9a25cecd7a21e419c9d6'],
  ['site/templates/model.mjs', '33d7f23ae4a1ef856d52f17df2f90690b90222222f115f15355714384775eeae'],
  ['site/templates/pages.mjs', '5862c945ca8149b29f217c72ac5a8939a781d8177a7dca1451707f580146d6c1'],
  ['site/templates/project-logs.mjs', '05d734759f98d8438104bf3e76654be3ee29e01075671c0771b38f985b8f22fb'],
]);

const dashboardTemplates = new Map([
  ['site/templates/pages.mjs','db02173515f7055dc8eb6f0d9fbd6d6275eb1145032e65611e4558eb641126c0'],
  ['site/templates/ledger.mjs','c888afd7661ba620ead532b79ca26856e1b87f2b0d24f085b9af21db9f386b7b'],
  ['site/public/home-assets/site.css','702403de016adfbd37425611b551f15a06fb4ee0bf72d7606f6c0d0e6585c9d8'],
]);

const comparisonTemplates = new Map([
  ['scripts/inputs.mjs',['66b35105f259fafa18fcae009d1fe85c12608b4d2a2da286f06bcaca0609b450','6574f7558b7a83b746b0cd39040ce3737a66f402c4a57121895fddb3e6849791']],
  ['scripts/render.mjs',['7b748f6f31ece9dad9af728e62c39d75b5288fd4e3db7b1fd3bafb426ec78830']],
  ['site/templates/pages.mjs',['8cd03cc0ceb81f938ea238710278ca372e1bc46731aee3746a4cf04b345222cb']],
]);

const monthlyTemplates = new Map([
  ['scripts/inputs.mjs','04468bc1cfd31245dbaef867faa3d41ef022518ffb18f36183d0c033e24e21dd'],
  ['scripts/render.mjs','52346d79a642525014b0ba87af788af46f9285d96befa3b9ee1ec7a1df70f6ae'],
  ['site/templates/model.mjs','23fcc2844ce78d957e02b6858447b4c84ecc4c5585c96a7dec04098637251867'],
  ['site/templates/layout.mjs','66a2d762092465dc105def8bdb47c69431c1411265fbcd2e11601508b033b78b'],
  ['site/templates/ledger.mjs','5fe4ddbd289bc77a80a31d62aeac29a4ce0afa2dd46ce7c9e432716fea5d3db5'],
  ['site/templates/pages.mjs','324d41c43f96c00cc2cfc4e1717c5f1a0be7757c9487cfb55d2b6f4207b85c21'],
  ['site/templates/project-logs.mjs','70b4e7ac4dc21e9e6c93ac15cc58882afac84191e7b1bb7be8d79ce85487524f'],
  ['site/public/home-assets/app.js','d355c9ec67e595fe304679b4a9e9ff9382affe337dbdfec8915dd75c974c9a86'],
  ['site/public/home-assets/site.css','8cf8c0f1ed1f2856afb284a7d1bb94721c0c2229497ec213165ed50519fc68dc'],
]);

const intervalTemplates = new Map([
  ['site/templates/ledger.mjs','48160e54a7eb6fe1495764871b3831083e7902877ad7d9972b3f84f1b46fd9a3'],
  ['site/public/home-assets/app.js','a17773b19894df20e470bb5ef446b7d935dcc4a97c2d5038f3e9db1fdbd91268'],
  ['site/public/home-assets/site.css','2c0fd2446fbf4c3ed5fa32919959acae8ae43297f54c046d450f149d377306fd'],
]);

// Pristine v0.1.57 templates not already covered by an earlier digest.
const portalTemplates = new Map([
  ['site.config.json','2dc2ee1aaf99bb951b8b9d08be73b39095b4753c8bced28e4727614fb0b8475c'],
  ['scripts/inputs.mjs','b5f678ef6b475dfb766df45dd21f093f15d80bef54b5ba1d47496ce92f4dec29'],
  ['scripts/render.mjs','370c333d7b5f6282595ed4e547cd022deff912619b9670fcf0e7068abb5fc4a9'],
  ['scripts/site.mjs','4b6654378515931d5f07c24788264f74e4a5a8425b1ecfc649cb92f15ae08c46'],
  ['site/public/home-assets/app.js','98161c05b11afea7cf73e937acd63bb5f7f9f236f9da027b25eb615b853b1125'],
  ['site/public/home-assets/site.css','ee79f898e6c1696c5aef565aab68974f2676cdb818c11ae887ee3fd648775421'],
  ['site/templates/layout.mjs','23a41e990cc40b5d3503c161ed025c51d5a37b18ddfae54efbc87463e04aef7d'],
  ['site/templates/pages.mjs','171a3e322a0956e668d7919375d9e6ba9da69bf5ed732e751bc7f2d71f710f08'],
]);

// Pristine scripts released before the Home persistence root moved.
const persistenceTemplates = new Map([
  ['scripts/inputs.mjs','36237f4de94eae6b7d35bf89ecbeb2226157937c42df24754bcd1012cbf693b7'],
  ['scripts/site.mjs','6623ad736062aad6d0d2205b0077ebe0b1408470f210e836deac31faf2f1bb38'],
]);

// Untouched v0.1.95 files. Upgrade the browser code and the markup it reads together.
const timelineTemplates = new Map([
  ['site/public/home-assets/app.js','0b4c9df4a4cd05347d108248c46477c32cb64959f663d1dd53f5b66d632ccc18'],
  ['site/templates/layout.mjs','e787d2ebe382dedb069358cfc19f6db3b138c27ed666fed80cdbfd633c9ec71e'],
  ['site/templates/ledger.mjs','37311c0bede3af47a41a2f1bbb9733488f85c567142e13ed1f1c6432c70f2165'],
  ['site/templates/pages.mjs','791af41ee38555b7202c2465bbf746f8fe6fb0c232207429862c65268eb3e89a'],
]);

const normalized = bytes => bytes.toString('utf8').replace(/\r\n/gu,'\n');

function updatePristine(target, before, expected, mode) {
  const newline = before.includes('\r\n') ? '\r\n' : '\n';
  const stage = path.join(path.dirname(target),'.website-'+randomUUID()+'.tmp');
  const descriptor = fs.openSync(stage,'wx',mode);
  try {
    try { fs.writeFileSync(descriptor,normalized(expected).replaceAll('\n',newline)); }
    finally { fs.closeSync(descriptor); }
    if (!info(target)?.isFile() || !fs.readFileSync(target).equals(before)) {
      throw Error('网站模板在更新期间发生变化：'+path.basename(target));
    }
    fs.renameSync(stage,target);
  } finally {
    if (info(stage)) fs.unlinkSync(stage);
  }
}

function ensureDirectory(target) {
  try { fs.mkdirSync(target); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  if (!info(target)?.isDirectory()) throw Error('须使用普通目录：'+target);
}
function initialize(home, title) {
  if (title !== undefined && (!title.trim() || /[\x00-\x1f\x7f]/u.test(title))) throw Error('网站名称须为单行文字。');
  const requested = path.resolve(home);
  if (!info(requested)?.isDirectory()) throw Error('Home 根须为已有普通目录。');
  const root = fs.realpathSync(requested);
  let website = root;
  for (const segment of ['.agents','skills-hub','home','website']) {
    website = path.join(website,segment);
    ensureDirectory(website);
  }
  const created = [], updated = [], existing = [], conflicts = [];
  // A standalone site can own its rendering and intentionally omit default pages.
  const config = path.join(website,'site.config.json');
  if (info(config)?.isFile() && JSON.parse(fs.readFileSync(config,'utf8'))?.managedTemplates === false) {
    if (!info(path.join(website,'scripts'))?.isDirectory() || !info(path.join(website,'scripts','site.mjs'))?.isFile()) {
      throw Error('独立站点缺少 scripts/site.mjs，请先恢复网站工程。');
    }
    return {status:'existing',website,created,updated,existing,conflicts,managedTemplates:false};
  }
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
        const bytes = fs.readFileSync(original);
        let expected = bytes;
        if (label === 'site.config.json' && title !== undefined) {
          expected = Buffer.from(JSON.stringify({...JSON.parse(bytes),title},null,2)+'\n');
        }
        try {
          fs.writeFileSync(target,expected,{flag:'wx'});
          created.push(label);
        } catch (error) {
          if (error.code !== 'EEXIST') throw error;
          const current = info(target);
          if (!current?.isFile()) throw Error('须使用普通文件：'+label);
          const before = fs.readFileSync(target);
          if (label === 'contributors.json' || expected.equals(before)
            || !label.endsWith('.png') && normalized(expected) === normalized(before)) {
            existing.push(label);
          } else if ([previousTemplates, dashboardTemplates, monthlyTemplates, intervalTemplates, portalTemplates, persistenceTemplates, timelineTemplates].map(templates => templates.get(label))
            .concat(comparisonTemplates.get(label) ?? []).includes(createHash('sha256').update(normalized(before)).digest('hex'))) {
            updatePristine(target,before,expected,current.mode);
            updated.push(label);
          } else {
            conflicts.push(label);
          }
        }
      } else throw Error('网站模板包含非普通文件：'+label);
    }
  }
  copy(source,website);
  for (const folder of ['assets','assets/projects','assets/contributors']) ensureDirectory(path.join(website,folder));
  return {status:created.length?'initialized':updated.length?'updated':'existing',website,created,updated,existing,conflicts,
    next:['node .agents/skills-hub/home/website/scripts/site.mjs sources','npm --prefix .agents/skills-hub/home/website ci',
      'npm --prefix .agents/skills-hub/home/website run build','npm --prefix .agents/skills-hub/home/website run preview']};
}
try {
  const {values} = parseArgs({options:{home:{type:'string'},title:{type:'string'},help:{type:'boolean'}}});
  if (values.help) console.log('用法：node scripts/init.mjs --home <Home 根> [--title <网站名称>]');
  else {
    if (!values.home) throw Error('请显式提供 --home <Home 根>。');
    console.log(JSON.stringify(initialize(values.home,values.title),null,2));
  }
} catch (error) {
  console.error(JSON.stringify({status:'failed',message:error.message}));
  process.exitCode = 1;
}
