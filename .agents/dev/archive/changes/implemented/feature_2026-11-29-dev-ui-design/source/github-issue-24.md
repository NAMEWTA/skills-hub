# refactor(dev-ui-design): 独立设计规范与 UI 优化，统一布局、交互与动效并落实真实体验验收

来源 [NAMEWTA/skills-hub#24](https://github.com/NAMEWTA/skills-hub/issues/24)，作者 NAMEWTA，创建 2026-11-29T03:03:25Z，更新 2026-11-29T03:03:25Z。于 2026-11-29（Asia/Taipei）取得完整正文，评论 0 条。方案及来源链接均在正文中。

---
<!-- source-id: skills-hub-ui-design-system-motion-2026-11-29 -->

## 0. 目标、基线与当前交付

重构现有 `dev-ui-design`，让它能够独立提取目标项目的设计规范、诊断界面问题、指导原型或真实页面设计，并在获得修复授权后完成指定范围的 UI 优化。技能以项目实际的 token、CSS、组件和交互为依据，落实用户的极简视觉要求与以下原则：

> 复杂留给系统，不留给用户。界面帮助用户完成任务；动效解释状态变化。

本 Issue 是完整的调研结论与待实施方案。当前请求的交付是发布本 Issue；以下开发、体验验证、独立 GPT 审查、合并与上线均为后续实施要求，不表示本次已经完成这些动作。

- 核查日期：2026-11-29，Asia/Taipei。
- 仓库：[NAMEWTA/skills-hub](https://github.com/NAMEWTA/skills-hub)。
- 实际技能名：`skills/dev/dev-ui-design/`。沿用此名称，不再建立竞争性的 `dev-design-UI` 或 `dev-design-ui`。
- 调研基线：`main@45af0aa89ff4e1923fefc2909ee58ff42c43ca1b`，`package.json` 版本 `0.1.40`。实施前重新核对远端变化。
- 关联：[原型技能 Issue #5](https://github.com/NAMEWTA/skills-hub/issues/5)、[材料与运行方法更新 Issue #22](https://github.com/NAMEWTA/skills-hub/issues/22)。本 Issue 调整原型与设计技能的调用关系，不重开历史事项。
- 本方案面向技能使用时选定的业务项目。它不要求把 skills-hub 的安装 CLI 改造成苹果风格网站。
- 认领状态：**可认领实施**。正文为本次权威方案；进入实施后按现行规则关联同一 Change，将本 Issue 及必要讨论保存到 `source/`，正式规格和计划保持一个维护位置。

## 1. 当前情况：保留正确能力，逐处修正规则冲突

用户报告的问题包括模板化外观、布局偏移、间距不一致、组件交互不够成熟。本次核实的是技能文本和来源中的具体约束，尚未取得用户失败页面的可复现样本，也未做新旧技能生成效果的 A/B 实测。不能把条文冲突直接写成已证实的页面故障根因。

当前技能已经要求复用项目、使用语义 token、检查真实渲染和保持键盘可达。这些能力应保留。主要差距如下：

| 现有位置 | 核实到的事实 | 本次处理 |
| --- | --- | --- |
| [设计入口][R1]、[产品 UI 方法][R2] | 已有项目取证、状态、局部改造和浏览器验收；同时要求新布局进入正式实施前交给原型技能 | 保留方法；让规范提炼、审计和已明确范围的小修可以独立完成 |
| [原型入口][R5]、[完整确认方法][R6] | 明确写有“需要补设计时调用 dev-ui-design” | 删除自动调用约定；原型读取已有设计产物，不自动触发设计技能 |
| [设计系统方法][R3]、[变量表][R4] | 默认间距含 2px；新产品标题默认 400 字重、20–60px；默认圆角含 0/2/4/6px | 用户极简预设采用 4px 间距、18px 加粗标题、14/16px 正文与 8–40px 分层圆角；已有项目保留实际规则，按授权覆盖 |
| [设计系统方法][R3]、[落地页方法][R7] | 存在渐变标题例外；落地页有“必需”的标语逐词显现区块、固定副标题和营销区块序列 | 在运行方法中逐项解除冲突；用户极简预设禁止渐变及装饰性标语，不保留下层相反指令 |
| [设计系统方法][R3] | 推荐不对称或便当盒布局；默认限定图标库；新系统要求多色板、多色阶、双主题等全套基础表 | 容器按信息与任务选择；复用项目库；仅建立实际需要的语义 token 和状态，不默认铺满完整系统 |
| [设计系统方法][R3]、[落地页方法][R7] | 默认布局位移 500ms、颜色/透明度 300ms；营销分支有悬浮模糊导航、滚动显现等具体偏好 | 改为按状态变化和用途选择 motion token，保留明确项目风格，不把统一长时长和入场动画作为质量要求 |
| [设计系统方法][R3] | 将“粗体 18 及以上”归入 3:1 大字；变量表说明 Web 使用 CSS px | 修正为 WCAG 实际阈值。18px 的 600/700 标题按至少 4.5:1 检查 |
| 当前交互章节 | 有一般焦点与状态要求，缺完整的意图显露、双延时和安全三角区合同 | 补充鼠标、键盘、触摸、连续操作和失败恢复的具体方法 |
| [已有 DeepSeek 材料][R10] | 已有完整的对齐、分组与间距方法；对应 alignment/spacing 行尚未建立运行采用映射 | 优先消化现有材料，在完整核对后纳入运行方法并更新对应映射，不重复发明另一套 |

嵌套圆角公式可用于弹窗中的控件，本身不等于要求嵌套卡片。大量色板的默认要求也不证明最终页面一定花哨。整改针对实际约束及其适用范围。

## 2. 用户体验原则必须能落实到行为

| 用户原则 | 技能应检查和推动的行为 | 可观察验收 |
| --- | --- | --- |
| 系统能判断的，不留给用户 | 从项目已有组件、token、当前对象、权限和已确认决定推导默认值；只询问影响目标且无法可靠推断的缺口 | 已知的字体、框架、主题和普通间距不反复询问；缺一个业务决定也继续完成不依赖它的工作 |
| 此刻没用的，就不出现 | 次要操作按意图出现，设置渐进披露；主要动作、真实状态、错误和恢复入口保持可达 | 无无关面板、占位选项或装饰说明；键盘和触摸用户能够发现并完成同一操作 |
| 能替人做的，就直接做 | 在真实授权范围内完成可逆操作和已确定步骤，不把技术决策转成用户表单 | 已授权优化直接修改并复验，不逐项要求“是否继续”；审计请求仍只审计 |
| 同一件事，处处一样 | 同类动作共用名称、组件、token、焦点、反馈与动效规则 | 列表、详情、弹窗中的同类保存、删除、展开行为一致；例外有业务理由 |
| 按下去有回应，再按能收回 | 点击即给适当状态；展开可收起；可取消、撤回或恢复的动作提供真实能力 | 切换类操作服从最后有效意图，累计操作保持业务次数与顺序；撤回恢复真实结果，不只是关闭提示 |
| 不打断人手上的事 | 常规反馈靠近对象；保持输入、选择、焦点和合理滚动位置 | 保存、同步、异步完成不抢焦点、不弹“知道了”、不清空草稿；错误仍清晰可见 |
| 常用的好做，会丢东西的难误碰 | 高频操作靠近对象并支持键盘；危险操作与高频操作分开，按实际风险使用撤回或确认 | 不为每次普通操作弹确认；不可恢复动作明确对象和后果，不能误触直接执行 |
| 界面自己说明自己 | 信息层级、分组、控件语义与状态反馈共同表达用途 | 删除重复解释、营销套话和无意义标签；保留必要字段标签、错误原因及恢复操作 |

“系统承担复杂度”不等于隐藏错误或猜测关键业务目标。用户已有授权必须复用，外部副作用也必须遵守真实授权。“撤回”应与业务能力一致，不能给不可撤销的远端操作提供假的 Undo。

## 3. 调研结论与复用选择

以下来源均在 2026-11-29 核实。GitHub 来源使用固定提交，网页方法记录访问日期。采用的是具体方法及适用边界，品牌自身的字体、配色和营销结构不自动变成本项目通用规则。

| 来源 | 采用内容 | 必须做的适配 |
| --- | --- | --- |
| [OpenAI 前端提示方法][S1]、[项目设计系统与浏览器迭代][S2] | 沿用真实组件、token 与图标；稳定栅格和动态尺寸；同场景浏览器比对 | 不强制某个框架、图标库或固定 Hero；不假设所有宿主都有同名浏览器技能 |
| [OpenAI 当前前端文案建议][S3]、[frontend-app-builder][S4] | 删除装饰编号、重复标签和解释性填充；建立预期、实际画面、差异与修复对应 | 保留必要标签、说明和状态；不默认每次 ImageGen、多轮概念图或整页重建 |
| [Anthropic frontend-design][S5] | 先按真实任务制定设计方向，对照需求复核，再构建和截图检查；装饰必须有信息用途 | 明确用户风格优先；不为“独特”强行换字体、加入纹理或改变项目品牌 |
| [Anthropic 应用开发研究][S6] | 将生成与评价分开，让审查基于实际操作和证据 | 不硬编码多代理数量、固定迭代轮数或长时间审美评分 |
| [Google DESIGN.md][S7]、[Stitch extract-design-md][S8] | 从 theme、CSS、组件提取规则；区分观察、推断与建议；结构化表达 token 和用途 | DESIGN.md 仍为 alpha 格式；作为可选互通方式，不能与现有 CSS/theme 形成双重权威源；静态提取不等于视觉验收 |
| [Stitch taste-design][S9] | 反虚构数据、明确组件状态、检查模板化 | 不照搬强制不对称、禁某字体、全量微动或列表瀑布入场等强口味规则 |
| [Microsoft Fluent 2 tokens][S10]、[layout][S11] | 原始值与语义用途分层；用空间表达分组和层级；一致的布局尺度 | Fluent 有 2/6/10px 光学对齐值；用户“4px 不留例外”是本次预设，不冒称 Fluent 标准 |
| [Google Material Web theming][S12] | 参考、系统、组件 token 的职责及 CSS 映射 | 不要求迁移到 Material 组件；复用目标项目技术栈 |
| [Apple HIG Layout][S13]、[Motion][M1]、[Feedback][M2] | 内容层级、渐进披露、适配窗口；有目的的短动效和非打断反馈 | “苹果官网极简”是用户的视觉方向，不等于 Apple 对所有界面的固定数值规范；不移植 Liquid Glass 等无关外观 |
| [xAI Grok Bot 设计复盘][S14] | 减少用户需理解的概念，按需显示复杂信息 | 这是具体产品复盘，未核实到可作为本项目通用规范的 xAI token/CSS 标准 |
| [VoltAgent awesome-design-md][S15] | 学习设计文档如何组织字体、颜色、布局、组件与禁用模式 | 它是第三方品牌设计分析集合，不是各品牌官方规范，也不是完整执行技能。Apple、Vercel、xAI 样例中的字体、大标题、渐变不可整套搬入 |
| [Impeccable][S16] | 区分保留现有风格与重新设计；提取重复模式；按页面目的审计 | 不引入整套 CLI、浏览器服务、PRODUCT.md 或 sidecar；不重复创建项目已有设计权威源 |
| [Vercel Web Interface Guidelines][S17] | 语义 HTML、focus、长内容、稳定布局、输入和响应式检查 | 当前相关[skill 1.1.0固定来源][S17A]使用随包固定快照，不是每次联网抓main；借鉴可复现维护方式 |
| [Floating UI][S18]、[Radix Menu][S19] | 延时、指针容错、子菜单、焦点与键盘行为 | 先检查项目现有菜单库；接上 safePolygon 不能自动证明兄弟项抑制和慢速路线已正确 |
| [Playwright 视觉比较][S20]、[动画断言选项][M8] | 固定环境和状态的真实截图；交互验证 | 静态截图不能证明动效；默认禁用动画的截图断言必须与正常播放的动效验证分开 |
| [DTCG 2025.10][S21]、[WCAG 2.2][S22] | token 互通和可访问性依据 | DTCG 是稳定 Community Group 报告，非 W3C 标准；不强制新增 token 编译工具链 |

### 对 awesome-design-md 的具体取舍

精读固定快照中的 [Apple][S15A]、[Vercel][S15V] 和 [xAI][S15X]：

- 采用“设计原则、精确值、语义用途、组件状态、Do/Don't”的组织方式。
- Apple 样例的 SF Pro 和营销大标题不覆盖用户的 Geist 与 18px 产品标题。
- Vercel 样例含 mesh 渐变，xAI 样例是 xAI-inspired 分析，均不覆盖禁止渐变的明确要求。
- README 提及的 preview HTML 在本次固定树中未找到，不能列成已经取得的可复制交付物。
- 仓库文档许可不自动涵盖品牌商标、专有字体或站外图片。

## 4. 技能定位、触发与职责

沿用一个 `dev-ui-design`，按自然语言任务选择路径，不新增一批需要用户记忆的设计子技能或自定义 CLI 命令。

| 任务 | 示例意图 | 产出和边界 |
| --- | --- | --- |
| 提取规范 | “把当前项目的字体、token、CSS 和布局规则整理出来” | 规范来源和映射；区分已观察规则、推断与建议 |
| 审计 | “这个页面 AI 味很重”“检查整个项目的 UX 和动效” | 有具体位置与证据的问题、影响和优先级；不隐式改产品 |
| 设计 | “按当前项目规范设计这个页面/原型”“补齐统一设计规范” | 可实施的布局、状态、交互和动效规格；按任务需要提供局部预览 |
| 修复优化 | “按这些原则直接修好，并亲手用一遍” | 在授权范围修改并复验；沿用同一任务、版本和报告 |
| 完整交付 | “修完、独立 GPT 审查、合并并上线” | 由既有开发、审查、PR 和发布能力推进到已授权终点，报告实际结果 |

技能可以由明确的前端设计请求独立触发，不要求用户先启动原型流程。纯后端、普通解释或仅生成完整确认原型不应因宽泛关键词误触发。

### 与 dev-prototype 的明确关系

1. 删除 `dev-prototype` 入口及完整参考里自动调用 `dev-ui-design` 的要求。
2. 原型读取目标项目已经存在、用户提供或先前独立生成的设计规范和真实组件，继续履行自己的原型职责。
3. 用户明确要求在原型任务中同时开展设计规范工作时，才组合两个任务；读取设计产物不等于调用其作者技能。
4. `dev-ui-design` 的提取、审计和局部修复可以独立结束，不自动创建完整 change 原型。
5. 保留已有有效原型的版本、确认范围和约束；本 Issue 不取消整个 dev 域对新体验的确认政策，也不让设计技能擅自覆盖已确认体验。任务确实要求完整原型时，由原任务负责人按现行流程安排。
6. 更新 description、默认提示、路由、完整参考和帮助。仅改入口而保留深层相反指令视为未完成。

### 沿用已有 owner

`dev-ui-design` 维护设计、UX 与动效规则；`dev-build` 负责真实实现；`dev-verify` 负责真实入口验证和取证；`dev-review` 负责独立审查；`dev-pr` 负责 PR、CI 与已授权合并；`dev-deploy` 负责已授权环境发布；`dev-workflow` 协调跨阶段任务。沿用同一设计依据和问题清单，不复制另一套验证、发布、审批或任务系统。

独立使用不意味着强制安装完整 dev 域。小范围任务使用当前可用的项目工具完成；确有缺失能力时说明具体缺口，不为普通设计任务制造兄弟技能前置依赖。

## 5. 先识别项目，再选择规则

规则优先级和适用范围必须明确：

1. 当前用户明确要求及其授权范围。
2. 该范围内仍有效的项目规范、品牌、真实组件与已确认体验。
3. 项目任务和数据特征所需的可用性、可访问性及质量要求。
4. 无项目基线时采用本 Issue 的极简预设，并把补足的选择标成新决定。
5. 外部参考仅帮助补缺，不能静默覆盖前四项。

上述排序用于处理设计来源、视觉风格和授权范围的冲突，不表示可以用视觉预设删除必要信息或操作能力。必要标签、键盘可达、可感知反馈及任务完整性应与所选风格同时满足；遇到冲突先调整呈现方式，并明确记录无法同时满足的部分。

遇到真实冲突，记录冲突和所采纳决定；能根据现有信息解决的直接解决。涉及用户目标或不能可靠推断的重大选择，才询问最少问题。

### 必须提取的项目证据

- 页面目的和实际旅程：工作台、列表、表单、详情、编辑器、内容页或营销页。
- 当前路由、应用壳、导航、容器、分栏、最大/最小尺寸、滚动和弹层。
- CSS variables、theme、Tailwind 配置或等价 token 源及其真实使用位置。
- 公共组件、状态、变体、图标 adapter、字体文件和实际加载字重。
- 已有 DESIGN.md、设计文档、Storybook/预览、截图和已确认原型。
- 项目支持的语言、设备、主题、输入方式和代表性数据规模。
- 现有 transition、animation、Web Animations、motion 库及状态变化入口。

每项区分“观察到”“推断”“拟新增”。不能把偶然的硬编码和现存缺陷自动升级为设计规范。

### 单一设计依据

已有 CSS/theme/token 源继续控制实际值，设计文档说明用途、范围、例外和源码映射。项目已有 DESIGN.md 时优先更新或引用；无文件时按项目文档规范选择落点，不强制写根文件。Google DESIGN.md 或 DTCG 输出仅在互通确有价值时采用，并标明源和生成方向，避免两个可独立修改的值表。

正式业务规范不写进安装后的技能包。小修只在现有记录补足必要决定，不要求先生成完整品牌手册或组件库。

### 按任务输出可用的规范

设计产物应使实施者知道使用什么、在哪里修改、如何验证，按实际任务保留以下相关项：

| 内容 | 最小有效表达 |
| --- | --- |
| 规则来源 | 真实文件/组件位置，观察到的规则，推断或新增决定 |
| Token 与 CSS | 语义角色 → 现有token/变量或theme key → 当前值/主题值 → 实际使用组件；缺口才新增，不生成脱离源码的装饰性色板 |
| 布局 | 容器与栅格、列宽约束、参照轴、角色间距、窄屏重排、长内容与滚动策略 |
| 组件与状态 | 复用组件/变体、正常/聚焦/加载/成功/错误/禁用等实际状态、输入方式与恢复路径 |
| 动效 | 状态变化引用统一motion规则，说明中断、逆向和减少动效替代 |
| 问题与完成条件 | 具体问题、影响、建议或已执行改动、实际验证结果和未验证范围 |

如果用户只要求提取规范，交付可用映射及必要CSS/token草案；如果已授权实现，更新项目真实源并核对使用处。所有名称沿用项目约定，不要求用户先选择新的token格式或维护第二份真值表。

## 6. 用户极简视觉预设

本预设是本次用户明确提供的方向。在没有既有基线的新项目中可作为默认起点；已有项目按用户对本次范围的要求采用或映射，不能因引用本技能就全站换肤。

| 维度 | 规则 | 落地与验收 |
| --- | --- | --- |
| 容器 | 去掉无信息或交互作用的大框套小框、嵌套卡片与多余分割线 | 先说明每个容器的分组、导航或操作用途；优先用结构、对齐和间距表达关系 |
| 文案 | 不加入装饰性标语、副标题、次级标签、重复解释 | 每段文字都服务信息、操作或明确内容要求；保留字段标签、必要格式提示、错误原因、恢复和可访问名称 |
| 色彩 | 约 90% 中性视觉面积，单一强调色用于核心操作或关键数据 | 作为视觉预算，不为凑满 10% 添加色块；用户内容、必要状态与图表另说明，状态不只靠颜色 |
| 质感 | 禁渐变、高饱和/霓虹装饰及复杂阴影卡片 | 无渐变标题例外；浮层必要层级以克制边界或阴影表达，具体值统一 |
| 字体 | 全局 Geist，声明中文回退 | 核实实际字体和 400/500/600/700 字重，检查简繁中文、英文、数字和标点；不能仅凭 font-family 声明判定 |
| 字级 | 产品标题 18px，600 或 700；正文 16px 或 14px，400 或 500 | 每个角色选定一个明确值；行高依据真实中英文显示校准并统一，不把营销 Hero 默认引入工作台 |
| 文本色 | 浅色主题主文字 #181818，次文字 #6A6A6A | 通过语义 token 使用；在实际背景上验对比度；深色主题按语义重新映射，不复制浅色值 |
| 间距 | margin、padding、gap 使用 4px 的整数倍 | 形成有限、命名的角色尺度，复用现有值或显式映射；禁止零散魔法数修补布局 |
| 留白 | 以合适基准增加到约 1.5 倍 | 先定义原始角色和基准，再给最终 token 值；不在全局机械乘倍数 |
| 圆角 | 按控件和容器层级选 8–40px | 预设可用 8/12/16/24/32/40；小按钮和大弹窗各自统一，不给所有对象同一半径 |
| 图标 | Reicon，18px 图标、24×24 透明视觉框，目标线宽 1.5px | 通过统一 Icon 适配；检查可见图形与实际线宽；按钮热区独立定义 |
| 动效 | 快、轻、说明因果、统一且可打断 | 采用第 9 节状态变化方法；不为每个元素强加入场动画 |

### 必须处理的数值与语义冲突

- **1.5 倍与 4px 栅格：**16→24、24→36、32→48可直接成立；4→6、12→18不能直接成立。对需要放大的角色采用 `4 × round(基准 × 1.5 / 4)` 作为候选量化方式，记录最终值并看实际页面；控制密度、表格行高和菜单尺寸分别处理，不把所有 margin 放大。页面留白增加不得破坏信息分组。
- **间距和图形几何：**18px 图标在24px框中居中会有3px几何留边；这是图形几何，不是业务间距 token。1px边框、2px焦点环、1.5px描边也不是 margin/padding/gap，不因4px规则被误删。
- **标题对比度：**WCAG 粗体大字阈值是14pt，约18.67 CSS px；18px标题按4.5:1检查。颜色值需结合实际背景计算，不能用抗锯齿截图取样代替规范计算。[S22]、[S23]
- **Geist 与中文：**字体声明不证明字形由Geist提供。明确项目所需中文fallback，检查不同系统上的字形、基线和换行；按实际版本验证覆盖。
- **图标线宽：**Reicon使用24×24 viewBox。18px显示下，1.5 SVG单位的理论缩放宽度是1.125 CSS px，不能只检查属性值。真实stroke路径可核对缩放补偿或`non-scaling-stroke`；填充轮廓的视觉笔画不能靠`stroke-width`或`vector-effect`统一修正，应选匹配变体、检查实际几何或明确可实现边界，不能叠加描边破坏图形。[S24]
- **热区：**24px视觉框不等于触摸按钮目标。按平台和项目设置独立热区，普通Web目标按WCAG 2.2 AA的24×24及例外检查，触摸场景优先更充足的44/48px产品目标；不得把44px冒称所有AA场景的硬要求。[S22]
- **90/10：**这是用户视觉约束，不是Apple或Google通用标准。必要语义状态可用文字、图标和位置表达；任何额外颜色有明确用途。

## 7. 布局和间距要在真实内容中成立

先确定用户任务、阅读顺序和主次关系，再选择布局。列表、表格、树、分栏、内容流和卡片都是按任务选用的结构，不能因为“避免三列卡片”就自动换成不对称便当盒。

必须覆盖：

1. 明确同级元素的参照轴：文字起点、图标槽位、首行基线、控件边缘和尾部操作列。
2. 组内距离小于可比较组间距离；标题靠近其内容。计入行高、字形留白、边框和父容器padding，不以两个margin数值直接断言视觉分组正确。
3. 使用项目布局原件和稳定的Grid/Flex约束。长内容场景按需采用`minmax(0, 1fr)`、`min-width: 0`、换行与受控溢出。
4. 文字、图片、loading、图标切换和操作显露不意外撑开栅格。尺寸约束来自内容与容器，不靠大量绝对定位、固定高度或transform掩盖错误。
5. 中文、长英文、URL、数字、空值、多行标签、0条/1条/大量数据均有合理行为。
6. 检查窄窗口、手机、宽屏、缩放和项目支持的主题；信息密集的二维表格可在自身区域滚动，不把整个页面意外横向溢出当作响应式。
7. 新系统只建立本次所需的语义角色，按使用扩展。已有设计表可作为参考，不再要求默认生成所有色阶、双主题和25种按钮组合。
8. 修复共享组件时检查调用方。保留目标项目风格的一致性，避免只把一个页面变得“漂亮”却与其余页面脱节。

优先移植已收录DeepSeek对齐、间距方法的完整判断和反例，明确该来源不提供统一数字尺度。[R10]

## 8. 意图显露和菜单必须可实际使用

### 8.1 按意图显示次要操作

- pointer hover、keyboard focus/focus-within、选中/编辑、进入操作区域均可以触发相关次要操作。
- 主要操作、当前进度、错误和恢复入口不能只在hover时存在。触摸设备提供稳定可见的入口或“更多”菜单。
- 显露后不挤压正文、改变行高或移动点击目标；焦点处于操作内时保持可见。
- 可聚焦元素不能长期透明且不可发现。按语义采用focus-within、稳定占位或合适显隐策略，不能只加opacity而留下幽灵按钮。
- “滚动靠近”用于相关区域的显露或预备，不自动执行操作、不抢焦点，也不把每个区块做成滚动动画。
- 内容在hover/focus出现时，检查可移入、持续查看和必要的关闭行为。[S25]

### 8.2 桌面多级菜单合同

同时实现开启延时、关闭延时和安全三角区，复用项目已有成熟组件。

| 情况 | 行为 |
| --- | --- |
| 指针进入父菜单 | 使用项目统一开启延时；等待期间不改变当前已可用项 |
| 从父菜单斜向子菜单 | 在安全区域内保持子菜单，不因穿越兄弟项误切换 |
| 离开菜单整体区域 | 使用统一关闭延时；重新进入取消关闭计时 |
| 子菜单左开、右开或边缘翻转 | 依据实际子菜单方向和边缘重算安全区域 |
| 窗口/滚动/布局改变 | 重新测量位置，清除过期几何与计时 |
| 键盘和触摸 | 按成熟菜单模式导航、进入/退出、Escape关闭和恢复焦点；触摸不依赖hover |
| 快速重复操作和卸载 | 清理旧计时、监听和状态，避免幽灵浮层、误关闭或锁死 |

安全区以父项离开时的最近有效指针位置和子菜单靠近父项的上下边缘形成通道，对后续轨迹判断。不要每次把当前被检测点自身当作新三角形顶点，造成永远“在区域内”的无效判断。

无既有延时可先用开启150ms、关闭250ms作为本项目调校起点，真实测试后确定。这不是Apple、WCAG或所有菜单的通用标准。

Floating UI的`safePolygon`默认含移动意图条件，且不会自动保证所有兄弟项都被抑制；Radix源码中的grace超时也不是通用关闭延时。选择现有库并补足实际差距，验证快速/慢速斜向路线、两侧打开、穿过兄弟项和正常离开，不仅检查API存在。[S18]、[S19]、[S26]；固定实现参见[safePolygon源码][S18G]、[useHover源码][S18H]、[Radix menu源码][S19G]。

## 9. 动效按“状态变化”审查整个目标范围

### 9.1 建立状态变化清单

从真实路由、用户旅程和共享状态开始，复用已有功能图，查找每一次出现、消失、移动、尺寸改变、内容替换、图标切换、数值更新、按下、悬停、加载、完成和出错。不能只按组件名列清单，也不能只检查首页就称全项目完成。

全项目审计建立覆盖清单；局部任务只覆盖本次变化及受影响的共享行为。同类状态变化引用同一组件/规则记录，简单变化可用一行说明，不逐实例复制完整表。性能证据按代表性负载和实际风险取得，不为每个静态状态单独录制trace。

对需要展开的状态变化，记录以下信息：

| 字段 | 内容 |
| --- | --- |
| 入口与触发 | 路由/场景、用户动作或系统事件 |
| 前后状态 | 从什么变成什么，实际业务结果是什么 |
| 解释目的 | 用户需要理解的来源、去向、关联、结果 |
| 呈现策略 | 即时更新、短过渡、直接跟手、释放后收束或无动效 |
| 统一规则 | 属性、motion token、时长/曲线或spring参数 |
| 连续操作 | 如何打断、反转、取消、重入，谁决定最终状态 |
| 可访问性 | reduced-motion替代、焦点、读屏与输入方式 |
| 验收证据 | 版本、运行入口、交互轨迹、正常播放证据、性能结果 |

每个变化都有清楚的处理策略，不等于每个变化都需要动画。动效不能成为完成业务状态的前置条件。

### 9.2 按变化类型设计

| 状态变化 | 设计要求 | 必验边界 |
| --- | --- | --- |
| 页面/面板出现和消失 | 交代来源和去向，进入/退出方向有意义；内容及时可用 | 快速开关、导航返回、卸载、焦点恢复、无残留遮罩 |
| 展开/收起、尺寸变化 | 显示相关区域关系，保持合理阅读位置 | 长内容、窗口resize、反复切换、相邻内容和滚动稳定 |
| 排序/移动/位置变化 | 保持对象身份和空间连续性 | 新数据到达、虚拟列表复用、滚动中更新、不覆盖用户当前操作 |
| 拖动与调整大小 | 输入阶段直接跟手，释放后才按需吸附/回位 | pointercancel、丢失捕获、触摸滚动、再次抓取立即接手 |
| 内容/图标替换 | 容器和含义稳定，变化说明实际状态 | 文本长度、可访问名称、加载至完成、无闪白与错位 |
| 数值变化 | 保留位宽和实际数据含义；不需要动画时直接更新 | 不编造业务中间值，不每帧读屏播报，不因位数变更推动布局 |
| hover/pressed/focus | 快、轻、反馈及时；同类一致 | focus始终可见；press不等待过场；hover不引发布局跳动 |
| loading | 反映真实请求，避免短请求闪烁；无数据来源不造百分比 | 快慢请求、取消、超时、重复点击、旧响应晚到 |
| 完成 | 实际成功后反馈，不抢焦点 | 乐观状态与持久化结果区分；不为播完动画拖延可用结果 |
| 出错 | 就地说明失败和恢复，不只用抖动 | 保留草稿，错误可感知，重试后不回写过期状态 |
| 主题/视口/系统偏好变化 | 按现有状态重新适配 | 深浅主题、窄宽屏、运行中reduced-motion变化、弹层重定位 |

### 9.3 项目统一的 motion tokens

先盘点已有时长、曲线、spring与工具。保留合理的项目语言，统一重复实现。

按语义定义`feedback`、`enter`、`exit`、`reposition`、`settle`、`effects`和`reduced`等角色，映射现有CSS变量或主题对象。空间运动与颜色/透明度效果分别设计；颜色和opacity不使用会越界或反复摆动的空间spring。时长、意图判断延时、位移、曲线分别表达；同一值源映射CSS与JS，不手写重复的数值表。

无既有系统时，0/120/180/240ms可作为即时、轻反馈、普通过渡、较大区域过渡的初始候选，经过真实页面调校再固定。高频动作更快，距离和面积较大时按实际需要调整；不能把这组值称为“苹果标准”。取消当前统一500ms位移、300ms效果及固定滚动显现的默认强制。[M1]、[M3]、[M4]

优先使用已有CSS、原生Web Animations或项目既有motion库。没有需要不加第二个动画库，不将某库绑定为skill前提。循环、视差、大幅弹跳和全列表瀑布入场不作默认。

### 9.4 可打断、可反转、以新输入为准

- 拖动/resize直接使用当前输入，不给每次pointer更新叠加tween造成跟手延迟。
- 动画中收到新操作时，从当前呈现值接续或反转；有惯性时保留合理速度连续性，不跳回旧起点。[M5]
- 状态属于业务/组件状态源。过期动画回调、计时器、网络响应不能覆盖更新的用户意图。
- 不依赖`animationend`、`transitionend`或固定timeout作为唯一业务完成路径；正常结束、`transitioncancel`、WAAPI取消、时长0、reduced-motion和组件卸载均应收敛到正确状态。[M12]
- WAAPI的`cancel()`可能使当前`finished` Promise以`AbortError`拒绝，应处理预期取消；旧完成回调不得影响已重入的新状态。清理监听、计时器和动画实例，避免闪回或泄漏。[M13]
- 同一元素同一动画属性由一个明确机制控制。CSS transition、WAAPI、布局动画和拖动不得同时争写`transform`等属性；需要组合时沿用项目机制或明确结构分层，并核对实际命中区域、文字形变和拖动坐标。
- 保留在DOM中的离场节点须管理过渡期间的焦点、Tab顺序、可访问性和指针命中。不能留下透明但可点击/聚焦的控件，不能为装饰动画推迟必要焦点转移；中途重开时对应策略应恢复。
- 快速反复开关/切换、动画中反向操作、连续请求和用户离开后返回都必须可复验。
- 有Undo时恢复真实相关状态；不可逆动作提供准确结果与允许的恢复方式，不伪造可撤回能力。[M6]

“最后有效意图为准”适用于切换、筛选、选中和同一对象的状态替换。新增、增减、批量变更及其他累计事务按业务顺序、幂等性和去重规则执行，不丢弃较早操作来实现视觉上的最新状态。旧响应只能因明确的请求版本、对象范围或失效条件被忽略。

### 9.5 性能与减少动效

- 优先使用合成友好的transform/opacity，但仍实测；不把“用了GPU”视为性能保证，不对所有组件批量添加will-change。[M7]
- 对必须改变布局的展开/收起，限制影响范围，检查实际layout/paint与溢出；不能通过视觉遮挡或错误hitbox换取表面流畅。
- 长列表、滚动、同时异步更新和拖动时检查掉帧、长任务、重复布局与昂贵重绘。只动必要对象，结束后释放资源。
- 以目标设备刷新率对应的帧间隔制定总预算：60Hz约16.7ms、120Hz约8.3ms。该周期包含脚本、样式、布局、绘制与合成，不是单个组件可独占的脚本时间，也不保证任意硬件满帧。
- 实施前记录代表场景的同条件基线和验收预算，实施后比较输入到首次反馈、呈现/掉帧、长任务及layout/paint成本，给出通过/未通过结论和退化处理。截图及requestAnimationFrame回调间隔不能单独充当实际呈现帧率证据。[M14]、[M15]
- 记录设备/浏览器、视口、DPR、数据量、主题、输入方式、测量方法和改前改后结果。没有真机只完成仿真时明确边界。
- `prefers-reduced-motion`下减少非必要移动、缩放、视差和循环，保留清楚的终态、进度和操作反馈；不让内容停在透明或中间位置。[M9]
- 项目已使用Motion/Framer Motion时，显式检查减少动效策略：`MotionConfig`的`reducedMotion`默认是`"never"`，通常应设为`"user"`并审查仍保留的透明度/颜色变化。拖拽惯性与边界弹性也需按用途决定，不让工具型拖动或resize盲目继承默认效果；此项不构成引入该库的要求。[M10]、[M11]
- 若目标场景达不到预算，优先减少同时运动数量、面积和复杂度，或使用即时更新。交付不得声称未经测量的“无性能代价”“稳定满帧”。

## 10. 真实渲染、真实操作与独立审查

### 10.1 验收不能只看代码

布局的对齐、换行、留白、遮挡和光学效果必须看实际渲染。computed style、构建成功、DOM存在与截图像素差异均只能证明各自范围。

结构和数学检查仍必要：语义、可访问名称、token引用、对比度、目标尺寸与状态正确性不能只靠看图。对比度按真实前景/背景值计算；实际细字可读性同时目视核查。

### 10.2 静态视觉与动态过程分开

- 静态截图固定版本、浏览器、OS、字体、视口、DPR、主题、语言和数据状态，再比较受影响区域。[S20]
- 动效要实际播放，并保留代表性交互轨迹、连续画面/录像和必要Performance记录。
- Playwright `toHaveScreenshot()` 默认禁用动画，有限动画会被快进到结束。因此它通过只证明静态终态，不能证明过渡、打断、流畅性或无闪烁。[M8]
- 同时检查`no-preference`与`reduce`。不要为了通过测试而关掉真实用户看到的所有动效，也不要盲目更新golden隐藏回归。

### 10.3 亲手用一遍的具体含义

从真实入口按用户旅程操作，观察状态、焦点和实际结果。覆盖与本次变化相关的鼠标、键盘、触摸、长内容、空态、失败恢复、快速重复操作和导航返回。自动保存和撤回要核实实际持久化；原型模拟不证明后端通过。

Web项目记录支持的窄、中、宽代表视口，并检查200%文字放大以及等效320 CSS px宽度的重排场景；后者可由1280 CSS px宽视口在400%页面缩放下验证。实际横向阅读内容按相应高度口径检查；表格、地图等确需二维布局的部分按WCAG例外单独处理，不将例外扩大到整页。原生应用按对应平台缩放与窗口机制检查。[S27]、[S28]

全项目审查用覆盖清单标明已验、未验与不适用范围。共享组件修复后检查代表性调用方和高风险例外，避免为了“全量”给每个微小样式重复建立同类测试。

### 10.4 独立 GPT 审查

用户要求独立GPT审查时，在实际可用的独立上下文/运行中执行，由`dev-review`承接：

- 交付用户要求、设计规则、准确diff/commit、运行入口和证据，不预置“应该通过”的结论。
- 审查范围包含一致性、信息层级、布局、状态竞争、焦点、恢复、动效打断、可访问性和性能证据。
- 记录可核实的模型/工具或运行身份、覆盖范围、发现、处理和剩余风险。同一轮自评不冒充独立GPT审查。
- 修复发现后复核受影响场景和最终版本；审查意见不替代浏览器使用、实际用户确认或发布验证。
- 无对应能力时如实标注缺口，继续能够完成的工作，不伪造审查报告。

### 10.5 获授权的完整交付

未来任务已明确授权“修复、合并、上线”时，沿用既有授权持续执行。`dev-pr`核实实际合并与对应CI；`dev-deploy`核实目标环境、版本、入口与关键路径。发布失败按已有恢复方式处理。

仅要求方案或审计时，不扩展为合并上线。无论哪一种，最终报告区分已修复、已运行验证、已独立审查、已合并、已部署和未完成，不用一个“完成”掩盖阶段差异。

## 11. 技能包与文件改造

优先修改现有包，完整方法只保留一个owner。建议按下表组织，文件可按实际篇幅合并，但不可丢失方法或形成相反规则。

| 文件 | 变更 |
| --- | --- |
| `skills/dev/dev-ui-design/SKILL.md` | 明确独立触发、任务分支、完成条件与包内按需读取；精简入口，不塞入完整规范 |
| `agents/openai.yaml` | 名称/描述/默认提示与独立职责一致，去掉默认转交原型 |
| `references/product-ui.md` | 项目任务、页面类型、审计/设计/修复流程、问题优先级和交付分支 |
| `references/design-system.md` | 从真实项目提取规则，确定权威源、token/组件映射、主题和最小增量 |
| `references/design-tokens.md` | token组织、语义角色、CSS/theme映射、密度与扩展方式；移除强制全量默认 |
| `references/landing-page-guide.md` | 按真实营销任务选结构；解除标语、副标题、固定区块/字体/动效的强制规则，保持与预设一致 |
| 拟新增 `references/minimal-style.md` | 完整用户预设、具体数值、可访问性和规则冲突处理，成为该预设唯一正文 |
| 拟新增 `references/layout-review.md` | 对齐、分组、留白、栅格、真实内容与光学校准，吸收现有DeepSeek方法 |
| 拟新增 `references/interaction-review.md` | 八条UX原则、意图显露、安全菜单、反馈、取消/撤回与非打断行为 |
| 拟新增 `references/motion.md` | 状态变化清单、统一motion tokens、连续操作、性能和减少动效 |
| `assets/design.md` | 轻量加入规则来源、冲突决定、状态变化和证据字段；按任务裁剪，避免一小改也填全套 |
| 拟新增 `assets/ui-audit.md` | 可选问题模板：位置、状态、证据、影响、修复、复验；不建立独立任务状态系统 |

如视觉验收细节超过适当篇幅，可单独提取包内参考，但不复制`dev-verify`的通用启动、取证、功能图、清理与报告方法。

### 必须同步的调用者与文档

- `skills/dev/dev-prototype/SKILL.md`。
- `skills/dev/dev-prototype/references/change-prototype.md`。
- `skills/dev/dev-workflow/SKILL.md`及`references/method-handoffs.md`。
- `skills/dev/dev-help/references/capabilities.md`。
- `skills/dev/dev-plan/references/plan-template.md`中的设计交接语义。
- `docs/development/method-ownership.md`、`workflow.md`、`prototype.md`。
- 拟新增`docs/development/ui-design.md`，说明调用场景、规则取舍与使用示例。
- README、`docs/README.md`、安装说明和CHANGELOG中实际受影响的入口。
- `THIRD_PARTY_NOTICES.md`、许可原文与采用映射。

实施时全仓搜索`dev-ui-design`、旧资源路径、渐变标题、标语必需、固定动效和自动原型调用。只修改现行执行指令与导航，历史source和旧版本完成记录保持原有事实。

## 12. 来源、许可、持久化与工程约束

1. 继续遵守[仓库规范][R8]、[技能编写指南][R9]。自有frontmatter只含`name`和`description`；入口不超过500物理行、12000非空白Unicode字符，description不超过1024字符。
2. 中文运行方法随完整包分发，包内资源按入口可达。运行时不读取`materials/`作为指令，不依赖远端main即时变化。
3. 对有明确再分发及翻译许可的代码、技能和选定材料，按仓库流程保留固定版本原件、适用中文对照及采用说明。普通网页和厂商文章默认保存原始链接、作者/组织、访问日期、相关方法摘要与必要的授权摘录，不默认完整复制或整篇翻译。运行方法自主组织为中文并保留依据；不无关更新所有materials来源。
4. 原有`ai-design-skills`和`deepseek-harness`子清单记录采用、改造或退出关系；完成真实核对才更新`runtime_reviewed_blob`，不能因改了文档就把全部材料标成已审。
5. 来源归属与外部参考集中维护于`THIRD_PARTY_NOTICES.md`、`licenses/`及研究记录；技能内保持本项目中文方法，不把外部网站变成执行前提。
6. Apache来源保留实际LICENSE/NOTICE；MIT来源保留许可。已核实Anthropic frontend-design、Google DESIGN.md/Stitch与Impeccable为Apache-2.0；VoltAgent、Reicon、Floating UI/Radix为MIT。Vercel采用已核实MIT的web-interface-guidelines正文，不给未见根LICENSE的agent-skills仓库臆断许可。OpenAI插件清单声明MIT，保留该声明依据；其目录未找到独立LICENSE文件，不混称两种证据。[S4L]、[S5L]、[S15L]、[S16L]、[S17L]、[S24L]
7. Geist字体按OFL及实际版本处理；官方网页和品牌资产不因相关代码仓库开源就获得同样许可。实施时按实际复制范围核对。
8. 项目设计源沿用真实位置；本次设计决定、来源、正式结论随同一Change跟踪。运行截图、录像和trace写`temp/dev/<change-id>/...`。正式设计资源、确认原型与可复用回归基线按用途保留，不仅凭文件扩展名判为临时资料。[R11]
9. 新建task同时创建完全同名`evidences/*.md`，未运行标“未验证”；最终汇总在Change根`evidence.md`，不另造流程JSON或审批状态库。
10. 不强制Figma、Stitch、ImageGen、Reicon MCP、新前端框架或新动画服务。确有重复、确定性操作需要脚本时，使用本仓Node.js 22.14+与`.mjs/.js`，说明输入、输出及失败行为。
11. `upstream-skills/zh-dashboard-design`等独立翻译包保持其一对一来源，不为用户预设任意改写上游技能。整合发生在现有自有design owner。

## 13. 实施计划

| 步骤 | 产出 | 前置 | 完成证据 |
| --- | --- | --- | --- |
| P1 固定合同与来源 | 导入本Issue；复核main；形成当前事实、保留/删除/新增清单及来源锁定 | 本方案 | 现行指令冲突可逐项定位，来源与授权边界清楚 |
| P2 解耦独立入口 | 修改design、prototype、workflow、help和元数据 | P1 | 自然请求选择正确；原型不自动调用设计；设计小任务不被完整原型前置阻塞 |
| P3 项目规范与极简预设 | 重构现有设计系统/token/营销方法，完成项目提取、CSS映射和预设 | P1 | 既有项目保留规范；空项目采用用户基线；无重复权威源或深层相反指令 |
| P4 UX与菜单方法 | 完成八项原则、反馈恢复、意图显露、安全菜单和布局审查 | P3的规则接口 | 代表性路径可执行，鼠标/键盘/触摸及长内容有明确验收 |
| P5 状态变化与动效 | 完成motion方法、统一token、打断/反转/减少动效/性能要求 | P3；与P4共享状态合同 | 全部变化类型有策略；动态过程和静态终态的证据分开 |
| P6 实际试用与独立审查 | 在隔离目标样例中试用，修复技能缺口；GPT独立复核 | P2–P5集成 | 自然请求、真实浏览器、动效/异常、同条件性能基线与预算判定、独立审查记录；未验项明示 |
| P7 文档、映射与交付 | 同步许可、材料采用、导航、安装/打包；按后续授权提交交付 | P6 | 所需检查通过，最终源码/制品对应；不得把未执行合并/发布写为完成 |

P2与P3可在P1完成后并行；P4/P5须共享并固定token和状态合同后协作。最终只维护一份计划，不在多个技能中重复拆票。

## 14. 验收矩阵

以下均为待实施项，不以本次研究结果提前勾选。

### A. 技能选择与项目适配

- [ ] A1：直接请求提取规范、审计或修复时，`dev-ui-design`独立完成对应范围。
- [ ] A2：只请求`dev-prototype`时，不自动调用或要求安装`dev-ui-design`；仍可使用已有规范产物。
- [ ] A3：纯后端或普通问答不会误触发设计流程；audit不隐式改产品。
- [ ] A4：已有非极简品牌项目保留当前组件/token/字体/密度；仅在明确重设计范围内覆盖。
- [ ] A5：新项目无基线且采用本预设时，Geist、18/14/16字级、文本色、4px间距、8–40圆角及单强调色规则一致。
- [ ] A6：无完整设计系统时只补真实需要的项，不默认生成全色板、双主题或整套按钮组合。
- [ ] A7：所有已确认原型基线仍可追溯；取消自动调用没有取消确认事实与版本约束。

### B. 布局、文案和交互

- [ ] B1：工作台不会被自动填入Hero、标语、营销副标题、徽章和便当盒；每个容器有任务用途。
- [ ] B2：去除装饰说明后，必要输入标签、格式要求、错误及恢复仍完整。
- [ ] B3：长中文/英文/URL/数字、空值和不同数据量不造成错位、遮挡或意外整页横向滚动。
- [ ] B4：共享组件/列/图标槽位对齐；相同角色间距一致，真实可见分组合理。
- [ ] B5：hover/focus/触摸都能发现并操作次级控件；出现不挤动内容，焦点内不消失。
- [ ] B6：多级菜单具有开闭延时；快速/慢速斜向经过兄弟项不误切换；左右打开、flip、resize、离开与重入正确。
- [ ] B7：键盘、Escape、焦点恢复、触摸和缩放路径可用；18px标题不错误使用3:1阈值。
- [ ] B8：Reicon代表性图标真实渲染尺寸、视觉重量和热区分别检查，不以SVG属性值冒充视觉通过。
- [ ] B9：自动保存/同步成功不抢焦点；错误保留输入并可恢复；旧响应不覆盖最后有效编辑。
- [ ] B10：撤回恢复实际对象及相关列表/详情/计数；不可逆动作无假Undo，危险入口难误触。
- [ ] B11：同类动作在页面、弹窗和列表中的名称、反馈、快捷键和状态一致。

### C. 动效与性能

- [ ] C1：通过真实路由/旅程建立状态变化覆盖，不只枚举组件；每个变化有即时/过渡/跟手/收束/减少动效策略。
- [ ] C2：同类变化使用同一motion规则，不再每处发明曲线和时长；高频操作不被长动画拖慢。
- [ ] C3：切换类操作服从最后有效意图，累计操作保持业务规定的次数和顺序；两类均无旧回调覆盖、跳回旧起点或残留遮罩。离场途中及中途重开时的焦点、Tab顺序和命中区域正确。
- [ ] C4：拖动/resize直接跟手，释放后收束可中断；pointercancel和重新抓取正确。
- [ ] C5：文字、图标、数值、加载和成功/错误切换不抖、不闪、不意外重排或溢出；不造假进度。
- [ ] C6：减少动效下信息与功能完整，不依赖动画完成事件推进核心逻辑。
- [ ] C7：手机/窄窗口/宽屏及目标支持的深浅主题成立；仿真与真机验证范围分别报告。
- [ ] C8：代表性长内容/数据量下完成真实Performance测量，记录同条件基线、环境及呈现/掉帧、长任务、布局绘制等指标；按实施前明确的场景预算给出通过/未通过结论，退化得到处理或说明；未测不得声称满帧。
- [ ] C9：正常动画过程、静态截图和reduced-motion分别验证；截图默认禁动画不能掩盖动态缺陷。

### D. 实施质量与交付

- [ ] D1：技能试用包含保留既有品牌的项目、新建极简中文页面、具有菜单/异步/长列表状态的交互样例；样例可合并为最小充分集合。
- [ ] D2：试用者从原始需求和技能出发，实际打开页面操作，不靠预先告知期望答案通过。
- [ ] D3：无浏览器或部分环境缺失时准确输出“未验证/部分验证/阻塞”，不把静态审查标为体验通过。
- [ ] D4：独立GPT审查有真实运行身份、对应版本和发现处理；未执行不冒称。
- [ ] D5：入口、完整参考、元数据、调用者、文档及材料映射一致；历史来源不被改成新方案。
- [ ] D6：单技能安装资源完整，不强制兄弟技能、外部服务或新动画依赖。
- [ ] D7：仓库检查、受影响行为和分发验证通过；没有用只匹配文案的重复测试代替技能实际试用。
- [ ] D8：只在当前任务包含相应授权时合并/发布，实际结果可回读；既有授权不反复询问。

## 15. 验证方式与交付边界

已核实的仓库命令：

- `npm run check`：技能、链接和结构检查。
- `npm run check:full`：本次触发、路由和完整方法行为变化后的完整检查。
- `npm run check:package`：资源/安装/分发变化时检查真实包。
- `npm run check:upstream`：仅在本次影响独立上游运行包、其安装消费行为或现行CI明确要求时执行；不因自有设计技能增加文章方法引用而单独触发。
- `node scripts/check-skill-quality.mjs --report`：入口预算和资源质量。

只有实际影响既有状态图方法或对应验证门槛时才补充`check:statechart`等专项。遵守实施时最新AGENTS与CI，不为纯文字编辑新建镜像实现的测试。

上述命令不能证明UI效果、动效体验或性能。P6必须另外保留实际样例入口、所用技能版本、浏览器证据、交互结果、测量与独立审查结论。

验收结论应能回答：哪些问题已修复，哪些场景真正用过，哪些环境没测，是否独立审查，是否完成用户授权的交付终点。只有现有证据失效或存在具体风险时才扩展复验，避免无限循环审查。

## 16. 来源索引与版本

### 仓库依据

- [R1] 当前设计入口。
- [R2] 当前产品UI方法。
- [R3] 当前设计系统与数值约束。
- [R4] 当前token表。
- [R5] 原型入口。
- [R6] 完整change确认方法。
- [R7] 当前落地页方法。
- [R8] AGENTS。
- [R9] 技能编写与维护规范。
- [R10] 现有DeepSeek对齐、间距材料，来源固定`4b399c39a6d1479cd84ca591b4d7c88e24d38a96`。
- [R11] 项目资料与证据持久化。

### 外部固定来源

| 标识 | 版本/具体依据 |
| --- | --- |
| S1–S3 | OpenAI官方网页，访问2026-11-29；只采用明确相关章节 |
| S4 | `openai/plugins@981b02c0c44058b595f3b4180002c3ae3c806d40`，`plugins/build-web-apps/skills/frontend-app-builder/SKILL.md`；插件清单0.1.2声明MIT |
| S5 | `anthropics/skills@e4bb5d960d87126ff3b3a8af1a104b7db67560ba`，`skills/frontend-design/`，Apache-2.0 |
| S6 | Anthropic 2026-03-24应用开发研究，方法参考 |
| S7 | `google-labs-code/design.md@db977b3c1d1f309269f43d5d17ae828d54bd6ae3`，`docs/spec.md`，alpha，Apache-2.0 |
| S8–S9 | `google-labs-code/stitch-skills@93bfff7ba3f654acc5c1ef227e62477b6926b260`，extract-design-md与taste-design，Apache-2.0 |
| S10–S13 | Fluent 2、Material Web、Apple官方指南，访问2026-11-29 |
| S14 | xAI 2026-09-03产品设计复盘；与第三方xAI风格分析区分 |
| S15 | `VoltAgent/awesome-design-md@fcc70284932276d085f01ef9f83edde90b1258cb`，`design-md/apple`、`vercel`、`x.ai`，MIT |
| S16 | `pbakaus/impeccable@89dd7ea1627fa5a68fc528212293fa9e46ee8972`；`skill/SKILL.src.md`及`reference/document.md`、`extract.md`、`layout.md`、`audit.md`，Apache-2.0并保留NOTICE |
| S17、S17A | `vercel-labs/web-interface-guidelines@434b7f91364665f2f733b310ec54809bf8f37937`，`command.md`，MIT；`vercel-labs/agent-skills@5a37a6329fbad3666c3207392a6a7c0110e92efb`的web-design-guidelines 1.1.0读取bundled快照 |
| S18 | `floating-ui/floating-ui@c3042f1f37d96dfadff1d8894daa31e120d89ed4`，`packages/react/src/safePolygon.ts`、`hooks/useHover.ts`，MIT |
| S19 | `radix-ui/primitives@eb3a2b7091293e27df8f9ba906632d8daa3d81a3`，`packages/react/menu/src/menu.tsx`，MIT |
| S20 | Playwright官方截图比较文档，访问2026-11-29 |
| S21 | DTCG Format Module 2025.10，稳定Community Group报告 |
| S22–S23、S25–S28 | WCAG 2.2正文、Understanding与WAI-ARIA APG，分别按其规范地位使用 |
| S24 | `dqev/reicon@71ce077cbc785579900be977b1322569217f5cac`，`packages/reicon-react/src/createIcon.js`及官方llms-full.txt，MIT |
| M1–M15 | Apple、Fluent、Google/Chrome、Playwright、Motion和MDN的动效、反馈、恢复、性能与减少动效资料，访问2026-11-29；Android资料仅借鉴中断连续性原则，不移植其技术栈 |

实现者先按这些固定版本完成采用核对。上游之后变化时重新评估差异，不能无说明地把已核实来源替换为新的main。

[R1]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-ui-design/SKILL.md
[R2]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-ui-design/references/product-ui.md
[R3]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-ui-design/references/design-system.md
[R4]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-ui-design/references/design-tokens.md
[R5]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-prototype/SKILL.md
[R6]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-prototype/references/change-prototype.md
[R7]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/skills/dev/dev-ui-design/references/landing-page-guide.md
[R8]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/AGENTS.md
[R9]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/docs/maintenance/skill-authoring.md
[R10]: https://github.com/NAMEWTA/skills-hub/tree/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/materials/deepseek-harness/zh/dsh-client-ui-ux
[R11]: https://github.com/NAMEWTA/skills-hub/blob/45af0aa89ff4e1923fefc2909ee58ff42c43ca1b/docs/reference/persistence-roots.md
[S1]: https://developers.openai.com/api/docs/guides/frontend-prompt
[S2]: https://learn.chatgpt.com/use-cases/frontend-designs
[S3]: https://developers.openai.com/api/docs/guides/latest-model#frontend-design
[S4]: https://github.com/openai/plugins/blob/981b02c0c44058b595f3b4180002c3ae3c806d40/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md
[S4L]: https://github.com/openai/plugins/blob/981b02c0c44058b595f3b4180002c3ae3c806d40/plugins/build-web-apps/.codex-plugin/plugin.json
[S5]: https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/frontend-design/SKILL.md
[S5L]: https://github.com/anthropics/skills/blob/e4bb5d960d87126ff3b3a8af1a104b7db67560ba/skills/frontend-design/LICENSE.txt
[S6]: https://www.anthropic.com/research/harness-design-long-running-apps
[S7]: https://github.com/google-labs-code/design.md/blob/db977b3c1d1f309269f43d5d17ae828d54bd6ae3/docs/spec.md
[S8]: https://github.com/google-labs-code/stitch-skills/blob/93bfff7ba3f654acc5c1ef227e62477b6926b260/plugins/stitch-design/skills/extract-design-md/SKILL.md
[S9]: https://github.com/google-labs-code/stitch-skills/blob/93bfff7ba3f654acc5c1ef227e62477b6926b260/plugins/stitch-utilities/skills/taste-design/SKILL.md
[S10]: https://fluent2.microsoft.design/design-tokens
[S11]: https://fluent2.microsoft.design/layout
[S12]: https://material-web.dev/theming/material-theming/
[S13]: https://developer.apple.com/design/human-interface-guidelines/layout.md
[S14]: https://x.ai/news/designing-grok-bot
[S15]: https://github.com/VoltAgent/awesome-design-md/tree/fcc70284932276d085f01ef9f83edde90b1258cb
[S15A]: https://github.com/VoltAgent/awesome-design-md/blob/fcc70284932276d085f01ef9f83edde90b1258cb/design-md/apple/DESIGN.md
[S15V]: https://github.com/VoltAgent/awesome-design-md/blob/fcc70284932276d085f01ef9f83edde90b1258cb/design-md/vercel/DESIGN.md
[S15X]: https://github.com/VoltAgent/awesome-design-md/blob/fcc70284932276d085f01ef9f83edde90b1258cb/design-md/x.ai/DESIGN.md
[S15L]: https://github.com/VoltAgent/awesome-design-md/blob/fcc70284932276d085f01ef9f83edde90b1258cb/LICENSE
[S16]: https://github.com/pbakaus/impeccable/blob/89dd7ea1627fa5a68fc528212293fa9e46ee8972/skill/SKILL.src.md
[S16L]: https://github.com/pbakaus/impeccable/blob/89dd7ea1627fa5a68fc528212293fa9e46ee8972/NOTICE.md
[S17]: https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/command.md
[S17L]: https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/LICENSE
[S18]: https://floating-ui.com/docs/usehover
[S19]: https://www.radix-ui.com/primitives/docs/components/dropdown-menu
[S20]: https://playwright.dev/docs/test-snapshots
[S21]: https://www.designtokens.org/tr/2025.10/format/
[S22]: https://www.w3.org/TR/WCAG22/
[S23]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[S24]: https://github.com/dqev/reicon/blob/71ce077cbc785579900be977b1322569217f5cac/packages/reicon-react/src/createIcon.js
[S24L]: https://github.com/dqev/reicon/blob/71ce077cbc785579900be977b1322569217f5cac/LICENSE
[S25]: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
[S26]: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
[M1]: https://developer.apple.com/design/human-interface-guidelines/motion.md
[M2]: https://developer.apple.com/design/human-interface-guidelines/feedback.md
[M3]: https://fluent2.microsoft.design/motion
[M4]: https://m3.material.io/styles/motion/overview/how-it-works
[M5]: https://developer.android.com/develop/ui/compose/animation/advanced
[M6]: https://developer.apple.com/design/human-interface-guidelines/undo-and-redo.md
[M7]: https://web.dev/articles/animations-guide
[M8]: https://playwright.dev/docs/api/class-pageassertions
[M9]: https://web.dev/articles/prefers-reduced-motion
[S17A]: https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines/SKILL.md
[S18G]: https://github.com/floating-ui/floating-ui/blob/c3042f1f37d96dfadff1d8894daa31e120d89ed4/packages/react/src/safePolygon.ts
[S18H]: https://github.com/floating-ui/floating-ui/blob/c3042f1f37d96dfadff1d8894daa31e120d89ed4/packages/react/src/hooks/useHover.ts
[S19G]: https://github.com/radix-ui/primitives/blob/eb3a2b7091293e27df8f9ba906632d8daa3d81a3/packages/react/menu/src/menu.tsx
[S27]: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
[S28]: https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
[M10]: https://motion.dev/docs/react-motion-config
[M11]: https://motion.dev/docs/react-drag
[M12]: https://developer.mozilla.org/en-US/docs/Web/API/Element/transitionend_event
[M13]: https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel
[M14]: https://developer.chrome.com/docs/devtools/performance
[M15]: https://developer.chrome.com/docs/devtools/rendering/performance
