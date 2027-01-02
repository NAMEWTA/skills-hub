# 04 升级 agents-dispatch 多 Agent 编排方法与入口

规格：[S5 `agents-dispatch` 多 Agent 编排方法升级](../spec.md#s5-agents-dispatch-多-agent-编排方法升级)；编排状态流转与机制见 [design.md 第 2 节](../design.md#2-编排与-6-状态流转流程图) 与 [decisions.md D6](../decisions.md#d6-对-potetonoodle-的吸收与拒绝边界)。
共享上下文：[spec.md](../spec.md)、[design.md](../design.md)。
影响关系：升级 `agents-dispatch` 编排方法论、通道能力核对矩阵、入口路由与 UI 元数据，使其与 02 的团队契约（自治档位、权限与隔离、熔断阈值）及 03 的持久化契约（极简 YAML、`session_id`、6 状态、写工作区互斥、`blocking`、`dispatch.mjs`）完全对齐。
交付：升级后的 `skills/agents/agents-dispatch/{SKILL.md,agents/openai.yaml,references/{dispatch,delivery,host-resources}.md,assets/environment.md}`，通过入口预算、单装可达性与零出处校验。
直接依赖：[03](03-dispatch-schema-and-cli.md) 的新版持久化模板、`persistence.md` 与 `scripts/dispatch.mjs` 接口（确认最终子命令名、字段名与状态名）；如 02 已调整 `team.md` frontmatter 字段名，同样核对 [02](02-team-setup-upgrade.md) 的最终字段一致。
边界：仅写入 `skills/agents/agents-dispatch/{SKILL.md,agents/openai.yaml,references/{dispatch,delivery,host-resources}.md,assets/environment.md}`。保持单装独立（不假设 `agents-team-setup` 已安装、不链接其文件），禁止任何外域路径、上游名称或外链，严守 `SKILL.md` ≤500 行与 ≤12,000 非空白字符预算。
可选导航：以 `ae22945e` 为基线，核对 [skills/agents/agents-dispatch/SKILL.md](../../../../../../../../skills/agents/agents-dispatch/SKILL.md)、[references/dispatch.md](../../../../../../../../skills/agents/agents-dispatch/references/dispatch.md)、[references/delivery.md](../../../../../../../../skills/agents/agents-dispatch/references/delivery.md)、[references/host-resources.md](../../../../../../../../skills/agents/agents-dispatch/references/host-resources.md) 与 [agents/openai.yaml](../../../../../../../../skills/agents/agents-dispatch/agents/openai.yaml)。

## 实施要点

1. 升级 `references/dispatch.md`：
   - **委派经济学与成本决策矩阵**：清晰对比“主会话自做（单项/强耦合）”vs“轻量 Subagent 一次交回（少量独立读写）”vs“正式建档多波次编排（多切片、盲审隔离、跨中断恢复）”，强调上下文前载（避免执行者 3–5 轮重复摸索）与主上下文保护（大日志/原始输出进 `temp/skills-hub/agents/<topic>/`，只交回摘要与索引）。
   - **单批次聚焦与阶段/波次门禁流水线**：优先完成当前就绪波次再开新批；写明合入前强制门禁原则（“在实施后排了审查”不等于“合入前已审过”，必须由负责人在合入动作前核对 `blocking: false` 与实证）；区分 `manual` / `supervised` / `auto` 自治档位在开派、合入与外发三道门的行为差异。
   - **失败熔断与分级复验**：同一切片连续返工/阻断达到 `retry_budget`（由 `dispatch.mjs status` 告警）时，强制停止盲目全量扇出验证，转入根因诊断、范围澄清、顾问咨询或升级用户；局部修复先定向复验受影响轴，候选稳定后再跑全量多轴盲审。
   - **外部工作区漂移核验**：整合或合入执行者产物前，复查当前工作区 `HEAD` / 受管清单摘要，发生未预期外部改动时停批核对差异，防止旧基线产物覆盖新提交。
   - **会话选择更新**：结合 `session_id` 与 `ephemeral:<dispatch_id>`，明确只有支持持久会话的通道才能续派，一次性通道禁止冒充续派。
2. 升级 `references/delivery.md`：
   - 新增**通道能力核对矩阵（Channel Capability Contract）**：在执行前逐项核实选定通道的 5 项能力——工作目录绑定、强制只读沙箱 vs 提示约定、持久会话续派 vs `ephemeral:` 一次性调用、中途引导/主动停写、完成信号与存活探测。
   - 保持跨项目与多层再派遣规则，同步用词到 `session_id`、终态 `rejected`、`blocking` 与 `dispatch.mjs status`。
3. 核对 `references/host-resources.md` 与 `assets/environment.md`：
   - 保持完整容量计算与有界校准方法不变，仅同步衔接点（例如明确资源采样原件归 `temp/skills-hub/agents/` 而非堆进 `topic.md`，以及 `dispatch.mjs status` 只展示逻辑会话占位、真实硬件余量仍按主机资源核对）。
4. 精炼 `SKILL.md` 与 `agents/openai.yaml`：
   - `SKILL.md` 按任务表清晰指向 `host-resources.md`、`dispatch.md`、`delivery.md`、`persistence.md`、4 份 YAML 模板与 `scripts/dispatch.mjs`（确保包内所有 `.md` 均可从 `SKILL.md` 沿本地链接到达）。
   - 同步 `agents/openai.yaml` 的简述与默认提示，点名 `$agents-dispatch`。

## 验收

- [x] `node scripts/check-skill-quality.mjs --report` 显示 `agents-dispatch/SKILL.md` 符合 ≤500 行、≤12,000 非空白字符预算。
- [x] `node scripts/validate.mjs` 对 `skills/agents/agents-dispatch/` 零报错：全部包内 `.md` 可从 `SKILL.md` 可达，无旧 `check-dispatch.mjs` 死链，无上游出处名或外链，`openai.yaml` 点名 `$agents-dispatch`。
- [x] `node scripts/check-persistence-roots.mjs` 零报错（无跨域路径）。
- [x] 逐条核对设计要点：`dispatch.md`、`delivery.md` 与 `SKILL.md` 完整覆盖委派成本矩阵、自治档位三道门、合入前阻断门禁、熔断与分级复验、外部工作区漂移校验、通道能力契约与 `ephemeral:` 边界，且不依赖 `agents-team-setup` 已安装。

## 验证入口

- `node scripts/check-skill-quality.mjs --report`
- `node scripts/validate.mjs`
- `node scripts/check-persistence-roots.mjs`
