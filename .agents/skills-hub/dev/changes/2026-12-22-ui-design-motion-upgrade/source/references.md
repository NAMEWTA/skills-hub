# 界面文案、液滴导航与像素主题开关的依据

2026-12-22 对照用户指定的三份资料。运行原件位于本机 `temp/skills-hub/dev/2026-12-22-ui-skills-optimization/`。视频时点为取样观察值，无法据此确定源码、具体缓动、用户按键或作者身份。新增演示由本仓独立编写，不分发原片、截图、声音、第三方图标文件、组件实现或下载的检查脚本。

## A　界面文案

[Batuhan Karasakal 的 ux-writing](https://github.com/batuhankarasakal/Skills/tree/63f63a8ae0d8cafcf26c31509aab0cf95c485395/skills/ux-writing)，提交按派发单固定为 `63f63a8ae0d8cafcf26c31509aab0cf95c485395`。本地 LICENSE 为 MIT，Copyright (c) 2026 Batuhan Karasakal。原件在 `ux-writing/`，未见清单列出的 REPO_README.md。所需方法、两份脚本、示例和许可可读。按选定快照核对，未运行来源脚本。

| 本地原件 | SHA-256 | 采用与调整 |
| --- | --- | --- |
| SKILL.md | `fe26a76eecfc4115e209b818534c1788a4bc3497dac1b8bff51eb116938f7d7d` | 按界面时刻、动作与结果、6 种语气、朗读与伪本地化复查组织，增加中文和审批语境 |
| scripts/ux-writing.js | `a2064e66e4db1ff464746e50cbfce3ac4eda5bd52cab8aeff75557b1c216a278` | 核对角色预算、确定项与待查项、动词和事实字段、复数、术语、可见元素和临时标注。采用方法，未移植构造器、替换器、覆盖层或代码 |
| scripts/check-ux-writing.mjs | `df7b4ccde4e21fd9929c2484c2524ab7e54a943827a1db9dd52cb763de232c3c` | 核对源码、词条键、属性、调用、动态内容和过滤边界。改为逐角色检查及页面回查 |
| examples/ux-writing.json | `abce207f55c8b61280de674c172f60ffe588db5370e74c977371ba447785035b` | 沿用 terms、names、ignore 的职责，另写项目可裁剪的双语词表示例 |

原检查器的 locale 模式只匹配部分英文路径，术语匹配依赖英文词界，角色由标签和键名猜测。静态扫“请”会误伤“申请”，“登陆”也可能是地理语义。代码中的引导语气与正文对感叹号的要求有出入，按派发要求只在成功反馈允许。预算按英文源词条保留，中文复核实际字形。以整句复数和插值取代分段拼接示例。授权、外发、结果未知和真实可撤销行为先从项目查证，不按一条关键词自动改稿。没有引入 MIT 代码或随包运行工具，安装器的核心许可清单保持原样。

[界面文案](../../../../../../skills/dev/dev-ui-design/references/ux-writing.md)维护措辞、预算与复验。[交互审查](../../../../../../skills/dev/dev-ui-design/references/interaction-review.md)核对能否恢复及焦点。[产品界面](../../../../../../skills/dev/dev-ui-design/references/product-ui.md)核实实际状态。

## B　帖文、工具分工与液滴导航

[发布者 Aymen（@aymenpursue）的帖子](https://x.com/aymenpursue/status/2134967199630852445?s=19)由 `x-post/tweet_fx.json` 提供，发帖时间为 2026-12-21 11:00:20 UTC，媒体 ID 为 `2134967181838606336`。正文列出 14 个仓库。视频没有提供能确认实现技术和原设计作者的证据。

### 14 个仓库

逐项比对本帖 URL 与[前次逐仓固定的 README 及适用范围](../../../archive/changes/implemented/feature_2026-12-19-ui-motion/source/everyday-actions.md#原帖完整顺序与选型依据)。集合相同，顺序不同。这里沿用已核对的版本依据，没有重查远端分支或安装其中任何库。

| 本帖顺序 | 仓库 | 本次保留的边界 |
| --- | --- | --- |
| 1 | flohoeller/affectui | React 单文件内含样式，核对可用组件、属性、主题、权限与真实状态 |
| 2 | airbnb/lottie-web | 已导出的动画数据与播放器生命周期 |
| 3 | motion-canvas/motion-canvas | 旁白和矢量演示同步 |
| 4 | juliangarnier/anime | 目标编排与属性写入归属 |
| 5 | mattdesl/gifenc | 调色板和逐帧 GIF 编码 |
| 6 | remotion-dev/skills | Remotion 项目方法与按帧渲染分开 |
| 7 | konvajs/konva | 二维命中、变换与拖动 |
| 8 | franciscop/ola | 高频变化的数值目标和当前值分离 |
| 9 | motiondivision/motion | 沿用框架内布局、手势和卸载 |
| 10 | jonobr1/two.js | 二维路径与渲染端选择 |
| 11 | lume/lume | 确需空间与遮挡的场景 |
| 12 | ManimCommunity/manim | 数学场景和公式讲解 |
| 13 | CreateJS/TweenJS | 既有场景的显式串联和时钟 |
| 14 | jeremyckahn/shifty | 上层掌管补间、暂停和取消 |

本次另查 [affectUI](https://github.com/flohoeller/affectui) 本地材料。以下摘要固定本次读到的文件，不据此假定与前次远端提交字节相同。

| 文件 | SHA-256 |
| --- | --- |
| README.md | `83743b6786b19e719b3edb43aeea287185bd9af2078971a8a268fe07e744f06b` |
| SKILL.md | `41b39083e4fb8cd6c942a3ce74d0a245e350d31e3990adbd1ac6f9c32eb56055` |
| checklist.md | `93bc3786466b0ba5d6b7e896e1e6d8cdbc8cb240e16ce552bdcdea516f30fa57` |
| theming.md | `9a02a405ae2e8f556d037d372b1698c826fbc179703e3e4ce929bc425aac6e35` |

README 区分 React 19 单文件组件、公开源文件和另需授权的组件。仅保留交互与集成判断。等待首段输出时没有真实工具事件就不轮播虚构步骤。输入审批、实际工具执行、结果分别显示。按现有主题入口映射语义变量，窄容器与整屏分别验证。详见[宿主选型与集成](../../../../../../skills/dev/dev-ui-motion/references/integration.md)。没有引入其安装命令、令牌、React 依赖、付费源码或示例数据。

### 导航观测

`x-post/x_video.mp4` 的 SHA-256 为 `057b5524b8d2f292da0937712a9502df844c7eb58ef5b985bba042e6ac2afb25`。本机 Chrome 读取 1080×1350、6.516667 秒，视频 391 帧，约 60 fps。对照 21 帧联系表、单帧和尾帧。炭黑底上 9 列 11 行，格距约 120。玻璃栏约从 (70,751) 到 (1010,959)，5 个中心横坐标约为 196、368、540、712、884。白色线稿图标宽约 88。栏内能看到拉长的背景图标。

| 秒 | 可见变化 |
| --- | --- |
| 0、0.25、0.42、0.55、0.75 | 开头已在跨栏飞行，紫滴向左落入首页。上方溅点，左端下压，半调点阵展开，波纹扫过左侧图标 |
| 1.08、1.25、1.55、1.67、1.83 | 首页褪色，飞滴由紫转蓝，落入指南针上缘，指针旋转，点阵与背景颜色一起变化 |
| 2.33、2.75、2.88、3、3.25 | 蓝点收回，粉色尾珠下落，爱心填满，中间下沉，背景波纹对称展开 |
| 4.13、4.25、4.50 | 金色尾珠接近铃铛，铃身斜摆，再回正。右侧点阵先亮，背景随后亮起 |
| 5.38、5.5、6.13、片尾 | 绿色落到头像，右边缘下沉。离开时头肩分离，片尾回到跨栏弧顶 |

[液滴导航](../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/droplet-ripple-dock/guide.md)与已有流体标签栏的文字展开和尾巴合并不同，可独立提取背景场、半调和飞滴。玻璃以本地画布分带采样近似，曲线、阻尼和图标路径由本仓编写。回放从弧顶开始，保留 5 次落点，结束停在个人页，避免在半空硬切。中途改向、回调、键盘与减少动效根据任务补入。

## C　像素开关观测

用户指定本机 `20261222-093019.mp4`，SHA-256 为 `4ff058260232eca8c21301cc1112a41dfde3cfe38f4d8167d7d10727eadd433b`。本机 Chrome 读取 248×150、8.4333 秒，视频 253 帧，约 30 fps。原作者未核实。逐张查看 20 帧及联系表，另查片尾。画面中轨道约 198×102，滑块边长约 92。实际实现按任务给定的约 2.05 比 1 和内缩方形滑块调校，保留直边、凹槽和明暗光源。视频里的手形光标、浮字和进度条不进入组件。

| 秒 | 可见变化 |
| --- | --- |
| 0、0.75、1.00 | 左端白色月牙，缺口有浅棋盘影和微星，冷光从底边照向滑块 |
| 1.25、2.50、2.75、3.50 | 快切中段亮边移向侧面，白点散开。右端深色太阳，上缘金光。返回时亮边换侧，再现月牙 |
| 3.70、3.90、4.05、4.20、4.35、4.50、4.70 | 慢移中月牙先松散，粒子由白变深，接近右端时聚成太阳，滑块、凹槽与外部环境一起变亮 |
| 5.70、5.90、6.10、6.25、6.40、6.60、片尾 | 从右向左经过散点，暖光退到左边缘，冷光从下侧恢复，片尾停在月牙 |

[像素开关](../../../../../../skills/dev/dev-ui-motion/assets/components/switches/pixel-particle-switch/guide.md)独立于已有日食开关。像素坐标、颗数、涡旋、星点明暗与切换时长均为近似。用极角配对和一条进度轴保证拖动可逆。快切与慢拖按画面推断，真实指针捕获、取消、键盘与强制颜色属于补足设计。两项的复用方法见[单进度绘制与交互接管](../../../../../../skills/dev/dev-ui-motion/references/motion-techniques.md)。
