import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { blocks, codeFiles, resolveParts, prefix, slug } from '../../../../skills/dev/dev-ui-motion/scripts/motion.mjs';

export const root = fileURLToPath(new URL('../../../../skills/dev/dev-ui-motion/', import.meta.url));
const header = '<!-- 由组件 guide.md 生成，请勿手改 -->\n';
const bootBlock = `{
  const demo = mountDemo(document, new URLSearchParams(location.search));
  if (parent !== window) {
    addEventListener('message', e => {
      if (e.source !== parent || !e.data || typeof e.data !== 'object') return;
      if (e.data.motion === 'replay') demo.replay?.();
      else if (e.data.motion === 'tempo') demo.setTempo?.(!!e.data.show);
      else if (e.data.motion === 'dismiss') demo.dismiss?.();
    });
    addEventListener('pointerdown', () => parent.postMessage({ motion: 'focus' }, '*'), true);
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) parent.postMessage({ motion: 'escape' }, '*');
    });
    parent.postMessage({ motion: 'ready' }, '*');
  }
}`;
const read = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

function folders(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).map(item => {
    if (!item.isDirectory() || !slug.test(item.name)) throw Error('无效组件目录 ' + item.name);
    return item.name;
  }).sort();
}

function describe(folder, category, id) {
  const files = fs.readdirSync(folder, { withFileTypes: true });
  if (files.some(f => !f.isFile() || ![...codeFiles, 'guide.md'].includes(f.name))) {
    throw Error('组件只接收四个普通文件 ' + id);
  }
  const guide = read(path.join(folder, 'guide.md'));
  function field(key) {
    const rows = guide.split('\n').filter(l => l.startsWith(key));
    if (rows.length !== 1 || !rows[0].slice(key.length).trim()) throw Error(id + ' 缺少或重复 ' + key);
    return rows[0].slice(key.length).trim();
  }
  const entry = {
    id, category, title: field('# '), group: field('分类｜'), summary: field('用途｜'),
    tags: field('检索｜'), ratio: field('画幅｜'), adapt: field('适配｜'), parts: []
  };
  if (!/^[1-9]\d*\/[1-9]\d*$/.test(entry.ratio)) throw Error('画幅无效 ' + id);
  if (/^窄屏高度｜/m.test(guide)) {
    const height = field('窄屏高度｜');
    if (!/^[1-9]\d*$/.test(height) || !Number.isSafeInteger(Number(height))) throw Error(id + ' 窄屏高度须为正整数');
    entry.narrowHeight = Number(height);
  }
  const seen = new Set(), sources = {};
  for (const file of codeFiles) {
    const code = read(path.join(folder, file));
    sources[file] = code;
    if (/(?:src|href)\s*=\s*["'](?:[a-z]+:|\/|\.\.)|(?:\bfetch\s*\(|@import\b)|url\(\s*["']?(?!#)[^#)]/i.test(code)) {
      throw Error(id + '/' + file + ' 请内联必要资源并移除外部依赖');
    }
    for (const span of blocks(code, id + '/' + file).spans) seen.add(span.id);
  }
  const head = sources['index.html'].match(/<head>([\s\S]*?)<\/head>/i)?.[1] || '';
  if (!/<link\s+rel=["']stylesheet["']\s+href=["']style\.css["']\s*\/?>/i.test(head)) {
    throw Error(id + ' 请在 head 中引用同目录 style.css');
  }
  if (!/<script\s+src=["']script\.js["']\s+defer(?:\s*=\s*["'][^"']*["'])?\s*><\/script>/i.test(head)) {
    throw Error(id + ' 请在 head 中以 defer 引用同目录经典 script.js');
  }
  const body = sources['index.html'].match(/<body>([\s\S]*?)<\/body>/i)?.[1].trim();
  if (!body || /<\s*(?:script|link|iframe)\b/i.test(body)) throw Error(id + ' 需要无外部脚本的 body 内容');
  const script = sources['script.js'].trimEnd();
  if (!script.includes('function mountDemo(') || !script.endsWith('\n' + bootBlock)) {
    throw Error(id + ' 请按模板提供 mountDemo 与完整嵌入通信启动块');
  }
  for (const row of guide.split('\n').filter(s => s.startsWith('| ')).slice(2)) {
    const cells = row.split('|').slice(1, -1).map(s => s.trim());
    const [part, label, deps, usage] = cells;
    if (cells.length !== 4 || cells.some(s => !s) || !seen.delete(part)) {
      throw Error(id + ' 表格或代码标记不匹配 ' + row);
    }
    entry.parts.push({ id: part, label, needs: deps === '-' ? [] : deps.split(/\s+/), usage });
  }
  if (!entry.parts.length || seen.size) throw Error(id + ' 未登记片段 ' + [...seen].join(' '));
  const bundles = entry.parts.map(part => resolveParts(entry, part.id));
  if (!bundles.some(parts => parts.size === entry.parts.length)) {
    throw Error(id + ' 缺少可完整提取的整件。请拆分独立示例，或为联动组件登记整件与实际依赖');
  }
  return entry;
}

export function generate(base = root) {
  const dir = path.join(base, 'assets/components');
  const entries = [], names = new Set(), outputs = new Map();
  const categories = [], effects = [];
  for (const category of folders(dir)) {
    const items = [];
    for (const id of folders(path.join(dir, category))) {
      if (names.has(id)) throw Error('重复组件名 ' + id);
      names.add(id);
      const entry = describe(path.join(dir, category, id), category, id);
      if (items.length && items[0].group !== entry.group) throw Error('分类名冲突 ' + category);
      entries.push(entry);
      items.push(entry);
    }
    if (!items.length) throw Error('空分类 ' + category);
    const group = items[0].group;
    const links = [];
    for (const e of items) {
      const relative = 'assets/components/' + category + '/' + e.id + '/';
      links.push('## [' + e.title + '](../../' + relative + 'guide.md)\n\n' + e.summary +
        '\n\n' + e.tags + '\n\n[打开演示](../../' + relative + 'index.html) · `' + e.id + '`');
      for (const part of e.parts) effects.push('- ' + part.label + ' · `' + part.id + '` · [' + e.title + '](../' + relative + 'guide.md)');
    }
    categories.push('- [' + group + '](categories/' + category + '.md) · ' + items.map(e => e.title).join('、'));
    outputs.set('references/categories/' + category + '.md', header + '# ' + group + '\n\n' + links.join('\n\n') + '\n');
  }
  if (!entries.length) throw Error('没有组件');
  outputs.set('references/catalog.md', header + '# 按组件用途查找\n\n' + categories.join('\n') + '\n');
  outputs.set('references/effects.md', header + '# 按局部效果查找\n\n' + effects.join('\n') + '\n');
  const catalog = prefix + '[\n' + entries.map(e => JSON.stringify(e)).join(',\n') + '\n];\n';
  outputs.set('assets/gallery/catalog.js', catalog);
  return outputs;
}

export function sync(base, write = false) {
  const outputs = generate(base);
  const stale = [];
  const categoriesDir = path.join(base, 'references/categories');
  if (fs.existsSync(categoriesDir)) {
    for (const file of fs.readdirSync(categoriesDir)) {
      const key = 'references/categories/' + file;
      if (!/\.md$/.test(file) || outputs.has(key)) continue;
      if (write && read(path.join(base, key)).startsWith(header)) fs.unlinkSync(path.join(base, key));
      else stale.push(key);
    }
  }
  const galleryDir = path.join(base, 'assets/gallery');
  if (fs.existsSync(galleryDir)) {
    for (const file of fs.readdirSync(galleryDir)) {
      if (!/^preview-[a-z0-9-]+\.js$/.test(file)) continue;
      const key = 'assets/gallery/' + file;
      if (write && read(path.join(base, key)).startsWith('// 由组件独立页生成，请勿手改\n')) fs.unlinkSync(path.join(base, key));
      else stale.push(key);
    }
  }
  for (const [key, content] of outputs) {
    const file = path.join(base, key);
    if (fs.existsSync(file) && read(file) === content) continue;
    if (!write) { stale.push(key); continue; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
  if (stale.length) throw Error('索引未同步 ' + stale.join('、'));
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  sync(root, true);
  console.log('已更新组件索引与画廊目录');
}
