import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blocks, codeFiles, readPrimitives, resolveParts, prefix, slug } from '../../../../skills/dev/dev-ui-motion/scripts/motion.mjs';

export const root = fileURLToPath(new URL('../../../../skills/dev/dev-ui-motion/', import.meta.url));
const header = '<!-- 由组件 guide.md 生成，请勿手改 -->\n';
const previewHeader = '// 由组件独立页生成，请勿手改\n';
const read = file => fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
function folders(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).map(item => {
    if (!item.isDirectory() || !slug.test(item.name)) throw Error('无效组件目录 '+item.name);
    return item.name;
  }).sort();
}

// 每个预览均来自独立页。只拼接受维护的静态源码，生成和校验时不执行组件。
function previewScript(id, files) {
  const body = files['index.html'].match(/<body>([\s\S]*?)<\/body>/i)?.[1].trim();
  if (!body || /<\s*(?:script|link|iframe)\b/i.test(body)) throw Error(id+' 需要无外部脚本的 body 内容');
  const script = files['script.js'].trimEnd();
  const boot = 'mountDemo(document, new URLSearchParams(location.search));';
  if (!script.endsWith('\n'+boot) || !script.includes('function mountDemo('))
    throw Error(id+' 请按模板提供 mountDemo 和独立页启动行');
  return previewHeader+'(() => {\n'+script.slice(0,-boot.length)+
    'document.currentScript.preview = { mountDemo,\n  html: '+JSON.stringify(body)+
    ',\n  css: '+JSON.stringify(files['style.css'])+'\n};\n})();\n';
}

function describe(folder,category,id) {
  const files = fs.readdirSync(folder,{withFileTypes:true});
  if (files.some(f => !f.isFile() || ![...codeFiles,'guide.md'].includes(f.name))) throw Error('组件只接收四个普通文件 '+id);
  const guide = read(path.join(folder,'guide.md'));
  function field(key) {
    const rows = guide.split('\n').filter(l=>l.startsWith(key));
    if (rows.length!==1 || !rows[0].slice(key.length).trim()) throw Error(id+' 缺少或重复 '+key);
    return rows[0].slice(key.length).trim();
  }
  const entry = {
    id, category, title: field('# '), group: field('分类｜'), summary: field('用途｜'),
    tags: field('检索｜'), ratio: field('画幅｜'), adapt: field('适配｜'), parts: []
  };
  if (!/^[1-9]\d*\/[1-9]\d*$/.test(entry.ratio)) throw Error('画幅无效 '+id);
  const seen = new Set(), sources = {};
  for (const file of codeFiles) {
    const code = read(path.join(folder,file));
    sources[file] = code;
    if (/(?:src|href)\s*=\s*["'](?:[a-z]+:|\/|\.\.)|(?:\bfetch\s*\(|@import\b)|url\(\s*["']?(?!#)[^#)]/i.test(code)) {
      throw Error(id+'/'+file+' 请内联必要资源并移除外部依赖');
    }
    for (const span of blocks(code,id+'/'+file).spans) seen.add(span.id);
  }
  for (const row of guide.split('\n').filter(s=>s.startsWith('| ')).slice(2)) {
    const cells = row.split('|').slice(1,-1).map(s=>s.trim());
    const [part,label,deps,usage] = cells;
    if (cells.length!==4 || cells.some(s=>!s) || !seen.delete(part))
      throw Error(id+' 表格或代码标记不匹配 '+row);
    entry.parts.push({id:part,label,needs:deps==='-'?[]:deps.split(/\s+/),usage});
  }
  if (!entry.parts.length || seen.size) throw Error(id+' 未登记片段 '+[...seen].join(' '));
  for (const part of entry.parts) resolveParts(entry,part.id);
  return { entry, preview: previewScript(id,sources) };
}

// 画廊只需要示例名。第三方 TSX 保留在安装包的数据文件，绝不拼入预览脚本。
function reactIndex(base) {
  const data = readPrimitives(base);
  const index = new Map();
  if (!data) return index;
  const {files,examples} = data;
  for (const name of Object.keys(files)) {
    const match = name.match(/^components\/core\/([a-z0-9-]+)\.tsx$/);
    if (match) index.set(match[1],[]);
  }
  for (const name of Object.keys(examples)) {
    const match = name.match(/^app\/docs\/([a-z0-9-]+)\/([a-z0-9-]+)\.tsx$/);
    if (!match || !index.has(match[1])) throw Error('React 示例没有对应组件 '+name);
    index.get(match[1]).push(match[2]);
  }
  return index;
}

export function generate(base = root) {
  const dir = path.join(base,'assets/components');
  const react = reactIndex(base);
  const entries = [], names = new Set(), outputs = new Map();
  const categories = [], effects = [];
  for (const category of folders(dir)) {
    const items = [];
    for (const id of folders(path.join(dir,category))) {
      if (names.has(id)) throw Error('重复组件名 '+id);
      names.add(id);
      const {entry:e,preview} = describe(path.join(dir,category,id),category,id);
      if (e.tags.split(' ').includes('motion-primitives')) {
        if (!react.has(id)) throw Error('未找到 React 核心 '+id);
        e.examples = react.get(id);
        react.delete(id);
      }
      outputs.set('assets/gallery/preview-'+id+'.js',preview);
      if (items.length && items[0].group!==e.group) throw Error('分类名冲突 '+category);
      entries.push(e);
      items.push(e);
    }
    if (!items.length) throw Error('空分类 '+category);
    const group = items[0].group;
    const links = [];
    for (const e of items) {
      const relative = 'assets/components/'+category+'/'+e.id+'/';
      links.push('## ['+e.title+'](../../'+relative+'guide.md)\n\n'+e.summary+
        '\n\n'+e.tags+'\n\n[打开演示](../../'+relative+'index.html) · `'+e.id+'`'+
        (e.examples?.length ? '\n\nReact 示例名　'+e.examples.map(name=>'`'+name+'`').join('、') : ''));
      for (const part of e.parts) effects.push('- '+part.label+' · `'+part.id+'` · ['+e.title+'](../'+relative+'guide.md)');
    }
    categories.push('- ['+group+'](categories/'+category+'.md) · '+items.map(e=>e.title).join('、'));
    outputs.set('references/categories/'+category+'.md',header+'# '+group+'\n\n'+links.join('\n\n')+'\n');
  }
  if (!entries.length) throw Error('没有组件');
  if (react.size) throw Error('React 核心缺少对应的离线组件 '+[...react.keys()].join('、'));
  outputs.set('references/catalog.md',header+'# 按组件用途查找\n\n'+categories.join('\n')+'\n');
  outputs.set('references/effects.md',header+'# 按局部效果查找\n\n'+effects.join('\n')+'\n');
  outputs.set('assets/gallery/catalog.js',prefix+JSON.stringify(entries,null,2)+';\n');
  return outputs;
}

export function sync(base, write = false) {
  const outputs = generate(base);
  const stale = [];
  for (const [dir,pattern,marker] of [
    ['references/categories',/\.md$/,header],
    ['assets/gallery',/^preview-[a-z0-9-]+\.js$/,previewHeader]
  ]) {
    const folder = path.join(base,dir);
    if (!fs.existsSync(folder)) continue;
    for (const file of fs.readdirSync(folder)) {
      const key = dir+'/'+file;
      if (!pattern.test(file) || outputs.has(key)) continue;
      if (write && read(path.join(base,key)).startsWith(marker)) fs.unlinkSync(path.join(base,key));
      else stale.push(key);
    }
  }
  for (const [key, content] of outputs) {
    const file = path.join(base,key);
    if (fs.existsSync(file) && read(file)===content) continue;
    if (!write) { stale.push(key); continue; }
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,content);
  }
  if (stale.length) throw Error('索引未同步 '+stale.join('、'));
}

if (process.argv[1] && fs.realpathSync(process.argv[1])===fileURLToPath(import.meta.url)) {
  sync(root,true);
  console.log('已更新组件索引、画廊数据和同页预览');
}
