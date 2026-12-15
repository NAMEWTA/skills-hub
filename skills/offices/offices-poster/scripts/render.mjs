import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { inspectLayout, verifyPng } from './validate.mjs';

async function openBrowser(chromium) {
  if (process.env.CHROME_PATH) return chromium.launch({ executablePath: process.env.CHROME_PATH });
  // 只在缺少配套浏览器时尝试已安装的发行版。保留其他启动错误。
  for (const channel of [undefined, 'chrome', 'msedge']) {
    try { return await chromium.launch({ channel }); }
    catch (error) {
      if (!/executable doesn't exist|distribution .+ is not found|executable not found/i.test(error.message)) throw error;
    }
  }
  throw Error('缺少可用的浏览器，请设置 CHROME_PATH 或在部署时准备 Chromium。');
}

export async function render(input, output, width = 360, scale = 3) {
  if (!input || !output || !/\.html?$/i.test(input) || !/\.png$/i.test(output)
    || !Number.isSafeInteger(width) || width <= 0 || !Number.isSafeInteger(scale) || scale <= 0) {
    throw Error('用法：node render.mjs 输入.html 新文件.png [画布宽度] [整数倍率]');
  }
  const html = await readFile(input, 'utf8');
  const { chromium } = await import('playwright').catch(() => {
    throw Error('请按运行环境说明预先准备 Playwright，已保留 HTML。');
  });
  const browser = await openBrowser(chromium);
  try {
    const page = await browser.newPage({
      viewport: { width, height: 900 }, deviceScaleFactor: scale, locale: 'zh-CN',
      javaScriptEnabled: false, offline: true, serviceWorkers: 'block',
    });
    const problems = [];
    await page.route('**/*', route => {
      problems.push('源稿包含外部请求');
      return route.abort();
    });
    page.setDefaultTimeout(15000);
    await page.setContent(html);
    const result = await page.evaluate(inspectLayout);
    if (result.width !== width) problems.push('画布实际宽度与参数不一致');
    problems.push(...result.errors);
    if (problems.length) throw Error([...new Set(problems)].join('、'));
    const png = await page.locator('#poster').screenshot({ animations: 'disabled', timeout: 30000 });
    const size = verifyPng(png, width * scale, result.height * scale);
    await writeFile(output, png, { flag: 'wx' });
    return size;
  } finally { await browser.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [, , input, output, ...options] = process.argv;
  render(input, output, ...options.map(Number))
    .then(size => console.log(output, size))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
