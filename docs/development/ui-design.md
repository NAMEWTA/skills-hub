# 提取设计规范、审计和优化 UI

## 复用具体组件

在安装了 [dev-ui-motion](../../skills/dev/dev-ui-motion/SKILL.md) 的项目，先查[分类](../../skills/dev/dev-ui-motion/references/catalog.md)和[局部效果](../../skills/dev/dev-ui-motion/references/effects.md)。用浏览器打开 `.agents/skills/dev-ui-motion/assets/gallery/index.html`，可按分类浏览、搜索、直接操作、重播并一键复制提取命令。库中每个微交互、控件与可视化图表都是独立目录的纯 HTML、CSS、JS 参考实现，可直接复刻并迁入 React、Vue、Svelte 或原生项目。整页设计仍按项目规范判断，已安装库保持只读。

要做灯光控制，先试玩[光感场景调灯面板](../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/index.html)。在 `dev-ui-motion` 目录运行 `node scripts/motion.mjs search "色温"`，用 `node scripts/motion.mjs extract scene-lighting-panel kelvin-arc` 单独取出弧形色温条。五路联动和单路推子的接法见[调灯面板指南](../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/guide.md)。

按触发动作和预期结果搜索。运行 `node scripts/motion.mjs search "提交 等待"` 可找到[提交收缩等待环](../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/guide.md)，搜“点赞”可比较[点赞爆发计数](../../skills/dev/dev-ui-motion/assets/components/buttons/like-burst/guide.md)和[赞同拇指加一](../../skills/dev/dev-ui-motion/assets/components/buttons/thumb-plus/guide.md)，搜“撒花”“验证码”“拖拽排序”“骨架屏”“年付”“日期区间”或“导出 轻提示”均可直达对应独立目录。按[反馈时机](../../skills/dev/dev-ui-motion/references/integration.md#按反馈时机选组件)选择动作，按[框架迁移与宿主交互](../../skills/dev/dev-ui-motion/references/integration.md#框架接入与原生挂载)接入事件、主题变量与清理。

在画廊搜索下列关键词，可按动效单独取用代码。在 `dev-ui-motion` 目录运行表中命令。

| 试玩与搜索 | 提取命令 | 接入时验证 |
| --- | --- | --- |
| [扫码开启双重验证](../../skills/dev/dev-ui-motion/assets/components/inputs/two-factor-setup/index.html) | `node scripts/motion.mjs extract two-factor-setup` | [用演示码观察错误退场和成功合框，在等待时返回并检查迟到结果](../../skills/dev/dev-ui-motion/assets/components/inputs/two-factor-setup/guide.md) |
| [滚轮时长选择器](../../skills/dev/dev-ui-motion/assets/components/date-time/duration-wheel/index.html) | `node scripts/motion.mjs extract duration-wheel` | [反向拖动、跨小时加减和输入精确分钟，核对取消后的原值](../../skills/dev/dev-ui-motion/assets/components/date-time/duration-wheel/guide.md) |
| [Agent 工具加载圈](../../skills/dev/dev-ui-motion/assets/components/progress/agent-activity-ring/index.html) | `node scripts/motion.mjs extract agent-activity-ring` | [从终端切换到 Python 时只换中心图标，外圈保持旋转](../../skills/dev/dev-ui-motion/assets/components/progress/agent-activity-ring/guide.md) |
| [多 Agent 进度胶囊](../../skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/index.html) | `node scripts/motion.mjs extract agent-progress-pill` | [展开分支消息，收起后等进度更新，再打开核对选中行和总数](../../skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/guide.md) |
| [双月日期范围选择器](../../skills/dev/dev-ui-motion/assets/components/date-time/date-range-picker/index.html) | `node scripts/motion.mjs extract date-range-picker` | [反向跨月选取，观察端点回弹、区间预览和窄屏单月切换](../../skills/dev/dev-ui-motion/assets/components/date-time/date-range-picker/guide.md) |
| [点阵上传](../../skills/dev/dev-ui-motion/assets/components/progress/matrix-upload/index.html) | `node scripts/motion.mjs extract matrix-upload dot-progress` | [传输进度达到 100% 后等待成功确认](../../skills/dev/dev-ui-motion/assets/components/progress/matrix-upload/guide.md) |
| [门户滚动加载球](../../skills/dev/dev-ui-motion/assets/components/progress/rolling-logo-loader/index.html) | `node scripts/motion.mjs extract rolling-logo-loader rolling-logo` | [等待时同步滚动标志与外圈，整层提取 portal-loader](../../skills/dev/dev-ui-motion/assets/components/progress/rolling-logo-loader/guide.md) |
| [404 换位](../../skills/dev/dev-ui-motion/assets/components/feedback/shape-hop-404/index.html) | `node scripts/motion.mjs extract shape-hop-404 shape-hop` | [悬停、锁定与展开](../../skills/dev/dev-ui-motion/assets/components/feedback/shape-hop-404/guide.md) |
| [像素饮水](../../skills/dev/dev-ui-motion/assets/components/visualization/pixel-water-tracker/index.html) | `node scripts/motion.mjs extract pixel-water-tracker fish-jump` | [加杯、达标和中途撤销](../../skills/dev/dev-ui-motion/assets/components/visualization/pixel-water-tracker/guide.md) |
| [流体标签栏](../../skills/dev/dev-ui-motion/assets/components/navigation/fluid-tab-bar/index.html) | `node scripts/motion.mjs extract fluid-tab-bar liquid-pill` | [跨过中间项时只选中目标页](../../skills/dev/dev-ui-motion/assets/components/navigation/fluid-tab-bar/guide.md) |
| [点阵天气](../../skills/dev/dev-ui-motion/assets/components/visualization/dither-weather/index.html) | `node scripts/motion.mjs extract dither-weather weather-scene` | [切换时段、摄氏和华氏读数](../../skills/dev/dev-ui-motion/assets/components/visualization/dither-weather/guide.md) |
| [像素粒子主题开关](../../skills/dev/dev-ui-motion/assets/components/switches/pixel-particle-switch/index.html) | `node scripts/motion.mjs extract pixel-particle-switch particle-glyph` | [拖动时粒子与背光同步，取消后回到原主题](../../skills/dev/dev-ui-motion/assets/components/switches/pixel-particle-switch/guide.md) |
| [液滴跃迁玻璃导航栏](../../skills/dev/dev-ui-motion/assets/components/navigation/droplet-ripple-dock/index.html) | `node scripts/motion.mjs extract droplet-ripple-dock droplet-arc` | [半途改向，检查当前页和落点一致](../../skills/dev/dev-ui-motion/assets/components/navigation/droplet-ripple-dock/guide.md) |
| [点阵矩阵柱状图](../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/index.html) | `node scripts/motion.mjs extract dot-matrix-chart dot-matrix-chart` | [波浪生长、指标切换、列擦洗与明暗主题同步](../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/guide.md) |
| [斜纹阈值柱状图](../../skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/index.html) | `node scripts/motion.mjs extract hatched-threshold-chart hatched-threshold-chart` | [拖动橙色阈值线实时淡入翻转斜纹与达标渐变](../../skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/guide.md) |
| [六瓣状态分布](../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/index.html) | `node scripts/motion.mjs extract petal-funnel petal-funnel` | [柔和圆角花瓣外扩与状态占比读数](../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/guide.md) |
| [砖纹归因堆叠柱图](../../skills/dev/dev-ui-motion/assets/components/visualization/brick-attribution-bars/index.html) | `node scripts/motion.mjs extract brick-attribution-bars brick-attribution-bars` | [图示筛选菜单、跨行淡退与影响列表联动](../../skills/dev/dev-ui-motion/assets/components/visualization/brick-attribution-bars/guide.md) |
| [3D 气泡象限矩阵](../../skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-chart/index.html) | `node scripts/motion.mjs extract bubble-quadrant-chart bubble-quadrant-chart` | [虚线光环跟随与浮层数值平滑插值](../../skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-chart/guide.md) |
| [行内擦洗折线联动表](../../skills/dev/dev-ui-motion/assets/components/visualization/scrub-sparkline-table/index.html) | `node scripts/motion.mjs extract scrub-sparkline-table scrub-sparkline-table` | [行内折线擦洗实时改写排名、关键词与分段条](../../skills/dev/dev-ui-motion/assets/components/visualization/scrub-sparkline-table/guide.md) |
| [双向镜像现金流柱图](../../skills/dev/dev-ui-motion/assets/components/visualization/mirror-cashflow-chart/index.html) | `node scripts/motion.mjs extract mirror-cashflow-chart mirror-cashflow-chart` | [零轴上下流入流出镜像生长与净额读数](../../skills/dev/dev-ui-motion/assets/components/visualization/mirror-cashflow-chart/guide.md) |
| [三端容器响应报表台](../../skills/dev/dev-ui-motion/assets/components/cards/responsive-report-shell/index.html) | `node scripts/motion.mjs extract responsive-report-shell adaptive-report-table` | [单容器拖拽于多列表、精简表与移动卡片间连续重排](../../skills/dev/dev-ui-motion/assets/components/cards/responsive-report-shell/guide.md) |

用 `node scripts/motion.mjs search "像素粒子 拖动"` 或 `node scripts/motion.mjs search "液滴 玻璃导航"` 查找整件。提取整套时把表中最后一个参数分别换成 `pixel-theme-switch` 或 `droplet-dock`。仪表盘与图表动效设计方法见[仪表盘微动效指南](../../skills/dev/dev-ui-motion/references/dashboard-motion.md)，按[复刻技法](../../skills/dev/dev-ui-motion/references/motion-techniques.md)对照中间帧，按[宿主选型与集成](../../skills/dev/dev-ui-motion/references/integration.md)接入实际状态。

在本仓收录新素材或升级已有组件时用 [skills-hub-ui-motion](../../.agents/skills/skills-hub-ui-motion/SKILL.md)。用安装器按名称更新所选项目，安装时不需要生成索引。见[验证指南](../maintenance/validation.md)。

## 设计与审查

如果弹窗只问“确定吗”，先查动作会影响谁、能否撤回。按[界面文案](../../skills/dev/dev-ui-design/references/ux-writing.md)改写标题、影响说明、执行键和恢复提示，用[术语表示例](../../skills/dev/dev-ui-design/assets/ux-writing.example.json)核对中英文词条。试译文扩张 35% 后的窄屏。对 AI 助手再按[工具调用与审批](../../skills/dev/dev-ui-design/references/product-ui.md#工具调用与审批)走一次拒绝、批准后失败与重试。

参考短片里有多个控件时，按[录屏取证与反馈取舍](../../skills/dev/dev-ui-design/references/recording-review.md)追踪目标格各自的变化。只看到提交后打勾，不能据此判断请求耗时。结合实际业务补充慢请求、失败和取消后的显示，并在原入口复验。

单独安装 `dev-ui-design` 后，从真实页面和任务开始。项目的主题文件或 CSS 决定实际值，设计文档说明角色、使用位置和例外。独立使用时无需设计工具账号。[安装说明](../usage/installation.md)

| 可以怎样请求 | 应得到什么 |
| --- | --- |
| “整理这个项目的字体、间距和按钮规范。” | 从真实组件追到 theme/CSS 的映射，标明已观察、推断和拟新增。保留现有品牌和密度。 |
| “检查列表为什么错位，先给我问题报告。” | 给出行、槽位、视口、数据、复现动作与影响，产品实现保持原样。 |
| “随机码和生成按钮为什么占了两行？把这块收紧。” | 按操作范围成组。框在前、按钮紧随，实测窄栏和文字放大后的换行。整表保存仍放组尾。 |
| “这个页面有 AI 味，先告诉我哪些细节有问题。” | 把感觉转成具体症状、阅读或操作影响、适用规则与最小改法。只审计时不修改产品。 |
| “把工单看板收紧，别动查询和编号。” | 按[比较关系](../../skills/dev/dev-ui-design/references/dashboard.md#先定比较关系)安排计数、状态和操作。[逐项对照](../../skills/dev/dev-ui-design/references/visual-refinement.md#改版前后按对象核对)原记录，窄屏仍能从导航走到最后一列。 |
| “仪表盘说本月达标了，为什么小图里有两天空白？” | 按[图表复验](../../skills/dev/dev-ui-design/references/dashboard.md#用同一份数据复验)核对两处的来源、周期和分母。区分零值与缺报，保留超额，没有序列就不推测走势。 |
| “去掉重复说明，统一图标，保留品牌紫。” | 说明哪些内容可以删，保留表单标签、业务状态和后果说明。按用途映射图标，核对替换范围和焦点。 |
| “刷新时按钮跳了一下，失败后列表也没了。” | 记录刷新前、等待中和返回后的按钮位置、命中与焦点，区分请求失败、暂无记录和筛选无匹配。 |
| “保持布局和功能，参考这张图把 UI 磨细。” | 区分图中可观察、推断与看不清的信息，保留指定品牌和结构，修改后以同内容、同状态的画面与实际操作复验。 |
| “给这个空项目设计一个极简中文任务页。” | 选定本次需要的布局、字体、色彩、组件及状态。用真实中英文、长内容与目标窗口检查。 |
| “直接修好这个菜单，鼠标、键盘和触摸都走一遍。” | 修改指定范围，复验菜单轨迹、切换、Escape、焦点恢复和触摸入口，标明实际环境。 |
| “把这份规格做成完整可交互原型让我确认。” | 选择 `dev-prototype`，使用已有规范与实际组件，保存本次确认的内容版本和范围。 |

用户要求与有效项目规则优先。没有项目基线的新产品控件使用包内极简预设，作为新的设计决定记录。明确只重设计某一页时，先核对共享组件调用方，再限定覆盖位置。新的体验需要完整确认时沿用项目的[原型流程](prototype.md)。

细节精修沿用一个问题清单，从症状找到完整方法。比如提交和取消同样醒目时，先核实动作优先级与已有按钮变体；图标和多行文字错位时，先核对首行、槽位和热区。结果说明具体样式位置、前后变化与剩余问题，不用“更高级”代替证据。[精修方法](../../skills/dev/dev-ui-design/references/visual-refinement.md)

单技能包包含十组可离线打开的[原创微案例](../../skills/dev/dev-ui-design/assets/visual-refinement/index.html)，覆盖容器、中文排版、数字、留白、图标、操作、圆角、表面、复核队列和字段布局。按问题查看相应案例。

审计动效时按旅程记录状态如何改变。静态截图说明终态，真实播放与连续输入检查中断和反转，性能用同环境、同负载的测量说明。若没有运行环境，报告中保留具体未验项。独立审查、合并和上线按原任务的授权终点交接。[技能入口](../../skills/dev/dev-ui-design/SKILL.md)

## 去掉产品界面的 AI 味

同一份记录可以有不同的首屏。选观测时刻要把时间、可拖动的刻度与环境变化放在一起。比对上周记录则让名称、日期和同单位数值共享列。按[构图方法](../../skills/dev/dev-ui-design/references/workspace-review.md#按内容定构图)核对真实数据，遮住站名再看任务是否清楚。已有品牌、图标和确认过的布局继续沿用，只有明确要求时才迁移依赖。

按图精修时，先[核对裁切与缩放](../../skills/dev/dev-ui-design/references/layout-review.md#像素校准)。画布模糊时再查[位图和显示尺寸](../../skills/dev/dev-ui-motion/references/motion-techniques.md#画布与像素画)。同一时刻有多处变化，先定[主要反馈](../../skills/dev/dev-ui-design/references/motion.md#同屏动效的取舍)，再决定需要哪一段动效。两包可分别安装。只装设计包也能用浏览器完成诊断。只装动效包可按本地指南核对宿主。

从[技能入口](../../skills/dev/dev-ui-design/SKILL.md)选择提取、审计、精修或新设计。产品界面按任务删冗余、排操作、统一视觉、复验状态。只审计时交付发现和改法。

给出一条具体任务，例如“在团队会话里找到今天会议的附件，保留现有深色主题和所有原操作”。先按[整屏判断](../../skills/dev/dev-ui-design/references/workspace-review.md)确认会议、附件和下一条消息的归属。把当前频道、未读状态和发送动作区分开。参考改版视频时，按[取证方法](../../skills/dev/dev-ui-design/references/recording-review.md#看改版对照和讲解视频)分别看原版、标尺和终版。实测热区和对比度，不能照搬画面尺寸。

打开[校样批注](../../skills/dev/dev-ui-design/assets/visual-refinement/workspace.html)，安装后位于 `.agents/skills/dev-ui-design/assets/visual-refinement/workspace.html`。从初稿逐步切到调整布局、收敛强调、说清动作。比较作者与页码、当前文件和待处理数。在目录中解决一条批注后撤销，勾选“下次发送失败”，用中文输入批注，重试并切换文件。检查草稿和结果属于哪个对象。[组合输入复验](../../skills/dev/dev-ui-design/references/interaction-review.md#中文输入与提交)要区分系统输入法和合成事件。

原型沿用同一组记录和状态，实施时核对真实字段，审查时指出受影响的决定，验证时回读实际结果。设计比例和示例用色不作为项目统一验收门槛。

先找用户要处理的对象和下一步。按[文案与装饰取舍](../../skills/dev/dev-ui-design/references/visual-refinement.md#删减产品文案与装饰)删重复引导、小标题、分区标签、中圆点串和按钮尾箭头。保留真实分组、人名、方向语义和错误恢复。无基线的产品默认采用[一套无衬线字体、三档字号和常规字重](../../skills/dev/dev-ui-design/references/minimal-style.md)，用间距与对齐区分层级。已有项目先核对品牌和授权范围。[按用途命名变量](../../skills/dev/dev-ui-design/references/design-tokens.md)和[替换 Lucide](../../skills/dev/dev-ui-design/references/design-system.md#按用途替换图标)都有迁移示例。

安装后打开 `.agents/skills/dev-ui-design/assets/visual-refinement/index.html`，跳到[案例 9](../../skills/dev/dev-ui-design/assets/visual-refinement/index.html#c9)。勾选“只看待复核”，用键盘刷新。失败后确认旧记录仍在，再把下次结果改为“全部已复核”并重试。取消筛选应能找回两份文件。切换到“暂无文件”再刷新，比较两种空结果的提示。此处使用本地模拟数据，实际项目按[可达状态](../../skills/dev/dev-ui-design/references/product-ui.md#状态与可达性)和[布局稳定性](../../skills/dev/dev-ui-design/references/layout-review.md#查找布局跳动的来源)复验。

## 字段与直接操作同行

[按操作关系组织布局](../../skills/dev/dev-ui-design/references/layout-review.md#操作关联与布局紧凑性)。按钮只作用于眼前字段时，优先放在字段旁。以[案例 10](../../skills/dev/dev-ui-design/assets/visual-refinement/index.html#c10)为例，结果框在前，生成按钮紧随。用 Tab 到达按钮，连续生成两次。把样例容器设为最多 320px，文字从 100% 放大到 200%，观察同行变成换行，再恢复。两种布局都应能读完整个码，键盘焦点保持可见。

按[缺位与占位](../../skills/dev/dev-ui-design/references/layout-review.md#缺位与占位)检查初始状态。随机码未生成时保留结果框和标签。可选说明缺席时收起多余间隔。表格里某行没有操作时可保留对齐列，空位不接收点击或键盘焦点。
