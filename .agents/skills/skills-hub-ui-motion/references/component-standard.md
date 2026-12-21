# 组件契约

源包 assets/components/ 下一级是分类，二级是全库唯一的小写连字符标识。每项只保留四个普通文件。index.html 使用相对路径加载 style.css 和经典 script.js，图标内联，字体走系统，禁止网络依赖、跨目录资源与构建前提。guide.md 使用模板的全角分隔符和四列表格，画幅为正整数宽/高，首列与源码标记相同。依赖用空格分隔，无依赖填短横线。表格内避免竖线。自有 Markdown 由入口沿分类可达。

按[模板](../assets/component-template/index.html)将可取用部分分别标记在 HTML、[样式](../assets/component-template/style.css)和[脚本](../assets/component-template/script.js)中。标记独占一行，允许嵌套或跨文件同名。提取按源码顺序合并所有命中范围。给每项写清传参、容器约束、依赖、必要的初始调用和卸载。通用 CSS 前缀、SVG 标识和监听要隔离。说明可调参数、不能拆散的关系、减少动效、验收动作与失败边界。

## 独立页和画廊共用一次实现

将演示内容放在显式的 `<body>…</body>` 内，样式和经典脚本从 head 引入。画廊把每份内容放入独立的 Shadow Root。舞台尺寸用 `cqw`、`cqh` 适配卡片、弹窗和独立窗口。画布按实际容器宽度绘制。避免在 body 上设置组件必需的样式。

将演示初始化写成 `function mountDemo(root, params)`。只在 root 内查找实例节点，返回 `replay()`、`setTempo(show)` 和 `destroy()`。销毁时释放全局监听、计时器、指针捕获和未结束的动画。按模板在脚本末尾独占一行调用 `mountDemo(document, new URLSearchParams(location.search));`。生成器保留组件和演示函数，去掉这行独立页调用。

默认显示可操作状态。查询参数 embed 仅隐藏演示工具栏，show 切换手动操作到演示参数，replay 从初态开始演示一次。真实操作接管回放，减少动效可直接展示终态。

## 同步索引和画廊

在 `assets/sources/<来源库>/` 按库名保存可供提取的源码和示例。共享图片归 `assets/shared/images/`，示例中按页面相对路径 `./shared/images/<文件名>` 取用。原生组件保持四件套独立运行，画廊预览不读取这些数据和图片。

Motion Primitives 的检索行包含 `motion-primitives`。在 `assets/sources/motion-primitives/` 中，`sources.json` 以 `components/core/<标识>.tsx` 记录组件，`examples.json` 以 `app/docs/<标识>/<示例名>.tsx` 记录调用方式。生成器校验对应关系并提取示例名供分类、搜索和画廊显示。TSX 仅作文本，禁止注入预览。新增或更新时核对固定提交、许可、本地引用、外部资源替换与组合依赖，在第三方声明和 Change 中记录适配。

修改任一组件文件后，在仓库根运行 `node .agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs`。它更新索引、分类页、画廊数据和每项的 `assets/gallery/preview-<标识>.js`。生成时只读取源码。画廊会执行组件脚本，收录前必须审阅，禁止拼入未经核对的外来脚本。Shadow DOM 只隔离节点和样式。

改名或移出条目后同步入链。工具只清理带生成标记的过期分类页和预览脚本。若报错，按组件名修复源文件后重新生成。
