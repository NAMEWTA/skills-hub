# 优化依据与范围

> 2026-12-30 修链。上限探索技能已移除，相关文件链接改指本次审查的源码快照 `b522880d`，原结论保留。

[回到计划](plan.md) · [逐文件清单](inventory.md) · [决策记录](decisions.md)

建议先把会带错操作的指令对齐，再优化读取和检索。审查时最重要的两个问题是用户只要求查询时会发生什么，以及使用者装到的那一版会怎么做。现有事实支持有针对性地修正 21 个文件，暂不支持整批删除规则。

## 口径

2026-12-12 以本地 `main` 的 `b522880dba7906721871826dab79e62859d56fce` 为源码基线。安装副本另取当时工作区状态。对清单做结构、引用、特定配置和用语检索，再对可能改变行为的命中项逐一核对入口、参考、代码与记录。没有对每一句执行模型试验。

| 范围 | 技能入口 | 引用与素材 Markdown | 其他 Markdown | 界面 YAML | 合计 |
| --- | ---: | ---: | ---: | ---: | ---: |
| dev | 43 | 276 | 0 | 38 | 357 |
| home | 11 | 42 | 0 | 0 | 53 |
| ops | 10 | 69 | 0 | 10 | 89 |
| system | 5 | 49 | 0 | 3 | 57 |
| 项目资料 | 0 | 0 | 61 | 0 | 61 |
| 合计 | 69 | 436 | 61 | 51 | 617 |

- 技能目录按 `skills/<领域>/<技能>/SKILL.md` 发现。另计 `references/` 的 349 份与 `assets/` 的 87 份 Markdown。51 份 `agents/openai.yaml` 独立核对入口用语。无 YAML 的技能没有因此判为缺陷。
- 项目资料包含 4 份根文件、28 份 `docs/`、12 份持久化模板、15 份项目导航与现行笔记、本仓发布技能和 npm 运维手册。模板与项目落地文件分别统计，便于发现定制差异。
- 另对相关脚本、元数据、提示模板、Git hooks 和工作流做定向检索。检索并集为 779 个路径，包含上表文件，与清单重叠的文件只统计一次。历史 Change 正文、上游材料、外部宿主设置、全局记忆和安装镜像不并入 617。历史资料仅用来核实具体决定。
- 对 566 份 Markdown 跳过围栏代码块，统计 1,906 个普通相对链接，含 328 个 Markdown 章节定位与 20 个 HTML 片段。路径存在不保证标题可达。A04 对应两个已核实的失效 Markdown 锚点。代码示例、动态生成的 URL 和外部网站不据此宣称有效。

## 从症状回到依据

| 编号 | 现象及影响 | 判断依据 | 处理 |
| --- | --- | --- | --- |
| A01 | 一句要求只有用户能决定的事采用默认值，又引用找不到的始终暂停清单。容易越权或无故停工。 | [工作方法](../../../../../../../skills/dev/dev-workflow/references/operating-method.md) 第 13 行与[项目共通约束](../../../../../../../AGENTS.md) | 分开可观察事实、可逆实现、专属取舍和指定门禁。 |
| A02 | UI 交付指向旧部署名。 | [安装迁移](../../../../../../../docs/usage/installation.md) 第 168 行、[PR 入口](../../../../../../../skills/dev/dev-pr/SKILL.md)、[部署入口](../../../../../../../skills/ops/ops-deploy/SKILL.md) | 授权合并走 dev-pr。授权部署走 ops-deploy。 |
| A03、B03 | 主入口要求合并同根因问题并在各轴排序，参考的汇总步骤却禁止合并或重排，还假定接收者无法访问基线。 | [审查入口](../../../../../../../skills/dev/dev-review/SKILL.md) 第 60、66 行与[双轴方法](../../../../../../../skills/dev/dev-review/references/two-axis-review.md) 第 73、88 行 | 各轴内部合并相同根因的问题，跨轴互相引用。审查者能读到同一版时给路径，否则交付必要全文。 |
| A04、B02 | 两个目录链接漏写 dev。分诊要求读相关决定，参考要求读全部。 | [范围决定](../../../../../../../skills/dev/dev-intake/references/scope-boundaries.md) 第 7、8、77、79、91 行与[分诊方法](../../../../../../../skills/dev/dev-intake/references/requirement-triage.md) 第 78 行 | 修标题链接。按概念与别名查找，覆盖不能确认时扩大范围。 |
| A05、A06 | 查询与归并用同一流程，刷新容易遗漏采集策略变化。 | [站点命令](../../../../../../../skills/home/home-website/assets/website/scripts/site.mjs) 第 105–112、179–186 行、[明细过滤](../../../../../../../skills/home/home-website/assets/website/scripts/activity.mjs) 第 90–92 行、[贡献者约定](../../../../../../../skills/home/home-website/references/contributors.md) 第 39–40、72 行 | 页面和公开数据可回答明细问题。audit 只补充覆盖信息。identities 含私有身份。重新激活用于采集，refresh 用保存数据重建。 |
| A07 | 界面把任意恢复都放进部署。 | [部署](../../../../../../../skills/ops/ops-deploy/SKILL.md)和[恢复](../../../../../../../skills/ops/ops-recover/SKILL.md)各自的 description | 按制品及生效配置是否变化分流。 |
| A08–A11 | 单查时区被要求先找订阅。两个系统清理分支把其他平台示例误写成不属于本技能。 | [地区方法](../../../../../../../skills/system/system-clash-proxy-config/references/locale-workflow.md)、[平台分流](../../../../../../../skills/system/system-cleanup/references/platforms.md) | 查询按主机和所需字段处理。清理按目标平台选分支，观察进程转 system-inspect。 |
| A12–A15 | 概览、安装、编写和文档导航对补选依赖、持久化与发布记录约定表述不全。 | [withInstallDependencies](../../../../../../../install.mjs) 第 84–87 行、[确认清单](../../../../../../../cli.mjs) 第 51–57 行、[planPersistence](../../../../../../../scripts/init-persistence.mjs) 第 58–83 行及[发布记录](../../../../../../../docs/maintenance/release.md) | 在用户做决定处写例外，在架构说明保留职责和权威指针。 |
| B01、B04 | 项目指令与默认流程缺少明确优先关系，Home 描述把重复读入口当作触发条件。 | [根规则](../../../../../../../AGENTS.md) 第 20 行、[Home 协调](../../../../../../../skills/home/home-workflow/SKILL.md) 第 3、14 行和[定位](../../../../../../../skills/home/home-route/SKILL.md) | 明确本次指令的优先范围，入口读取与实际目标核验分开。 |
| B05–B08 | 规则体检、指令变体评估、既定指标优化、能力上限探索容易选错或找不到。 | [体检方法](../../../../../../../skills/dev/dev-guardrails/references/instruction-audit.md)、[审查](../../../../../../../skills/dev/dev-review/SKILL.md)、[上限探索](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-breakthrough/SKILL.md)、[性能测量](../../../../../../../skills/dev/dev-benchmark/SKILL.md) | 在工作流、交接表与选择器写明意图和交付差异，沿用已有方法。 |

[第一批草案](proposals/01-corrections.md)和[第二批草案](proposals/02-routing.md)按最终候选去重共 140,263 → 141,527 字节。增加的文字主要用于说明分流、授权和失败处理。文件大小变化不能证明模型负担或速度变化。

## 保留与未命中

- 在检索范围内未发现可直接迁移的 `gpt-6.2-astra`、`ultrafast`、`service_tier` 或强制 Pro mode。Herdr 的模型与推理选项由用户指定。不能据模板推定某个宿主的版本、权限或媒体支持。
- [成片检查](../../../../../../../skills/dev/dev-status-video/references/status-video.md)第 23–27 行的抽帧、字幕校验和停留时间计算验证实际交付，保留。未发现需要统一移除的媒体预处理规定。
- [入口预算](../../../../../../../scripts/check-skill-quality.mjs)按正文统计。Herdr 与 Core 分别约 11,285、7,597 个非空白字符，低于 12,000 的上限。Core 单文件设计有[历史验收](../refactor_2026-11-23-herdr-core-inline/verification.md)，不为统一目录形态拆开它。
- [提交前](../../../../../../../.githooks/pre-commit)与[推送前](../../../../../../../.githooks/pre-push)脚本分派不同检查。仓库已按改动风险区别验证，保留门禁。这里仅核对脚本内容，没有认定所有宿主已启用这些钩子。
- 执行命令、失败处理和恢复次序如有实质意义，保留在责任方法。只有重复读、误导分流或未经证实的限制才进入候选。偏好用语和较大权限变动见[决策记录](decisions.md)。

## 安装偏差

以下比较同名技能的普通文件相对路径集合和字节。缺装可能是选择安装的结果。差异本身无法证明版本新旧或允许覆盖。`项目` 指 skills-hub，`Home` 指它所在的管理工作区。符号链接不计作第二份技能。

| 位置 | 同名已装 / 源码 | 有差异的包 | 其中入口有差异 | 兼容入口实际指向本体 |
| --- | ---: | ---: | ---: | ---: |
| 项目 dev | 42 / 43 | 24 | 11 | 0 / 42 |
| 项目 system | 2 / 5 | 1 | 1 | 0 / 2 |
| Home home | 11 / 11 | 5 | 5 | 9 / 11 |
| Home ops | 10 / 10 | 3 | 2 | 9 / 10 |
| Home system | 4 / 5 | 3 | 2 | 4 / 4 |

- 项目 dev 未装 `dev-breakthrough`。已装 `dev-guardrails` 缺少当前体检方法。项目没有发现 `.claude/skills/`，先核实宿主是否需要此兼容目录。本地未跟踪的 `.agents/skills/system-herdr/` 单独保护。
- Home 的 `home-website` 有 22 个普通文件路径或内容差异。`ops-runbook` 旧示例名为 `assets/ops-example-shared-health/SKILL.md`，可能作为独立技能被发现，源码已用 `SKILL.example.md`。另有 `system-proxy` 和 `system-clash-tun-egress` 两个当前源码目录不存在的名称。保留旧入口，待迁移范围确认。
- Home 缺少与 `home-project-changelog`、`home-website`、`ops-deploy` 对应的兼容入口。先查宿主是否使用兼容入口，仅对实际选定目标演练。兼容入口存在也不能证明技能实际被加载。
- 对比[本地笔记导航](../../../../notes/AGENTS.md)与[模板](../../../../../../../scripts/persistence/notes.md)、[本地归档导航](../../../AGENTS.md)与[模板](../../../../../../../scripts/persistence/archive.md)，前者各有指向 `index.md` 的项目定制行。重装 dev 可能重写这两处导航。覆盖预览必须包括持久化和忽略项。

参阅[副本核查](tasks/09-copy-review.md)和[可选同步](tasks/10-copy-sync.md)。以上只说明快照差异，没有对任何工作区执行安装。
