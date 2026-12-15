// 在隔离浏览器内检查排版，不执行源稿中的脚本。
export async function inspectLayout() {
  const nodes = document.querySelectorAll('#poster');
  if (nodes.length !== 1) throw Error('需要唯一的 #poster 画布');
  const root = nodes[0];
  const errors = [];
  if (document.querySelector('script,iframe,object,embed,link,base,meta[http-equiv],video,audio,canvas')) errors.push('请使用静态单文件源稿');
  await document.fonts.ready;
  if ([...document.fonts].some(f => f.status === 'error')) errors.push('字体加载失败');
  for (const img of document.images) {
    if (!img.naturalWidth || !img.currentSrc.startsWith('data:image/')) errors.push('图片缺失或未嵌入');
  }
  const box = root.getBoundingClientRect();
  if (box.height <= 0 || box.width <= 0) errors.push('空画布');
  const outside = (r, b) => r.left < b.left - 1 || r.right > b.right + 1
    || r.top < b.top - 1 || r.bottom > b.bottom + 1;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = new Range();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim() || n.parentElement.closest('style, title, desc')) continue;
    range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter(r => r.width && r.height);
    const label = n.textContent.trim().slice(0, 24);
    if (rects.some(r => outside(r, box))) errors.push('文字超出画布 ' + label);
    for (let el = n.parentElement; el && el !== root; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (style.overflow !== 'visible' && rects.some(r => outside(r, el.getBoundingClientRect()))) {
        errors.push('检查文字裁切 ' + label);
        break;
      }
    }
  }
  for (const el of root.querySelectorAll('img, [data-check]')) {
    if (outside(el.getBoundingClientRect(), box)) errors.push('检查内容越界 ' + el.tagName);
  }
  return { width: box.width, height: box.height, errors };
}

export function verifyPng(bytes, width, height) {
  if (bytes.length < 33 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a'
    || bytes.toString('ascii', 12, 16) !== 'IHDR' || bytes.toString('ascii', bytes.length - 8, bytes.length - 4) !== 'IEND') {
    throw Error('PNG 文件结构不完整');
  }
  const w = bytes.readUInt32BE(16), h = bytes.readUInt32BE(20);
  if (!w || !h || w !== width || Math.abs(h - height) > 3) throw Error('导出尺寸不匹配');
  return { width: w, height: h };
}
