# 组件契约

源包 `assets/components/` 下一级是分类，二级是全库唯一的小写连字符标识。每项只保留四个普通文件：`index.html`、`style.css`、`script.js`、`guide.md`。`index.html` 使用相对路径加载 `style.css` 和经典 `script.js`，图标内联，字体走系统，禁止网络依赖、跨目录资源与构建前提。`guide.md` 使用模板的全角分隔符和四列表格，画幅为正整数宽/高，首列与源码标记相同。依赖用空格分隔，无依赖填短横线。表格内避免竖线。自有 Markdown 由入口沿分类可达。

按[模板](../assets/component-template/index.html)将可取用部分分别标记在 HTML、[样式](../assets/component-template/style.css)和[脚本](../assets/component-template/script.js)中。标记独占一行，允许嵌套或跨文件同名。提取按源码顺序合并所有命中范围。给每项写清传参、容器约束、依赖、必要的初始调用和卸载。通用 CSS 前缀、SVG 标识和监听要隔离。说明可调参数、不能拆散的关系、减少动效、验收动作与失败边界。

## 独立页与画廊直连

将演示内容放在显式的 `<body>…</body>` 内，样式和经典脚本从 head 引入。画廊通过 `<iframe>` 直接引用各组件的独立 `index.html`，不生成重复预览副本。舞台尺寸用 `cqw`、`cqh` 和视口媒体查询适配卡片、弹窗与独立窗口，画布按实际容器宽度绘制。

将演示初始化写成 `function mountDemo(root, params)`。只在 root 内查找实例节点，返回 `replay()`、`setTempo(show)` 和 `destroy()`（非模态浮层另返回 `dismiss()`，用于跨帧外部点击收起且保留草稿）。销毁时释放全局监听、计时器、指针捕获和未结束的动画。按模板在脚本末尾（`@part` 之外）调用 `mountDemo(document, new URLSearchParams(location.search))` 并接入 `postMessage` 桥接，使画廊可在不重建文档的前提下原地重播、切节奏、感知就绪与传递未消费的 `Escape`。

默认显示可操作状态。查询参数 `embed` 仅隐藏演示工具栏，`show` 切换手动操作到演示参数，`replay` 从初态开始演示一次，`part` 定位到多格演示中的目标子项。真实操作接管回放，减少动效可直接展示终态。

## 同步索引和画廊目录

修改任一组件目录或 `guide.md` 后，在仓库根运行 `node .agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs`。它只更新 `references/catalog.md`、`references/effects.md`、`references/categories/*.md` 与精简的 `assets/gallery/catalog.js`，不复制组件源码。

改名或移出条目后同步入链。工具只清理带生成标记的过期分类页与旧预览脚本。若报错，按组件名修复源文件后重新生成。
