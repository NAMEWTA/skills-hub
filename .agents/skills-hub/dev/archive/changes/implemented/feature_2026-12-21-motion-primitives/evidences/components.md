# Motion Primitives 收录验收

2026-12-21，按[固定版本对照表](../source/motion-primitives.md)检查组件。读取上游默认分支，再次用 `git ls-remote` 核对 main，指向 `120f64f6ca60348e251f929e9c81f11ccbe45eda`。

## 范围与检索

- 现有 `rolling-digits` 用于时钟的局部数字，`sliding-number` 单独处理符号与小数进位。`fluid-tab-bar` 有液滴变形和特定导航布局，`animated-background` 共享的是随目标尺寸移动的底色。保留原有九项和 76 个片段。33 个核心名称在原组件目录没有同名项，按动作分别归入十类。全库共 42 个组件、109 个片段。
- 逐一对照上游注册表、Git 文件与本地数据。33 个核心、两个工具文件和许可内容相同。94 个 TSX 示例逐一核对，按媒体引用、占位链接、替代文字和内联 SVG 命名空间归一后与固定提交一致。用本地 Playwright 所带 Babel 解析全部 129 份 TS、TSX，均通过。未执行上游代码或安装其依赖，未在 React 项目进行类型检查、构建和运行。
- 在安装目录实查“同字换位”“image-comparison-hover”和“冰球守门”，分别返回 `text-morph`、带悬停示例的 `image-comparison` 和无匹配。单装测试检查 33 个条目、94 个示例、本地图片、组合依赖、滚动锁转导出、缺失站点控件提示、许可与非法参数。执行搜索和提取后安装目录快照一致。

## 浏览器

Windows 10.0.26300、Node.js 24.21.0、Chrome 159.0.8154.108、Playwright 1.57.0。运行 `node tests/browser/ui-motion.mjs`，全部 32 组通过。临时项目只安装 dev-ui-motion，另复制单独的画廊。未发生外部请求、失败响应、控制台错误或页面脚本错误。

- 逐项检查卡片、重播、放大、慢速模式、示例命令与片段命令。用真实控件验证展开收回、滑动、模拟触摸、选项联动、数字进位、滚动区和焦点恢复。浮层按 Esc 回到触发元素，画廊外层保留。独立调用 CLI 提取 33 个片段，分别写入只有三段代码的空白页，减少动效下检查双实例、快速回放、销毁和重挂。
- 检查 3∶2 的初态和回放截图。初测发现滚入视野缺少 `once` 默认值，磁吸、透视与程序坞的定时回放缺少节奏函数。补齐后复验。额外测试发现在无限旋转时用负播放速度反转会停住。改为切换方向并保留当前角度，再跑新版 33 项专项，覆盖暂停时反转、恢复、运行中开启与关闭减少动效。
- 另用本仓安装副本逐项切换减少动效，模拟触摸取消轮播、检查对比图起点与画廊 320、360、412、900、1440px 五种宽度。反转后的圆章保持播放，取消时页码未变，未出现页面横向溢出。新版专项采样详情弹窗打开与关闭，记录 28 个 DrawFrame、0 个 DroppedFrame、94 个 Paint 和 27 个 Layout。只代表该次环境。
- 整理资源后的发布复验中，饮水卡回放一次未采到下降到六杯的中间状态，单独复跑通过。环形文字用例曾在浏览器完成暂停前读取角度。24 次复现实验中有 19 次暂停仍在等待下一帧，17 次得到不稳定的比较结果。改为等待动画的 `ready` 并检查两次读数都已暂停，按圆周距离比较，24 次均通过。
- 测试从窄画廊切到另一页时，先改变旧页面宽度触发了额外的懒加载，6 个本地预览请求被导航中断。调整为先等待已发出的请求结束、离开画廊，再设置下一页的视口。保留网络断言，完整复跑 32 组通过，失败请求数为零。发布复验日志保存在本机 `temp/skills-hub/dev/release-0.1.82/`。
- 汇总和截图见本机 `temp/skills-hub/dev/ui-motion/browser/` 与 `temp/skills-hub/dev/2026-12-21-motion-primitives/`。未验证其他浏览器、实体触屏、读屏软件或宿主自动选技。示例交互在离线页面中进行，原生近似与适用条件见对应指南。[视觉确认状态](../prototype-review.md)单独记录。

## 安装与分发

用户确认按用途归档后，把 11 张 PNG 放在 `assets/shared/images/`，两个源码数据文件放在 `assets/sources/motion-primitives/`。已核对图片和核心文件逐字节未变。94 个示例对照调整前的快照，仅 22 个涉及图片的示例更换了引用路径。画廊索引、画廊脚本与原生组件未因此改变。改用 `react` 提取示例时按实际引用列出图片文件名。

在临时副本中排除两个 JSON 后，已经生成的目录检索和原生片段提取仍能工作。分别缺少 `sources.json` 和 `examples.json` 时，React 代码提取与索引校验都会失败。恢复两份数据后通过。保留两份文本作为技能内唯一的 React 数据，合计 258748 字节，单独合并 gzip 测量约 46 KB。已移除原来的 React 目录。

`node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs` 通过。用 `node install.mjs install --skill dev-ui-motion` 刷新本仓副本。源包与副本的 249 个文件相同。安装器将本仓已安装版本标记对齐到 0.1.82。Windows 返回 EPERM，未建立 `.claude/skills/dev-ui-motion` 符号链接。

`npm run check:package` 通过。隔离打包核对 0.1.82 的 85 个技能、2407 个分发文件、命令入口、资源、许可和重复安装。该环境跳过 85 个 Claude 符号链接。

`npm run check`、`npm run check:full` 和 `git diff --check` 通过。初轮本地资源检查指出示例含外部链接，改为包内图和占位链接后通过。全仓复验中 Home 的 `unknown delivery holds only its project and stale observations cannot authorize a retry` 在临时目录改名时一次返回 EPERM。未改动该模块，单独复跑通过，随后全套 755 项中通过 726 项，跳过 29 项，失败 0 项。
