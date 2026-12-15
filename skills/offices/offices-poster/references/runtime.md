# 本地导出

运行工具采用 Node.js 22.14+。从安装的 offices-poster 包运行。部署时按[依赖声明](../package.json)准备 Playwright 和匹配 Chromium，或设置 CHROME_PATH 指向已核实的本地 Chrome 可执行文件。显式设置的路径优先。未指定时先使用配套 Chromium，缺失时依次尝试本机 Chrome、Edge，不自动下载。安装器只复制文件。可在技能目录手动执行以下部署命令，已准备浏览器时跳过第二条。

```sh
npm install --ignore-scripts --no-save --no-package-lock --no-fund --no-audit
npx --no-install playwright install chromium
```

先准备本地中文字体，例如微软雅黑或 Noto Sans CJK SC。升级后核对依赖。任务中不静默安装、不联网加载字体。缺少组件时说明影响，保留可验证的 HTML。

## 命令

下例从目标项目根执行。在新的临时批次目录中准备排版稿，将示例系列和批次替换为当前值。

```sh
work="temp/skills-hub/offices/library-service/run-01"
node .agents/skills/offices-poster/scripts/render.mjs "$work/poster.html" "$work/poster.png" 360 3
```

渲染命令只写本次校样。按[交付步骤](workflow.md#收尾)核对后，将正式 HTML、PNG 与选定附录保存到系列的版本目录。

[渲染工具](../scripts/render.mjs) 接收 HTML、新 PNG 路径、可选正整数 CSS 宽度与倍率。默认 360 和 3，输出 1080 像素宽，高度随内容。横版示例可用 960 和 2，并在样式中设定 540 像素高度。运行成功打印尺寸，失败返回非零。工具拒绝覆盖已有输出，修改后先导出到新的校样位置再交付。

## 源稿约定

只渲染自己按本次资料编排的静态单文件 HTML，先审查用户模板。正文零外边距，唯一的 #poster 元素占满视口宽度，包含内边距，内容自然撑开。不要裁掉正文或使用固定视口高度撑长图。无脚本、外部样式或外链图片。用内联 SVG 和嵌入图片，移除过渡、动画与外部请求。定位图形需检查边界时加 data-check 属性。

[导出检查](../scripts/validate.mjs) 由渲染命令调用，检查画布、资源、文字边界和 PNG 尺寸。失败先读具体提示，排除缺图和字体问题，检查长文本或固定高度后重新导出。图片特别长时先减少重复内容，必要时与用户确定分卷或改尺寸。
