# 02 收口跨技能入口复读、收窄画图门槛并拆解长段

规格：承接 [spec.md](../spec.md) 的 R2 与「核心决定与唯一归属矩阵」。
共享上下文：[plan.md](../plan.md) 的唯一归属表与精简约束；如用户在实施前对「待决问题」确认清零历史示例文件，按确认口径扩展处理。
影响关系：重构 10 个技能的入口 `SKILL.md`、`agents/openai.yaml` 及直接关联参考文件；直接消费者包含 `tests/playbook.test.mjs`（校验 `tools-playbook` 开发剧本“实施”节对 `dev-build` / `dev-review` 的按需引用）和仓库技能预算检查脚本。
交付：所有跨技能重复细则收口回唯一归属文档，入口只留 1 句条件跳转；画图门槛收窄为跨边界/权限/并发/失败恢复新行为；清除入口对“缓存/切换闪现”的特化偏置；拆解 `dev-tdd`、`dev-build` 中的密集长段。
直接依赖：[01 重写核心方法正文](01-generalize-methods.md) 定稿后的通用术语、触发条件与有效路径。
边界：仅修改 `skills/dev/` 与 `skills/tools/tools-playbook/` 下 `v0.1.104` 涉及的技能入口与配套参考；不改动 `docs/`（归票 03）、`dev-ui-motion`（归票 04）和 `.agents/skills/`（归票 05）。
可选导航（观察于 `78e771dc`，实施前复核）：
- `skills/dev/dev-workflow/`（`SKILL.md`、`references/workflow-routing.md`、`references/help/guide-design.md`）
- `skills/dev/dev-spec/`（`SKILL.md`、`agents/openai.yaml`、`references/spec-template.md`、`references/specification-method.md`、`references/implementation-brief.md`）
- `skills/dev/dev-architecture/`（`SKILL.md`、`agents/openai.yaml`、`references/architecture-method.md`、`references/rationale-template.md`、`references/dependency-design.md`、`references/design-review.md`）
- `skills/dev/dev-plan/`（`SKILL.md`、`references/multiphase-plan.md`、`references/plan-review.md`、`references/plan-template.md`、`references/vertical-slicing.md`、`references/task-examples.md`）
- `skills/dev/dev-build/`（`SKILL.md`、`references/implement-request.md`、`references/implement-task-graph.md`）
- `skills/dev/dev-tdd/`（`SKILL.md`、`references/bug-regression-tdd.md`、`references/test-doubles.md`、`references/behavior-tests.md`）
- `skills/dev/dev-review/`（`SKILL.md`、`agents/openai.yaml`）
- `skills/dev/dev-verify/SKILL.md`
- `skills/dev/dev-guardrails/`（`SKILL.md`、`agents/openai.yaml`、`references/recurring-corrections.md`）
- `skills/tools/tools-playbook/assets/examples/development.md`

## 实施要点

1. **收窄“架构图与流程图”触发条件（全局统一口径）**：
   - 凡涉及画图要求的地方（`dev-workflow`、`dev-spec`、`dev-architecture`、`dev-plan`、`dev-build`、`dev-tdd`、`tools-playbook`），统一限定为：**“涉及跨模块数据流、写入归属、权限隔离、异步并发或失败恢复的新行为，复用或补齐架构图与流程图”**。
   - 明确无此类复杂度的局部新功能与既有契约下的缺陷修复只需核对目标、反例与可观察验收，不强制画图。
2. **去除“缓存”与“页面切换闪现”入口特化**：
   - `dev-architecture/SKILL.md`：`description` 移除特化的“设计缓存”；第 46 行“涉及缓存时说明……”泛化为“涉及缓存、异步状态或外部依赖时，说明隔离键、失效/过期、并发仲裁与降级退路”。
   - `dev-architecture/references/rationale-template.md`、`dev-spec/SKILL.md`、`dev-spec/references/spec-template.md` 同步泛化，去掉单独强调缓存与特定字段的写法。
   - `dev-verify/SKILL.md` 第 28 行：去掉“切换类场景……仅末帧不能证明没有短暂闪现”，收束为 1 句通用原则（真实集成优先、关键旅程观察完整状态迁移与迟到响应，不以终态快照替代过程验证，详见 `dev-guardrails` 行为验证）。
   - `dev-guardrails/SKILL.md` 第 30 行：把“页面越层依赖、别名漏检与例外退役”改为通用的“越层依赖、静态盲区与规则退役”。
   - `dev-architecture/references/dependency-design.md`：去掉文中具体厂商名（Stripe、Twilio、PGLite 等按需检查——本轮新增段中若属于具体示例可改为泛称“外部支付/通知服务”“轻量替代引擎”，不破坏原有方法判断）。
3. **收口三组跨技能复读（入口最多留 1 句条件指针）**：
   - **双人计划交叉复核**：完整触发列表、背靠背规则、单人缺口与普通修复豁免仅保留在 `dev-review/references/plan-cross-review.md` 和 `dev-review/SKILL.md` 的简短入口；`dev-workflow`、`dev-plan`（`SKILL.md` 与 `plan-review.md`）、`dev-build`（`SKILL.md` 与 `implement-task-graph.md`）、`dev-tdd/SKILL.md`、`tools-playbook/assets/examples/development.md` 全部压缩为 **1 句条件指针**（例如：`涉及跨模块迁移、权限变更或共享关键约束时，开工前按 dev-review 核实同版计划复核结果。`）。
   - **测试分层策略**：`dev-build`、`dev-tdd`、`dev-verify`、`dev-plan/references/multiphase-plan.md`（消除同文件两处重复）与 `plan-review.md` 压缩为指向 `dev-guardrails` 行为验证的 1 句约束，不再反复复述“单测只补上层难以覆盖的独有风险”长段。
   - **目标先行与不预列改动文件**：在 `dev-spec`、`dev-plan` 保持清晰主规定，在 `dev-build`、`dev-tdd`、`tools-playbook` 合并精简，不重复讲同一套改名/定位规则。
4. **拆解入口文字墙**：
   - `skills/dev/dev-tdd/SKILL.md` 第 24 行（原 250+ 字混装单段）拆分为清晰的“常规切片入口”和“直接承接新行为的前置核对（短条目）”，单段不超过 120 字。
   - `skills/dev/dev-build/SKILL.md` 第 26 行与第 38 行精简拆分，消除与 `dev-spec` / `dev-review` 的整段重复。
   - `skills/dev/dev-tdd/references/behavior-tests.md`：按 `spec.md` 约定清理本轮第 19~21 行新增的“下单 15 元、订单扣款”具体沙箱示例（改为通用外部副作用断言与沙箱核对规则）；若用户在实施前明确要求清零该文件及 `task-examples.md` 中的历史示例，则一并重构。
5. **保持 `tools-playbook` 选装预检契约**：
   - `skills/tools/tools-playbook/assets/examples/development.md` 规划节与实施节各压成 1 句轻指针，其中实施节仍显式按需指向 `dev-review` 与 `dev-build`，保证 `tests/playbook.test.mjs` 的选装行为测试零退化。

## 验收

- [x] 全技能扫描“单人时标明缺口 / 只有单人时标明缺口 / 无法独立复核时标明缺口”与“普通修复直接回归 / 沿用短流程”：完整规则只保留在 `dev-review`（含 `plan-cross-review.md`），不再散落在 `dev-build`、`dev-tdd`、`dev-plan`、`dev-workflow`、`tools-playbook`。
- [x] 全技能扫描“架构图”和“流程图”：所有强制核对入口均带有“跨模块/写入归属/权限/异步并发/失败恢复”等风险限定，不存在无条件要求“所有新功能必须画图”的表述。
- [x] `dev-architecture/SKILL.md`、`dev-spec/SKILL.md`、`dev-verify/SKILL.md`、`dev-guardrails/SKILL.md` 不再包含“设计缓存”“页面越层”“仅末帧不能证明没有短暂闪现”等单一场景特化措辞。
- [x] `dev-build/SKILL.md` 与 `dev-tdd/SKILL.md` 改动段落均无超 120 字混装多主题的单段文字墙，且整体字符数净减少（拆段后单段精简，`dev-build` 减 60 字、`dev-tdd` 减 27 字）。
- [x] 运行 `node --test tests/playbook.test.mjs` 和 `npm run check` 全部通过，技能入口预算与本地链接零告警。

## 验证入口

在仓库根执行：
- `rg -n "单人时标明缺口|无法独立复核时标明缺口|设计缓存|仅末帧不能证明没有短暂闪现|页面越层" skills/`（预期：单人缺口仅在 `dev-review` 出现，后三项零命中）
- `node --test tests/playbook.test.mjs`（预期全部通过）
- `npm run check`（预期全部通过）
