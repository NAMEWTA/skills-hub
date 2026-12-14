#!/usr/bin/env node
/** 使用预先安装的 Playwright 将 HTML 封面渲染为 PDF；禁止运行时安装。 */

const path = require("path");
const fs   = require("fs");

function usage() {
  console.error("用法：node render_cover.js --input <文件.html> --out <文件.pdf> [--wait <毫秒>]");
  process.exit(1);
}

// 参数解析────────────────
const args = process.argv.slice(2);
let inputFile = null, outFile = null, waitMs = 800;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--input" && args[i + 1]) { inputFile = args[++i]; }
  else if (args[i] === "--out"   && args[i + 1]) { outFile   = args[++i]; }
  else if (args[i] === "--wait"  && args[i + 1]) { waitMs    = parseInt(args[++i], 10); }
}

if (!inputFile || !outFile) usage();
if (!fs.existsSync(inputFile)) {
  console.error(JSON.stringify({ status: "error", error: `找不到文件：${inputFile}` }));
  process.exit(1);
}

// 仅加载部署阶段准备的依赖，禁止运行时安装。
function loadPlaywright() {
  try { return require("playwright"); } catch (_) {}
  console.error(JSON.stringify({
    status: "error",
    error: "未找到 Playwright",
    hint: "请在部署阶段准备 package.json 依赖和 Chromium；用户任务期间禁止安装。"
  }));
  process.exit(2);
}

// 执行渲染────────────────
(async () => {
  const { chromium } = loadPlaywright();

  let browser;
  try {
    const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
    browser = await chromium.launch(executablePath ? { executablePath } : {});
  } catch (e) {
    console.error(JSON.stringify({
      status: "error",
      error: "Chromium 无法启动：" + String(e),
      hint: "请在部署阶段准备 Chromium 及其系统库；检查 PLAYWRIGHT_BROWSERS_PATH，或显式设置已安装浏览器的 PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH。"
    }));
    process.exit(2);
  }

  try {
    const page = await browser.newPage();
    const fileUrl = require("url").pathToFileURL(path.resolve(inputFile)).href;
    await page.goto(fileUrl);
    await page.waitForTimeout(waitMs);   // 等待样式和页面脚本稳定

    await page.pdf({
      path:            outFile,
      width:           "794px",
      height:          "1123px",
      printBackground: true,
    });

    await browser.close();

    // 基础检查：输出必须存在且大于 5 KB
    const stat = fs.statSync(outFile);
    if (stat.size < 5000) {
      console.error(JSON.stringify({
        status: "error",
        error: "输出 PDF 体积异常偏小，封面可能为空白",
        hint:  "请检查 cover.html 的渲染问题"
      }));
      process.exit(3);
    }

    console.log(JSON.stringify({
      status: "ok",
      out:    outFile,
      size_kb: Math.round(stat.size / 1024),
    }));

  } catch (e) {
    if (browser) await browser.close().catch(() => {});
    console.error(JSON.stringify({ status: "error", error: String(e) }));
    process.exit(3);
  }
})();
