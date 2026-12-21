import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
export const codeFiles = ['index.html', 'style.css', 'script.js'];
export const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const prefix = 'const motionCatalog = ';

// 同一片段可以跨文件。外层被选中时，内部片段只输出一次。
export function blocks(source, file) {
  const stack = [], spans = [];
  const rows = source.replaceAll('\r\n','\n').split('\n');
  rows.forEach((line, index) => {
    const marker = line.trim().match(/^(?:<!--|\/\*) @(part ([\w-]+)|end) (?:-->|\*\/)$/);
    if (!marker) return;
    rows[index] = '';
    if (marker[2]) {
      if (!slug.test(marker[2])) throw Error(file + ' 片段名称无效');
      stack.push({ id: marker[2], start: index });
    } else {
      const part = stack.pop();
      if (!part || !rows.slice(part.start,index).join('').trim()) throw Error(file + ' 空片段或多余的 @end');
      spans.push({ ...part, end: index });
    }
  });
  if (stack.length) throw Error(file + ' 缺少 @end');
  return { spans, select: wanted => rows.filter((_, i) =>
    spans.some(s => wanted.has(s.id) && i>s.start && i<s.end)).join('\n').trim() };
}

export function resolveParts(entry, id, picked = new Set(), visiting = new Set()) {
  if (picked.has(id)) return picked;
  if (visiting.has(id)) throw Error('片段循环依赖 ' + id);
  const part = entry.parts.find(p => p.id === id);
  if (!part) throw Error(entry.id + ' 找不到片段 ' + id);
  visiting.add(id);
  for (const dep of part.needs) resolveParts(entry, dep, picked, visiting);
  visiting.delete(id);
  return picked.add(id);
}

function readCatalog() {
  const js = fs.readFileSync(path.join(root,'assets/gallery/catalog.js'),'utf8').trim();
  if (!js.startsWith(prefix) || !js.endsWith(';')) throw Error('目录格式错误');
  return JSON.parse(js.slice(prefix.length,-1));
}

// 只在生成索引或提取 React 代码时读取。原生片段和离线预览独立运行。
export function readPrimitives(base = root) {
  const dir = path.join(base,'assets/sources/motion-primitives');
  if (!fs.existsSync(dir)) return null;
  const read = name=>JSON.parse(fs.readFileSync(path.join(dir,name),'utf8'));
  return {...read('sources.json'),examples:read('examples.json')};
}

// 按实际 import 输出所需的本地文件，不执行第三方组件。
export function reactSource(id, example) {
  const data = readPrimitives();
  if (!data) throw Error('未安装 Motion Primitives 源码');
  const {notice,files,examples} = data;
  const name = 'components/core/'+id+'.tsx';
  if (!slug.test(id) || !Object.hasOwn(files,name)) throw Error('没有 React 原文 '+id);
  const folder = 'app/docs/'+id+'/';
  const variants = Object.keys(examples).filter(k=>k.startsWith(folder)).map(k=>k.slice(folder.length,-4));
  const selected = new Map([[name,files[name]]]);
  const images = new Set();
  if (example!==undefined) {
    if (!variants.includes(example)) throw Error('没有该组件的 React 示例 '+example);
    const key = folder+example+'.tsx';
    selected.set(key,examples[key]);
    for (const [,file] of examples[key].matchAll(/['"]\.\/shared\/images\/([\w.-]+)['"]/g)) images.add(file);
  }
  const deps = new Set(['react','react-dom','motion','tailwindcss']);
  const missing = new Set();
  // 示例可组合多个核心组件。Map 保持顺序，继续解析新加入的本地引用。
  for (const code of selected.values()) {
    for (const [,spec] of code.matchAll(/from\s+['"]([^'"]+)['"]/g)) {
      if (!spec.startsWith('@/') && !spec.startsWith('.')) {
        deps.add(spec.split('/').slice(0,spec.startsWith('@') ? 2 : 1).join('/'));
        continue;
      }
      const local = spec.replace(/^(@\/|(\.\.\/)+)/,'');
      const file = [local+'.ts',local+'.tsx'].find(k=>Object.hasOwn(files,k));
      if (file) selected.set(file,files[file]);
      else if (local==='hooks/usePreventScroll') {
        // 采用公开包接口，独立维护的第三方 hook 不随包复制。
        selected.set(local+'.ts', "export { usePreventScroll } from '@react-aria/overlays';\n");
      } else missing.add(spec);
    }
  }
  return ['React / TSX · '+id, '项目依赖（按已有版本核对） '+[...deps].join(' '),
    '将 @/ 映射到以下相对路径的根。保留已有同用途工具。配套样式需要 Tailwind CSS。'+
      (deps.has('@react-aria/overlays') ? ' 滚动锁为本包适配的转导出，使用前核对依赖。' : ''),
    ...(missing.size ? ['请换成项目已有控件或自行接入 '+[...missing].join(' ')] : []),
    ...(example ? ['示例保留调用方式，按项目调整文案和资源。'+
      (images.size ? ' 从 assets/shared/images/ 取出 '+[...images].join('、')+'，放在页面 URL 相对的 ./shared/images/，或替换成项目图片。' : '')] :
      variants.length ? ['在命令末尾追加一个示例名可取用对应写法。\n'+variants.join(' ')] : []),
    ...[...selected].map(([file,code])=>'### '+file+'\n```'+file.split('.').pop()+'\n'+code.trimEnd()+'\n```'),
    '随源码保留以下许可。\n\n'+notice.trimEnd()].join('\n\n');
}

function main([command,...args]) {
  const entries = readCatalog();
  if (command === 'search' && args.join('').trim()) {
    const words = args.join(' ').toLowerCase().trim()
      .replace(/第\s*(\d+)\s*格/g,(_,n)=>'第 '+n.padStart(2,'0')+' 格').split(/\s+/);
    const matches = entries.filter(e => words.every(w => JSON.stringify(e).toLowerCase().includes(w)));
    for (const e of matches) {
      console.log(e.title + ' · ' + e.id + '\nassets/components/' + e.category + '/' + e.id + '/guide.md');
      const exact = e.parts.filter(p => words.every(w => (p.id+' '+p.label+' '+p.usage).toLowerCase().includes(w)));
      const parts = exact.length ? exact : e.parts.filter(p => words.some(w => (p.id+' '+p.label).toLowerCase().includes(w)));
      for (const p of parts.length ? parts : e.parts) console.log('  '+p.id+'  '+p.label);
      if (e.examples?.length) console.log('  React 示例  '+e.examples.join(' '));
    }
    if (!matches.length) console.log('无匹配。请缩短关键词或查阅 references/effects.md。');
    return;
  }
  if (command === 'react' && (args.length === 1 || args.length === 2)) {
    console.log(reactSource(...args));
    return;
  }
  if (command !== 'extract' || args.length !== 2) throw Error('用法 node scripts/motion.mjs search 关键词、extract 组件名 片段名 或 react 组件名 [示例名]');
  const entry = entries.find(e => e.id === args[0]);
  if (!entry || !slug.test(entry.category) || !slug.test(entry.id)) throw Error('未知组件 ' + args[0]);
  const wanted = resolveParts(entry, args[1]);
  const dir = path.join(root,'assets/components', entry.category, entry.id);
  const output = [entry.title + ' · ' + args[1], entry.adapt];
  for (const part of entry.parts.filter(p => wanted.has(p.id))) output.push(part.id+' — '+part.usage);
  const found = new Set();
  for (const file of codeFiles) {
    const section = blocks(fs.readFileSync(path.join(dir,file),'utf8'),file);
    section.spans.forEach(s => found.add(s.id));
    const code = section.select(wanted);
    if (code) output.push('### '+file+'\n```'+file.split('.').pop()+'\n'+code+'\n```');
  }
  for (const id of wanted) if (!found.has(id)) throw Error('片段已失效 ' + id);
  console.log(output.join('\n\n'));
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
