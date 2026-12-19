# 提取设计规范、审计和优化 UI

## 复用具体组件

在安装了 [dev-ui-motion](../../skills/dev/dev-ui-motion/SKILL.md) 的项目，先查[分类](../../skills/dev/dev-ui-motion/references/catalog.md)和[局部效果](../../skills/dev/dev-ui-motion/references/effects.md)。用浏览器打开 `.agents/skills/dev-ui-motion/assets/gallery/index.html`，可筛选、交互、重播及查看提取命令。独立目录可直接复制。整页设计仍按项目规范判断，已安装库保持只读。

要做灯光控制，先试玩[光感场景调灯面板](../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/index.html)。在 `dev-ui-motion` 目录运行 `node scripts/motion.mjs search "色温"`，用 `node scripts/motion.mjs extract scene-lighting-panel kelvin-arc` 单独取出弧形色温条。五路联动和单路推子的接法见[调灯面板指南](../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/guide.md)。

用[日常微交互 36 例](../../skills/dev/dev-ui-motion/assets/components/feedback/everyday-actions/index.html)比较反馈。画廊搜索“图钉”会定位到第 34 格。在技能根目录运行 `node scripts/motion.mjs search "点赞"` 比较爱心计数和拇指加一，用 `node scripts/motion.mjs extract everyday-actions submit-ring` 提取第 11 格的提交按钮。[接入说明](../../skills/dev/dev-ui-motion/assets/components/feedback/everyday-actions/guide.md)包括真实请求、失败重试和取消。试玩使用本地模拟。

在本仓收录新素材或升级已有组件时用 [skills-hub-ui-motion](../../.agents/skills/skills-hub-ui-motion/SKILL.md)。用安装器按名称更新所选项目，安装时不需要生成索引。见[验证指南](../maintenance/validation.md)。

## 设计与审查

参考短片里有多个控件时，按[录屏取证与反馈取舍](../../skills/dev/dev-ui-design/references/recording-review.md)追踪目标格各自的变化。只看到提交后打勾，不能据此判断请求耗时。结合实际业务补充慢请求、失败和取消后的显示，并在原入口复验。

单独安装 `dev-ui-design` 后，从真实页面和任务开始。项目的主题文件或 CSS 决定实际值，设计文档说明角色、使用位置和例外。独立使用时无需设计工具账号。[安装说明](../usage/installation.md)

| 可以怎样请求 | 应得到什么 |
| --- | --- |
| “整理这个项目的字体、间距和按钮规范。” | 从真实组件追到 theme/CSS 的映射，标明已观察、推断和拟新增。保留现有品牌和密度。 |
| “检查列表为什么错位，先给我问题报告。” | 给出行、槽位、视口、数据、复现动作与影响，产品实现保持原样。 |
| “这个页面有 AI 味，先告诉我哪些细节有问题。” | 把感觉转成具体症状、阅读或操作影响、适用规则与最小改法。只审计时不修改产品。 |
| “保持布局和功能，参考这张图把 UI 磨细。” | 区分图中可观察、推断与看不清的信息，保留指定品牌和结构，修改后以同内容、同状态的画面与实际操作复验。 |
| “给这个空项目设计一个极简中文任务页。” | 选定本次需要的布局、字体、色彩、组件及状态。用真实中英文、长内容与目标窗口检查。 |
| “直接修好这个菜单，鼠标、键盘和触摸都走一遍。” | 修改指定范围，复验菜单轨迹、切换、Escape、焦点恢复和触摸入口，标明实际环境。 |
| “把这份规格做成完整可交互原型让我确认。” | 选择 `dev-prototype`，使用已有规范与实际组件，保存本次确认的内容版本和范围。 |

用户要求与有效项目规则优先。没有项目基线时使用包内极简预设，作为新的设计决定记录。明确只重设计某一页时，先核对共享组件调用方，再限定覆盖位置。新的体验需要完整确认时沿用项目的[原型流程](prototype.md)。

细节精修沿用一个问题清单，从症状找到完整方法。比如提交和取消同样醒目时，先核实动作优先级与已有按钮变体；图标和多行文字错位时，先核对首行、槽位和热区。结果说明具体样式位置、前后变化与剩余问题，不用“更高级”代替证据。[精修方法](../../skills/dev/dev-ui-design/references/visual-refinement.md)

单技能包包含可离线打开的[原创微案例](../../skills/dev/dev-ui-design/assets/visual-refinement/index.html)，覆盖容器、中文排版、数字、留白、图标、操作、圆角与表面。按问题阅读相应案例，不把示例作为默认业务页面或已确认原型。实际字体回退和无法运行的环境如实记录。

审计动效时按旅程记录状态如何改变。静态截图说明终态，真实播放与连续输入检查中断和反转，性能用同环境、同负载的测量说明。若没有运行环境，报告中保留具体未验项。独立审查、合并和上线按原任务的授权终点交接。[技能入口](../../skills/dev/dev-ui-design/SKILL.md)
