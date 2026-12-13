# 第一批 · 纠正会改变行动的冲突

[返回实施计划](../plan.md) · [查看理由和行为依据](../audit.md) · [验收样本](../validation.md)

以仓库提交 `b522880d` 为起点。代码、脚本和安装副本均不在本批修改范围内。以下为零上下文的评审草案，行号对应本次快照。实施前按实际文件重核，不能直接覆盖本地改动。

15 个文件，按 UTF-8 候选全文统计共 105613 → 106246 字节。差异只表示文字变化，不度量运行速度或上下文开销。

## A01

[`skills/dev/dev-workflow/references/operating-method.md`](../../../../../../../../skills/dev/dev-workflow/references/operating-method.md) · 19467 → 19046 字节

保留可验证事实、用户偏好与体验确认的区分，消除“只有用户能决定却自行默认”的矛盾和没有落点的暂停清单。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -13,1 +13,1 @@
-- 即将为“选哪种方法”“该如何做”“应该做什么”的分岔调用 询问用户：先分类。若答案是可通过运行观察的事实，包括行为、时间、布局、输出、性能，甚至评测是否能区分，就不该让人回答。通过 `dev-prototype` 的探索方法做草图，以运行结果查明事实；用户偏好与最终效果确认仍需要真实用户反馈。若任务是只读调查，交付物是有引用的答案，则留在调查中依据证据回答，不构建草图。只有实验无法解决的真实产品或偏好选择才提问。充分自主授权下，对授权覆盖的选择自行决策、行动并报告，不要求回复口令，不提出等待式邀请。授权之下，遇到只有操作人能决定的选择，采用默认值、充分解释并报告，用普通话说明操作人可以要求改成什么。操作人用自己的话回答，不给简写令牌让其回填。操作人明确指定的门禁与“自主性”中的始终暂停清单仍需操作人。需要 change 可视化确认时，由 `dev-prototype` 先交付可体验的具体版本，再记录用户确认；自动检查、Agent 点击、沉默或泛泛实施授权都不能替代它，已有同内容同范围确认不重复请求。
+- 在方法或产品选择上遇到分歧，先区分可验证事实与用户取舍。行为、时间、布局、输出、性能及评测区分度优先用已有证据或获准的实验核实。需要体验比较时用 `dev-prototype` 的探索方法做草图。只读调查直接引用证据回答，不创建草图。授权内且已有约定能覆盖的可逆细节可自行决定、执行并报告，不要求用户回复口令。只有用户能决定的取舍、未明确的授权或用户要求的确认，只暂停依赖它们的操作，说明所缺决定并继续独立工作。需要 Change 可视化确认时，由 `dev-prototype` 先交付可体验的具体版本，再记录用户对效果的反馈和确认。自动检查、Agent 点击、沉默或泛泛实施授权都不能替代确认，已有同内容同范围确认不重复请求。
~~~

## A02

[`skills/dev/dev-ui-design/SKILL.md`](../../../../../../../../skills/dev/dev-ui-design/SKILL.md) · 4097 → 4119 字节

按交付对象分开合并和环境部署，移除已迁移的 dev-deploy 名称，避免把授权合并扩大为部署。

~~~diff
--- a/skills/dev/dev-ui-design/SKILL.md
+++ b/skills/dev/dev-ui-design/SKILL.md
@@ -24,1 +24,1 @@
-跨阶段交付沿用同一问题清单。需要正式实现、真实入口取证和独立审查时，分别由 `dev-build`、`dev-verify`、`dev-review` 承接，`dev-workflow` 协调。明确授权合并或发布时由 `dev-pr` 核对合并版本和 CI，`dev-deploy` 核实目标环境、版本、入口与恢复结果。报告逐项说明修复、验证、审查、合并及部署的实际状态。
+跨阶段交付沿用同一问题清单。需要正式实现、真实入口取证和独立审查时，分别由 `dev-build`、`dev-verify`、`dev-review` 承接，`dev-workflow` 协调。明确授权合并时由 `dev-pr` 核对合并版本和 CI。明确授权环境部署时由 `ops-deploy` 核实目标环境、版本、入口与恢复结果。报告逐项说明修复、验证、审查、合并及部署的实际状态。
~~~

## A03

[`skills/dev/dev-review/references/two-axis-review.md`](../../../../../../../../skills/dev/dev-review/references/two-axis-review.md) · 9922 → 9885 字节

让汇总步骤遵循主入口的两轴输出，避免单一排序丢失规格或规范依据。

~~~diff
--- a/skills/dev/dev-review/references/two-axis-review.md
+++ b/skills/dev/dev-review/references/two-axis-review.md
@@ -88,1 +88,1 @@
-将两份报告放在 `## 规范` 和 `## 规格` 标题下，原样呈现或仅做轻微整理。**不要**将发现合并或重新排序，因为这两个轴有意保持独立，原因见“为什么要两个轴”。
+分别在 `## 规范` 和 `## 规格` 下汇总。各轴内合并同根因发现，保留全部证据并按影响排序。跨轴只互相引用，不把两个轴合成一个排名。
~~~

## A04

[`skills/dev/dev-intake/references/scope-boundaries.md`](../../../../../../../../skills/dev/dev-intake/references/scope-boundaries.md) · 4946 → 4952 字节

两处章节锚点缺少 dev，在阅读导航和正文标题之间恢复可达性。

~~~diff
--- a/skills/dev/dev-intake/references/scope-boundaries.md
+++ b/skills/dev/dev-intake/references/scope-boundaries.md
@@ -7,2 +7,2 @@
-- [何时检查 `.agents/dev/notes/context/scope-decisions/`](#何时检查-agentsnotescontextscope-decisions)
-- [何时写入 `.agents/dev/notes/context/scope-decisions/`](#何时写入-agentsnotescontextscope-decisions)
+- [何时检查 `.agents/dev/notes/context/scope-decisions/`](#何时检查-agentsdevnotescontextscope-decisions)
+- [何时写入 `.agents/dev/notes/context/scope-decisions/`](#何时写入-agentsdevnotescontextscope-decisions)
~~~

## A05

[`skills/home/home-website/SKILL.md`](../../../../../../../../skills/home/home-website/SKILL.md) · 2792 → 3106 字节

把查看、核对统计覆盖、修改身份和更新采集分开，防止普通查询访问私有身份或重建站点。

~~~diff
--- a/skills/home/home-website/SKILL.md
+++ b/skills/home/home-website/SKILL.md
@@ -14,2 +14,3 @@
-| 归并账号、核对排行或热力图 | 在 Home 根运行 `node .agents/home/website/scripts/site.mjs identities`，按已核实的对应关系更新 `contributors.json`，运行 `audit` 和 `refresh`。 |
-| 已有日志、项目首选名称或展示配置变更 | 在 Home 根运行 `node .agents/home/website/scripts/site.mjs refresh`。 |
+| 只核对排行或热力图 | 先查已有页面和公开 JSON。需要确认覆盖时只运行 `node .agents/home/website/scripts/site.mjs audit`，不改映射、不刷新。 |
+| 已授权归并账号 | 按[采集与归并](references/contributors.md#采集与归并)在本机用 `identities` 核实归属，确认后更新 `contributors.json`，运行 `audit` 和 `refresh`。 |
+| 日志或展示项更新 | 已有日志的文字、名称、图片或展示时区变更后运行 `node .agents/home/website/scripts/site.mjs refresh`。`publishCommits` 或 `excludePaths` 改变，或明细与日志节点不一致时，重新激活并核对贡献覆盖。 |
~~~

## A06

[`skills/home/home-website/references/website.md`](../../../../../../../../skills/home/home-website/references/website.md) · 11305 → 11474 字节

说明已有数据离线刷新和需要重新激活的边界，避免使用不匹配的贡献明细。

~~~diff
--- a/skills/home/home-website/references/website.md
+++ b/skills/home/home-website/references/website.md
@@ -75,1 +75,1 @@
-编辑 JSON、展示配置、模板，或完成一批登记和日志写入后，从 Home 根运行 `node .agents/home/website/scripts/site.mjs refresh`。刷新使用已保存数据，缺少新登记项目的日志时在回执列出。需要补采时执行[激活](#启用或激活网站)。分别报告各仓保存结果和网站结果。
+若 `publishCommits` 或 `excludePaths` 改变，或贡献明细与日志节点不一致，按[启用或激活网站](#启用或激活网站)补采并核对覆盖。只改日志文字、展示配置、图片、已核实的身份映射或模板时，从 Home 根运行 `node .agents/home/website/scripts/site.mjs refresh`。刷新使用已保存数据，缺少新登记项目的日志时在回执列出。需要补采时执行[激活](#启用或激活网站)。分别报告各仓保存结果和网站结果。
~~~

## A07

[`skills/ops/ops-deploy/agents/openai.yaml`](../../../../../../../../skills/ops/ops-deploy/agents/openai.yaml) · 262 → 277 字节

让技能选择器与 ops-deploy 正文一致，按当前版本恢复服务保留给 ops-recover。

~~~diff
--- a/skills/ops/ops-deploy/agents/openai.yaml
+++ b/skills/ops/ops-deploy/agents/openai.yaml
@@ -3,1 +3,1 @@
-  short_description: "部署、升级或恢复指定环境，核实实际运行版本和业务入口"
+  short_description: "部署或切换制品、回滚发布配置、执行应用迁移，核实版本与业务入口"
~~~

## A08

[`skills/system/system-clash-proxy-config/SKILL.md`](../../../../../../../../skills/system/system-clash-proxy-config/SKILL.md) · 2770 → 2905 字节

按查询与修改选择所需信息，只查时区不需要订阅，保留变更验证要求。

~~~diff
--- a/skills/system/system-clash-proxy-config/SKILL.md
+++ b/skills/system/system-clash-proxy-config/SKILL.md
@@ -8,1 +8,1 @@
-先确认用户要改的行为、实际主机、客户端和目标订阅。沿用已经给出的授权、白名单、节点和地区偏好。订阅可独立整理；只有启用整机保护才配置防火墙和会话代理。当前 shell、WSL、容器或 SSH 工作区可能与用户桌面位于不同主机。
+先区分查询与修改，核实目标主机。只查地区设置时按对应平台只读返回。涉及客户端或订阅时再核对相应目标。沿用已经给出的授权、白名单、节点和地区偏好。订阅可独立整理；只有启用整机保护才配置防火墙和会话代理。当前 shell、WSL、容器或 SSH 工作区可能与用户桌面位于不同主机。
@@ -16,1 +16,1 @@
-| 指定城市、语言或浏览器地区偏好 | [一次性地区设置](references/locale-workflow.md) | 逐项读回当前用户或系统的值，核实浏览器可见结果和待登录项 |
+| 查询时区或按授权调整地区、语言及浏览器偏好 | [一次性地区设置](references/locale-workflow.md) | 查询只返回指定字段。修改后按实际作用域读回，涉及浏览器时核实可见结果，并说明待登录项 |
~~~

## A09

[`skills/system/system-clash-proxy-config/agents/openai.yaml`](../../../../../../../../skills/system/system-clash-proxy-config/agents/openai.yaml) · 339 → 374 字节

删去界面默认提示对订阅操作的单一假设，进入地区查询时保留只读语义。

~~~diff
--- a/skills/system/system-clash-proxy-config/agents/openai.yaml
+++ b/skills/system/system-clash-proxy-config/agents/openai.yaml
@@ -4,1 +4,1 @@
-  default_prompt: "使用 $system-clash-proxy-config 按我的要求配置目标 Clash 订阅或主机，核对实际出口并保留恢复方法。"
+  default_prompt: "使用 $system-clash-proxy-config 处理指定订阅、网络出口或地区设置。查询只读，变更前核实授权和恢复办法，按改动范围验证。"
~~~

## A10

[`skills/system/system-cleanup/references/linux-cleanup-policy.md`](../../../../../../../../skills/system/system-cleanup/references/linux-cleanup-policy.md) · 3282 → 3267 字节

区分转 Windows 分支和离开清理技能，保留纯资源查询的正确去向。

~~~diff
--- a/skills/system/system-cleanup/references/linux-cleanup-policy.md
+++ b/skills/system/system-cleanup/references/linux-cleanup-policy.md
@@ -9,1 +9,1 @@
-示例：“仅审计这台 Ubuntu 的根分区，列出可清理项目让我确认。”应进入本技能；“清理 Windows 的 C 盘缓存。”或“只看哪个进程占 CPU。”不应由本技能接管。
+“仅审计这台 Ubuntu 的根分区，列出可清理项目让我确认。”适用本分支。清理 Windows 的 C 盘缓存转本技能 Windows 分支。只查进程 CPU 用 `system-inspect`。
~~~

## A11

[`skills/system/system-cleanup/references/windows-cleanup-policy.md`](../../../../../../../../skills/system/system-cleanup/references/windows-cleanup-policy.md) · 2846 → 2823 字节

跨平台缓存清理仍属于 system-cleanup，使反例与平台导航一致。

~~~diff
--- a/skills/system/system-cleanup/references/windows-cleanup-policy.md
+++ b/skills/system/system-cleanup/references/windows-cleanup-policy.md
@@ -9,1 +9,1 @@
-示例：“仅审计 C 盘空间，列出可清理项目让我确认。”应进入本技能；“清理 macOS 的开发缓存。”不应由本技能接管。
+“仅审计 C 盘空间，列出可清理项目让我确认。”适用本分支。清理 macOS 开发缓存转本技能 macOS 分支。
~~~

## A12

[`docs/reference/architecture.md`](../../../../../../../../docs/reference/architecture.md) · 7593 → 7720 字节

架构概览对齐技能补选、忽略项及已有 Home 入口的处理方式，保留安装边界。

~~~diff
--- a/docs/reference/architecture.md
+++ b/docs/reference/architecture.md
@@ -14,1 +14,1 @@
-| `scripts/init-persistence.mjs`、`scripts/persistence/` | 所选领域的托管导航模板 | 只生成或更新约定的 `AGENTS.md` |
+| `scripts/init-persistence.mjs`、`scripts/persistence/` | 所选领域的托管导航模板 | 按领域维护导航与忽略项，已有 Home 入口原样保留 |
@@ -28,1 +28,1 @@
-两类包的完整本体都位于 `.agents/skills/<技能名>/`，安装名全局唯一；同仓 `.claude/skills/<技能名>` 是指向本体的目录符号链接，不保存另一份内容。安装器不自动解析兄弟技能依赖。调用者需要某方法时读取实际安装的入口；缺少所需包时报告具体缺口。需要整套协作能力时按领域安装，独立任务可以只选所需入口。
+两类包的完整本体都位于 `.agents/skills/<技能名>/`，安装名全局唯一；同仓 `.claude/skills/<技能名>` 是指向本体的目录符号链接，不保存另一份内容。安装器通常只安装选中项。选择 `home-website` 时额外补选 `home-project-changelog` 和 `home-route`。调用者需要某方法时读取实际安装的入口；缺少所需包时报告具体缺口。需要整套协作能力时按领域安装，独立任务可以只选所需入口。
@@ -56,1 +56,1 @@
-| `scripts/init-persistence.mjs` | 最终选择的领域 | 规划和写入固定导航，保留业务记录 |
+| `scripts/init-persistence.mjs` | 最终选择的领域 | 按领域规划导航与忽略项，保留已有 Home 入口和业务记录 |
~~~

## A13

[`docs/usage/installation.md`](../../../../../../../../docs/usage/installation.md) · 25202 → 25316 字节

说明取消勾选在选择展示站时的例外，用户可按最终清单核对实际安装范围。

~~~diff
--- a/docs/usage/installation.md
+++ b/docs/usage/installation.md
@@ -51,1 +51,1 @@
-交互界面会预选 `.agents/skills/` 中包含常规 `SKILL.md` 文件且名称出现在当前目录清单中的技能。取消勾选会跳过该技能的本轮安装或更新。确认前显示最终选中的技能及实际涉及的业务领域；只新点选 Home 但仍保留其他预选项时，那些领域仍属于本次范围。已勾选的技能按下文的更新规则处理。非 TTY 环境使用明确的命令参数，不启动交互。
+交互界面会预选 `.agents/skills/` 中包含常规 `SKILL.md` 文件且名称出现在当前目录清单中的技能。取消勾选通常会跳过本轮安装或更新。若仍选中 `home-website`，安装器会补选 `home-project-changelog` 和 `home-route`，以确认页清单为准。确认前显示最终选中的技能及实际涉及的业务领域；只新点选 Home 但仍保留其他预选项时，那些领域仍属于本次范围。已勾选的技能按下文的更新规则处理。非 TTY 环境使用明确的命令参数，不启动交互。
~~~

## A14

[`docs/maintenance/skill-authoring.md`](../../../../../../../../docs/maintenance/skill-authoring.md) · 6977 → 7036 字节

补齐遗漏的 Home 持久化根，并说明已有 Home 入口的所有权。

~~~diff
--- a/docs/maintenance/skill-authoring.md
+++ b/docs/maintenance/skill-authoring.md
@@ -84,1 +84,1 @@
-自有技能的项目记录使用对应领域根，dev 为 `.agents/dev/`，system 为 `.agents/system/<host>/`，ops 为 `.agents/ops/`。`.agents/skills/` 只存安装包。领域导航由安装器管理，业务内容按任务建立，详见[持久化规范](../reference/persistence-roots.md)。
+自有技能的项目记录使用对应领域根，Home 为 `.agents/home/`，dev 为 `.agents/dev/`，system 为 `.agents/system/<host>/`，ops 为 `.agents/ops/`。`.agents/skills/` 只存安装包。安装器管理领域导航，Home 入口仅在缺失时创建，业务内容按任务建立，详见[持久化规范](../reference/persistence-roots.md)。
~~~

## A15

[`docs/README.md`](../../../../../../../../docs/README.md) · 3813 → 3946 字节

区分环境运行记录与本仓 npm 及 GitHub Release 核验记录，避免按错误目录归档。

~~~diff
--- a/docs/README.md
+++ b/docs/README.md
@@ -66,1 +66,1 @@
-安装、技能入口、校验或发布行为发生变化时，在同一改动中更新对应正文和示例。文档移位时，更新总导航、仓内入链以及受影响的章节链接。一次任务的计划、调查、验证和验收证据放在 `.agents/dev/changes/<日期-主题>/`，长期知识放在 `.agents/dev/notes/`，环境部署手册归 ops 项目目录，逐次发布结果归 ops run。
+安装、技能入口、校验或发布行为发生变化时，在同一改动中更新对应正文和示例。文档移位时，更新总导航、仓内入链以及受影响的章节链接。一次任务的计划、调查、验证和验收证据放在 `.agents/dev/changes/<日期-主题>/`，长期知识放在 `.agents/dev/notes/`，环境部署手册归 ops 项目目录，环境部署结果归 ops run。本仓 npm 和 GitHub Release 的核验记录按[发布指南](maintenance/release.md)保存在 `.agents/dev/deploy/npm/releases/`。
~~~
