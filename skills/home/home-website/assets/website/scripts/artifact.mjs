import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { directory, read } from './inputs.mjs';

export function files(root, relative = '') {
  const here = path.join(root,relative);
  if (!directory(here)) throw Error('缺少目录：'+path.basename(here));
  return fs.readdirSync(here,{withFileTypes:true}).sort((a,b) => a.name.localeCompare(b.name,'en')).flatMap(entry => {
    const name = relative ? relative+'/'+entry.name : entry.name;
    if (entry.isDirectory()) return files(root,name);
    if (!entry.isFile()) throw Error('目录含非普通文件：'+name);
    return [name];
  });
}

export function fingerprint(website, model) {
  const source = [...files(website,'scripts'),...files(website,'site'),'package.json','package-lock.json'];
  const hash = createHash('sha256').update(JSON.stringify(model));
  for (const name of source) {
    const bytes = read(path.join(website,name));
    if (!bytes) throw Error('缺少网站工程文件：'+name);
    hash.update(JSON.stringify([name,createHash('sha256').update(bytes).digest('hex')]));
  }
  return hash.digest('hex');
}

export function manifest(root, names = files(root)) {
  return names.map(name => {
    const bytes = read(path.join(root,name));
    if (!bytes) throw Error('制品在核对时发生变化：'+name);
    return [name,createHash('sha256').update(bytes).digest('hex')];
  });
}

const isOutputFile = name => /^(?:index\.html|404\.html|changelog\/index\.html|contributors\/(?:[a-z0-9][a-z0-9-]*\/)?index\.html|projects\/(?:index\.html|[a-z0-9][a-z0-9-]*\/(?:(?:changelog|commits|contributors)\/)?index\.html)|data\/(?:contributors\.json|catalog\.json|projects\/[a-z0-9][a-z0-9-]*\.json)|home-assets\/(?:media\/[a-f0-9]{24}\.(?:png|jpe?g|webp|avif)|metrics\.js|activity\.js|app\.js|search-index\.js|start\.js|site\.css)|assets\/[A-Za-z0-9_./-]+\.(?:js|css|map|woff2?)|hashmap\.json|vp-icons\.css)$/u.test(name);

function publicPath(url,base) {
  const [pathname,anchor] = url.split('#');
  const name = pathname.slice(base.length);
  return [!name || name.endsWith('/') ? name+'index.html' : name, anchor];
}

export function validateArtifact(candidate, base) {
  const {dist,urls,expectedData,index} = candidate;
  const output = files(dist);
  const found = new Set(output);
  const required = new Set([...urls,...expectedData.keys(),'home-assets/site.css','home-assets/app.js','home-assets/start.js','home-assets/activity.js']);
  for (const name of output) {
    if (!isOutputFile(name) || (/^(?:projects|contributors|home-assets|data)\//u.test(name) && !required.has(name))) throw Error('静态制品含未声明文件：'+name);
  }
  for (const name of required) {
    if (!found.has(name)) throw Error('静态制品缺少：'+name);
  }
  const bodies = new Map(urls.map(name => [name, fs.readFileSync(path.join(dist,name),'utf8')]));
  const namedTargets = new Map();
  for (const [name,html] of bodies) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/gu)].map(([,id]) => id);
    const targets = new Set(ids);
    if (targets.size !== ids.length) throw Error(name+' 含重复的页面锚点。');
    namedTargets.set(name,targets);
  }
  const origin = 'http://localhost';
  for (const [name, html] of bodies) {
    if (!html.includes('class="home-site"') || !html.includes('id="main"')) throw Error(name+' 缺少服务器渲染的正文。');
    for (const [,url] of html.matchAll(/\b(?:href|src)="([^"]+)"/gu)) {
      const location = new URL(url, origin+base+name);
      if (url.startsWith('//') || location.origin === origin && !location.pathname.startsWith(base)) {
        throw Error(name+' 的链接超出站点前缀：'+url);
      }
      if (location.origin !== origin) continue;
      const [target,anchor] = publicPath(location.pathname+location.hash,base);
      if (!found.has(target) || (anchor && !namedTargets.get(target)?.has(anchor))) throw Error(name+' 中的链接无法定位：'+url);
    }
  }
  for (const item of index) {
    const [target,anchor] = publicPath(base+item.url,base);
    if (!bodies.has(target) || (anchor && !namedTargets.get(target).has(anchor))) throw Error('搜索目标不存在：'+item.url);
  }
  for (const [name,expected] of expectedData) {
    if (!fs.readFileSync(path.join(dist,name)).equals(Buffer.from(expected))) throw Error(name+' 的公开数据与本轮不一致。');
  }
  return output;
}
