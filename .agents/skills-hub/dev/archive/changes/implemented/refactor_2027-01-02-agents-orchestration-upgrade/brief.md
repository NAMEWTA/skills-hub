# 需求简报：Agents 领域编排体系重构、YAML 元数据与 Noodle 上游材料跟踪

- Change 目录：`.agents/skills-hub/dev/changes/2027-01-02-agents-orchestration-upgrade/`
- 创建日期：2027-01-02
- 现状基线：`ae22945e`（`@namewta/skills-hub` `v0.1.106`），`poteto/noodle` 固定提交 `82d2921c52370f23f29086de81ccfb600939c037`（MIT）
- 当前阶段：规划与文档完善（仅产出本 Change 规划文档，不修改业务技能、材料树、脚本、测试或外部状态）

## 用户原始诉求

1. **元数据改用标准 Markdown YAML Frontmatter**：当前 [report.md](../../../../../../../skills/agents/agents-dispatch/assets/report.md) 与 [task.md](../../../../../../../skills/agents/agents-dispatch/assets/task.md) 等模板使用 `- key = value` 列表行记录元数据，应改为 Markdown 标准的 YAML frontmatter 格式。
2. **结合实战项目厘清 `manifest.tsv` 与 `session_ref`**：对照真实项目 `C:\Data\01-Code\yanbench\.agents\skills-hub\agents\dispatch` 中的 `.tsv` 案例，解释 `session_ref` 字段的含义，并评估 `manifest.tsv` 字段是否合理、有无冗余或缺失。
3. **在 `materials/` 正式跟踪 `poteto/noodle`**：当前 `agents` 领域参考了 `https://github.com/poteto/noodle`，应按本仓 `materials/` 规范进行正式快照、中文对照、清单与许可跟踪（而不只是在 `materials/methods.md` 留一段非同步笔记）。
4. **全面审计并规划 `skills/agents/` 的重构与增强**：系统核查 [skills/agents/](../../../../../../../skills/agents) 下的 `agents-team-setup` 与 `agents-dispatch`，规划需要提升、优化、重构与调整的能力，以更好地创建 Agent 团队并完成多 Agent 编排（Orchestrate agents）。

## 现状核查与真实证据

### 1. 当前 `skills/agents/` 结构与能力边界（基线 `ae22945e`）

`skills/agents/` 包含两个可单装技能：

- [agents-team-setup](../../../../../../../skills/agents/agents-team-setup/SKILL.md)：管理 `.agents/skills-hub/agents/team/<team_name>.md`，含 `assets/team.md`、`references/configure-team.md`、`references/team-examples.md`、`scripts/team.mjs`。
- [agents-dispatch](../../../../../../../skills/agents/agents-dispatch/SKILL.md)：负责分工推演、主机资源准入、派遣交接与正式记录 `.agents/skills-hub/agents/dispatch/<topic>/`，含 `assets/{topic,task,report,environment}.md`、`assets/manifest.tsv`、`references/{dispatch,delivery,persistence,host-resources}.md`、`scripts/check-dispatch.mjs`。

现状代码检查发现的结构性薄弱点：

- **解析脆弱**：`check-dispatch.mjs` 依赖 `text.split(/^## /m, 1)[0].matchAll(/^- ([a-z_]+) = (.+)$/gm)` 从正文抽取元数据；`team.mjs` 依赖正则 `^最大并行 Agent 数为\s*([1-9]\d*)` 从中文自然语言段落抽取并发上限。
- **结构检查与语义脱节**：`team.mjs` 逐字节强比对 `## 通用派遣规则` 模板，但无法检出“总额 2 且 Lead 全程在场却要求 2 名同时独立审查者”这类下限和冲突；角色表仅三列（`角色 | 并行人数 | 职责`），读写权限与隔离要求混在自然语言里。
- **工具能力过窄**：`agents-dispatch` 仅有 78 行的只读静态检查脚本 `check-dispatch.mjs`，没有任何实时状态汇聚（占用去重、剩余名额、重试次数、熔断预警）或安全原子写助手；全部编号分配、TSV 更新和任务单建档均依赖主会话手工拼接。

### 2. 真实项目 `yanbench` 实测暴露的问题

核对 `C:\Data\01-Code\yanbench\.agents\skills-hub\agents\`（1 份团队配置 `team/yanbench.md` + 10 个派遣主题，其中 `2027-01-01-yanbench-engineering-04` 达到 **120 次派遣**、`2027-01-01-yanbench-engineering-08` 20 次、`2027-01-01-yanbench-engineering-05` 16 次、`2027-01-02-yanbench-workbench-04` 9 次），发现以下具体痛点：

| 现象（真实位置） | 根因 | 对编排的实际危害 |
| --- | --- | --- |
| 几乎全部 200+ 行记录里 `worker_id` 与 `session_ref` 呈 1:1 镜像（如 `vault_host` + `/root/vault_host`、`range_fix` + `/root/range_fix`） | 强要求填两列，但 `check-dispatch.mjs` 实际仅用 `session_ref` 做并发去重；原生子代理无独立的“逻辑工位 + 句柄”两层 | 表头命名 `session_ref` 晦涩、字段冗余，无持久会话的一次性通道还容易被迫编造伪句柄 |
| `engineering-04/topic.md` 在 `17:08 UTC` 记下真实校验故障：`07–09` 报告 `BLOCKED` 且已停写退出，但登记下一轮 `11–13` 时 `check-dispatch.mjs` 返回 1（`重复在途派遣`） | `blocked` 既用于“暂停等待补信息（仍在途）”，又被拿来承接“已完成评审但退回候选（已终结）”；缺少独立的终态 `rejected` 与门禁阻断字段 `blocking` | 负责人被迫把 80+ 条正常完成并发现真实缺陷的盲审记录一律改成 `superseded`，混淆了“崩溃/废弃替代”与“有效评审退回” |
| `engineering-04/manifest.tsv` 共 120 行，看不出哪次接替哪次、每次交回结论是什么、对应哪版候选 | `manifest.tsv` 无 `result` 与 `predecessor` 列；前序关系只能散落在长篇正文里 | 超过 15 次派遣后难以从清单定位重试链和退回原因，复盘与恢复成本高 |
| `engineering-04` 对同一类规则连续跑了 **31 轮**复验与返工（`spec_a1`–`spec_a31`），每修一个局部点就全量再派 3 名全新盲审 | `agents-dispatch` 缺少**重试预算 / 失败熔断**与**定向复验 vs 全量盲审**的编排纪律 | 直到第 26 轮用户主动介入澄清范围（`09:02 UTC`）才收敛，造成大量重复上下文与 Token 消耗 |
| `engineering-04/topic.md` 膨胀至 **264 行 / 50+ KB**，每轮重复抄写相同主机配置、基线、模型和停写说明 | `topic.md` 无结构化头，也无只读状态摘要工具，负责人把每轮资源采样和波次状态全堆进 `topic.md` | 违背“上下文卫生”，续派或中断接手时主会话必须吞下大量过时流水账 |
| 仅 2 个 Change 在 `dispatch/` 下建出 **11 个主题目录**（按票据拆出 `engineering-03..08`、`workbench-00..04`），但原规范未说明何时建新目录、何时复用旧目录 | `persistence.md` 仅写“一个主题一份清单”，缺少主题目录与 Change/交付批次的划分边界和跨活跃主题占用核对机制 | 使用者难以判断同一 Change 该建 1 个还是多个目录，多主题并行时容易各自以为占满团队额度 |
| `engineering-04/topic.md` `08:59 UTC` 出现外部进程在验证途中提交并推送，改变了工作区 `HEAD` | 现有交接方法只核对单次派遣基线，未定义整合前的外部工作区漂移校验流程 | 容易把基于旧基线生成的产物误整合到已变化的主树 |

### 3. 上游 `poteto/noodle` 核查事实

直接检视 `https://github.com/poteto/noodle.git` 当前 `HEAD`（`82d2921c52370f23f29086de81ccfb600939c037`，与 [materials/methods.md](../../../../../../../materials/methods.md#从技能选择到会话派遣) 2026-12-30 记录一致，仓库根 `LICENSE` 为 MIT，Copyright (c) 2026 Lauren Tan）：

- **当前未纳入 `materials/manifest.tsv`**：仅在 `materials/methods.md` 有研究笔记，未保存固定快照、中文对照和 `runtime_paths` 映射，也未在 `licenses/` 与 `THIRD_PARTY_NOTICES.md` 登记。
- **整仓跟踪的技术约束**：仓库根目录共 1,200+ 文件，且 `.claude/agents`、`.claude/hooks`、`.claude/skills` 三个路径为 Git 符号链接（mode `120000`），而本仓 `scripts/validate-materials.mjs` 与 `scripts/sync-materials.mjs` 明确禁止符号链接；`.agents/skills/` 中另含 60+ 份与多 Agent 编排无关的第三方技能（如 `react-best-practices` 49 份、`skill-creator` 7 份等）。
- **高价值编排核心子树**：`poteto/noodle` 与 `agents` 编排直接相关的纯 MIT 内容集中在 6 个无符号链接的纯 Markdown 目录，共计 36 个文件（详见 [design.md](design.md) 与 [decisions.md](decisions.md#d4-potetonoodle-在-materials-的跟踪粒度)）。
- **值得吸收 vs 明确拒绝的机制**：值得吸收的是**信任旋钮（`manual`/`supervised`/`auto`）**、**阶段/波次流水线与默认阻断门禁（`blocking: true`）**、**委派成本经济学与上下文窗口保护**、**失败熔断（2+ 次失败降级/拆解/升级）**、**运行时能力契约（`rtcap`）**、**只读态势简报（Mise 视图）**与**共享状态串行化**；应继续拒绝的是 Go 常驻守护循环、`SKILL.md` 新增 `schedule:` 字段、自动 `bypassPermissions`、自动强杀/自动合并及硬编码模型表。

## 预期交付范围与边界

- **本轮只交付规划文档**：本 Change 目录下的 `brief.md`、`decisions.md`、`design.md`、`spec.md`、`tasks/01..07*.md`、`plan.md`。不修改任何运行技能、材料、测试、脚本或外部状态，不预建 `evidences/` 或 `evidence.md`。
- **实施阶段范围**（待用户审核确认后推进）：
  1. 在 `materials/` 按规范收录并翻译跟踪 `poteto/noodle` 核心编排材料，补齐许可与第三方声明。
  2. 将 `agents` 域全部持久化 Markdown 模板升级为标准 YAML frontmatter，并重构 `manifest.tsv`（厘清并演进 `session_ref` → `session_id`、精简冗余、补足终态与前驱链）。
  3. 升级 `agents-team-setup` 与 `agents-dispatch` 的方法论、模板与确定性 Node.js CLI（`team.mjs` 与 `dispatch.mjs`），保持双包单装独立、零跨域路径引用、零外部依赖与无 Node.js 手工降级能力。
  4. 同步领域导航、文档、子系统知识、自用副本与全仓回归测试。
