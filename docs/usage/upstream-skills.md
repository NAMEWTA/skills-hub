# 上游独立中文技能

`upstream-skills/` 保存可以直接安装、各自独立的中文技能。dev、ops、system 等已整合体系继续位于 `skills/`。独立技能按用途选择，不需要为了收纳它们创建一个业务 domain。

## 当前可安装内容

| 安装名 | 原技能名 | 用途 |
| --- | --- | --- |
| [zh-archify](../../upstream-skills/zh-archify/SKILL.md) | `archify` | 交互图、单页解释、引导演示、仓库架构分析和 PR 变更图 |
| [zh-modern-web-guidance](../../upstream-skills/zh-modern-web-guidance/SKILL.md) | `modern-web-guidance` | HTML、CSS、客户端 JavaScript 的现代 Web 实践和指南检索 |
| [zh-chrome-extensions](../../upstream-skills/zh-chrome-extensions/SKILL.md) | `chrome-extensions` | Chrome 扩展、Manifest V3、权限、存储、消息及发布检查 |
| [zh-dashboard-design](../../upstream-skills/zh-dashboard-design/SKILL.md) | `dashboard-design` | 数据分析与监测仪表盘、KPI、图表、热力图、SwiftUI、截图质量检查 |

一份来源仓库可以提供多个技能。HTML、CSS 和 JavaScript 是知识主题，不各建安装包，也不根据语言统计划分 domain。准确来源、版权和改造范围见[第三方声明](../../THIRD_PARTY_NOTICES.md)，当前来源版本由[材料父清单](../../materials/manifest.tsv)维护。

## 安装和 TUI

在目标项目根目录运行：

```sh
npx @namewta/skills-hub@latest
npx @namewta/skills-hub@latest install --domain upstream-skills --dry-run
npx @namewta/skills-hub@latest install --domain upstream-skills
npx @namewta/skills-hub@latest install --skill zh-archify
npx @namewta/skills-hub@latest install --skill zh-dashboard-design
npx @namewta/skills-hub@latest install --skill dev-architecture zh-archify zh-modern-web-guidance
```

`zh-dashboard-design` 从 skills-hub **0.1.15** 起随 npm 包分发。可用 `npx @namewta/skills-hub@0.1.16 install --skill zh-dashboard-design` 安装固定版本，或用 `npx @namewta/skills-hub@latest list --domain upstream-skills` 核对最新公开包。源码安装时，在目标项目根目录运行 `node /path/to/skills-hub/install.mjs install --skill zh-dashboard-design`，将示例换成实际安装器路径。

第一条打开交互选择。勾选 `upstream-skills` 安装整组，或搜索 `archify`、`zh-archify`、`上游` 来选个别技能。也可以与领域技能混选。按键、备份及失败恢复见[安装契约](installation.md#交互选择)。

| 源码目录 | 安装目录 |
| --- | --- |
| `skills/dev/dev-architecture/` | `.agents/skills/dev-architecture/` |
| `upstream-skills/zh-archify/` | `.agents/skills/zh-archify/` |
| `upstream-skills/zh-modern-web-guidance/` | `.agents/skills/zh-modern-web-guidance/` |
| `upstream-skills/zh-chrome-extensions/` | `.agents/skills/zh-chrome-extensions/` |
| `upstream-skills/zh-dashboard-design/` | `.agents/skills/zh-dashboard-design/` |

`--domain upstream-skills` 只复用分组参数，不声明共同工作流，不创建 `.agents/upstream-skills/`，也不改变包自己的产物位置。原名与 `zh-` 入口可以并存，由使用者选择；安装器不会自动删除原版。

宿主是否自动发现 `.agents/skills/` 取决于实际支持。提供显式技能调用的宿主可调用 `$zh-archify`，其他宿主直接读取相应 `SKILL.md`。安装文件不等于运行环境已经具备。

## 三份内容各自做什么

| 位置 | 职责 | 是否安装 |
| --- | --- | --- |
| `materials/<来源>/upstream/` | 固定提交的完整选定子树，保留原名、字节与执行位 | 否 |
| `materials/<来源>/zh/` | 同路径适用中文底稿；原本中文时直接使用原件 | 否 |
| `upstream-skills/zh-<原名>/` | 实际中文运行包及必要适配 | 是 |

安装器直接扫描两个运行根，没有额外构建目录或技能注册表。独立包的目录和 frontmatter `name` 使用 `zh-` 前缀，安装名在全仓唯一。材料中的 name 保留原值，只有运行身份做相应调整。

每个来源的选定根完整保留，不把来源仓库的 `.git`、缓存或未选定开发文件夹带进包。逐文件关系沿父清单进入项目子清单，字段和内容规则见[资源组织](../reference/resources.md)。

## 可以怎样改

完整翻译说明，调整触发描述、安装名、自身调用及确有需要的宿主行为。优先保留原步骤、判断、表格、示例和失败条件，必要差异记入清单 `adaptation`，统一说明放在根第三方声明。

安装名改变不会改变真正执行的 npm 包名 `modern-web-guidance`、文件名 `archify.mjs`、JSON 字段、指南 ID 或协议值。可执行示例、程序和机器字符串保留语义；自然语言文档与模板按实际类别翻译，原字节对照不冒称译文。中文标题保留必要的原英文锚点。

独立包保留必要 metadata、外部服务、工具及上游原生法律文本，不套用自有技能的去来源规则、入口预算或脚本语言迁移要求。安装器只复制文件，保留脚本不意味着安装时执行它。

## 运行前提与中文边界

**Archify。** 当前运行包采用 `fdca69d` 的 3.4.0。789 份来源文件外另带 1 份 OASIS 完整法律声明。运行包会在备份前核对已有 HTML 和来源文件的摘要，发现并发编辑时停止覆盖。本地 Node 工具、渲染资源、示例、字体及 Code Analysis 随包安装。`finalize` 的浏览器检查需要可启动的 Chrome/Chromium。中文更新使用 skills-hub 安装命令，图表 viewer locale 与说明语言分别设置。讲解页默认使用 `offer` 模式，用户接受提议后生成。从仓库起草图表时，先看证据和草图，再按选定修改构建。已有手动会话可按[手动工作流](../../upstream-skills/zh-archify/references/repository-manual.md)继续。Code Analysis 的 `prepare` 生成独立 HTML，也能通过 `--base`、`--head` 比较本地 Git 提交。`verify-change` 可从当前仓库的保留历史中找回任务对应的分析快照。显式传入无法核实归属的旧基线时，回执标为不可比。JS/TS 默认使用内置 TypeScript SDK，显式加载项目 SDK 需确认该 SDK 可信。C/C++ 分析另需编译数据库、Python clang 与匹配的 libclang。C6 重复代码分析限 TS、Python、Java、Go、Rust。外部诊断导入读取已有报告。`pr build` 构建本地图包，远端发布由 `pr attach` 单独执行，需要对应平台权限。[Code Analysis 用法](../../upstream-skills/zh-archify/modules/code-analysis/docs/USAGE.md) · [PR 图包](../../upstream-skills/zh-archify/references/pr-review.md)

**Modern Web Guidance。** 入口和 215 份随包指南为中文。用 `npx -y modern-web-guidance@latest ...` 搜索、检索并核对版本，此版搜索参数为 `--skill-version 2026_12_03-43a3eefc`。首次获取 CLI 通常需要网络，搜索使用本地模型和 BM25，返回内容可能为英文。弱匹配按入口改写一次，再查分类。按同一指南 ID 读取中文资料，核对项目实际支持的浏览器。使用检索到的指南时在交付摘要中注明 Modern Web Guidance。

新版将 Tooltip 移到 [ui-components/tooltip](../../upstream-skills/zh-modern-web-guidance/guides/ui-components/tooltip.md)，加入[骨架屏](../../upstream-skills/zh-modern-web-guidance/guides/ui-components/skeleton.md)。2026-12-12 实测 CLI 1.0.4 列出 214 个 ID，缺少 [Prompt API](../../upstream-skills/zh-modern-web-guidance/guides/built-in-ai/prompt-api.md)。检索未命中时仍可从已安装包直接读取 `guides/built-in-ai/prompt-api.md`。GPU 推理、数据并行和大型场景渲染等指南仍随包安装。[中文运行入口](../../upstream-skills/zh-modern-web-guidance/SKILL.md)

**Chrome Extensions。** 入口与参考资料为中文，Chrome API、Manifest 字段和可执行代码保持真实语义。实际制作和测试扩展仍需要对应浏览器与环境，安装技能不自动配置它们。

**Dashboard Design。** 中文入口和 14 份参考包含八种布局、十类场景方案、[动效与减少动态效果](../../upstream-skills/zh-dashboard-design/references/motion.md)及原作者 Otabek 的署名规则。React/Tailwind、CSS、SwiftUI 和 Swift Charts 示例随包安装。使用瀑布图示例前先处理 `steps` 为空和总时长为零的情形，分别显示空状态与零时长，避免空数组归约或无效宽度。Web 端三宽度截图检查需要真实应用及浏览器，SwiftUI 模拟器检查需要对应 Apple 开发环境。来源为 `16253ae` 的 `skills/dashboard-design/`。

各包原生法律文本随完整资源保留。根项目许可不替代第三方许可，具体范围见[统一第三方声明](../../THIRD_PARTY_NOTICES.md)。

## 后续新增和更新

新增独立技能时，固定来源提交和准确的完整目录，保存原件及适用中文对照，把运行版放入 `upstream-skills/zh-*`，登记父子清单的逐文件映射与适配。合法入口存在后 CLI/TUI 自动发现，无需修改另一份技能列表。

更新使用[显式材料同步](../../materials/README.md#显式同步预览准备应用)选择目标来源。工具报告受影响的 `runtime_paths`，不会覆盖中文运行包。随后比较旧原件、新原件和当前适配，合并变化、复核完整内容及实际工具，完成后才更新 `runtime_reviewed_blob`。

```sh
npm run check:full
npm run check:package
npm run check:upstream
```

最后一项需要浏览器；检查范围见[验证指南](../maintenance/validation.md)。如果独立技能后来形成长期协作体系，再按实际方法所有权和交接关系决定是否整合为 domain，不能只因主题相近就合并。
