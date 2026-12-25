# GitHub 选材与版本

2026-12-25。通过 GitHub 仓库检索和公开网页按 `taste-skill`、`impeccable design`、`no-ai-design-slop`、`ui animations`、`motion primitives`、`dither` 查候选。回到作者仓库，取默认分支当次返回的提交，再用该提交读取下表文件。点击仓库名即到固定提交的具体正文。README 只支持作者说明层面的判断。版本以后续显式同步时重新核实的结果为准。

| 编号与文件 | 查到的方法 | 本次试验或建议 | 边界与取舍 |
| --- | --- | --- | --- |
| G1 [anthropics/skills](https://github.com/anthropics/skills/blob/719bc4d770751e89b8937629f83a2f87bcdef070/skills/frontend-design/SKILL.md) `skills/frontend-design/SKILL.md` | 以题材限制视觉方向。先决定用户能辨认的主体，再回看简报和成品。 | 白礁灯塔有站点、潮位与时段关系。去掉品牌名后仍能看见这个关系。 | 已有项目先沿用品牌。无需给每个表单增加大画面或先请用户选风格。 |
| G2 [pbakaus/impeccable](https://github.com/pbakaus/impeccable/blob/dfc1d237aa85aace4f0a0b5d3dfd14a41626803a/README.md) `README.md` | 把可用性与视觉批评、技术审计、细部修整分开。 | 审计先写最影响任务的一条，再附可复现尺寸或交互。 | 没有安装检测器，命令数、得分或检查项全通过都不能说明作品好看。 |
| G3 [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill/blob/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb/README.md) `README.md` | 用视觉参照约束构图，在不同宽度查看首屏和后续区段，检查图上文字与裁切。 | 同一时刻检查山脊、月亮与文字是否碰撞，再检查读数与下一个任务。 | 沿用项目浏览器与证据。没有执行外部脚本或导入图片集。 |
| G4 [MengTo/Skills](https://github.com/MengTo/Skills/blob/e822e1e038c94172ed35ecf986c81249795bb7a8/agent-skills/ui/no-ai-design-slop/SKILL.md) `agent-skills/ui/no-ai-design-slop/SKILL.md` | 从产品语境判断设计选择。检查元素关系、具体内容与动作理由。 | 辨别真实操作分组与等权包装。保留合理的选择卡、品牌色和必要层级。 | 形状、字体、颜色均不能单独证明设计质量。 |
| G5 [vercel-labs/web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md) `command.md` | 按焦点、表单、动效、内容、排版和图像核对源码。 | 报告落到具体调用处。时间换位看字宽和最后的命中对象。 | 代码检索提供线索。需要运行证据才能判定拖动或失败后能否恢复。 |
| G6 [emilkowalski/skills](https://github.com/emilkowalski/skills/blob/82d613b20ae1ef6e8c1951232d8f8edabf784f95/skills/emil-design-eng/SKILL.md) `skills/emil-design-eng/SKILL.md` | 选择动画前判断必要性、频率、目的、速度与缓动。 | 键盘跨时段可换字，指针持续拖动直接更新。新输入从当前进度接手。 | 不照搬作者回复格式、推荐数值、个人措辞或特定技术栈。 |
| G7 [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/b3e87f8afed9e67261a0b35991abff1385977e13/README.md) `README.md` | 按产品用途检索风格方向和紧凑控件策略。 | 先问内容要阅读还是比较，再决定图文和密度。 | 行业映射是发散参考，不能自动覆盖项目基线。未运行其工具。 |
| G8 [google-labs-code/design.md](https://github.com/google-labs-code/design.md/blob/326ec860e51fce0241ce4d750df0fe880a374759/README.md) `README.md` | 将可读取的值与角色、使用理由配对。 | 设计记录从角色追到选择器、真实使用处和例外。 | 沿用已有 token 源和记录，避免同一值并存两处。 |
| G9 [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/README.md) `README.md` | 以可组合组件承载具体动效。 | 现有库已含移植项，优先使用本地版本。对照图与导航按行为重新接入。 | 与[本仓既有归属](../../../../../../../../THIRD_PARTY_NOTICES.md#ui-设计交互与动效)核对提交一致，不重复引入 TSX。 |
| G10 [barvian/number-flow](https://github.com/barvian/number-flow/blob/c5906cf35c86583e756a6b91e043291c10b416e0/README.md) `README.md` | 把数字变化当作可复用部件。 | 保留真实业务值和单位，单列变化时只动变化位。 | 本例使用本仓滚字。复杂地区格式交还宿主。 |
| G11 [emilkowalski/sonner](https://github.com/emilkowalski/sonner/blob/0d32cb4cdab9bba16d373bd2b73450c1ae4a321b/README.md) `README.md` | 集中放置通知并由事件触发。 | 对照提示的放置和触发时机，保存后以新行和计数为证。 | 未采用 React 运行时。可撤销操作需留有真实对象。 |
| G12 [shadcn-ui/ui](https://github.com/shadcn-ui/ui/blob/3f0c4acdb926c227e3d39f500802815f8de261c3/README.md) `README.md` | 组件源可以按产品定制。 | 先查宿主已有按钮与对话框，再移植内部反馈。 | 不把示例默认主题、卡片外框或依赖引进所有项目。 |
| G13 [caleblemos/dither-flow](https://github.com/caleblemos/dither-flow/blob/b154ad8ea96aca31e08d54f0e8b24c7ed948895a/README.md) `README.md` | 用有序阈值把连续变化转成离散图案。 | 比较屏幕颗粒和图案节奏。海面固定采样，天空使用现有天气示例的 4×4 排列。 | 该项目用 WebGL2 和 8×8 阈值。未复制其着色器，当前原型不需要持续流场。 |

## 怎样判断是否值得采用

1. 先看当前项目是否已有同一任务。[第三方记录](../../../../../../../../THIRD_PARTY_NOTICES.md#ui-设计交互与动效)已包含多份早期调研、布局和中文文案方法。再次看到同名项目不说明本地存在差距。G3 是本次直接查到的版本，不能当作本仓经 Elaya 内嵌的物料版本。
2. 反向查有分歧的地方。G1 的主题表达、G4 的情境判断、G5 的技术审查可以同时使用。G7 适合寻找候选，已有品牌与用户指定的极简任务优先遵守仓库现行决定。G9 至 G13 仅在任务需要该能力时进入选型。
3. 只有目录信息或不可读的条目不进入固定版本表。例如网页可检索到旧的 `ibelick/ui-skills/skills/baseline-ui`，本轮按所解析提交读取旧路径返回 404，保留[现有站点](https://www.ui-skills.com/)作为线索。没有据此写成已核对的技能内容。

本表为研究摘记。未安装依赖、运行上游脚本或更新 `materials/`，未将第三方源码和资源写进本 Change。若后续选定上游进行整合，按[开发约束](../../../../../../../../docs/maintenance/development-constraints.md)固定范围、逐项核对译文和适配、维护许可与采用清单。
