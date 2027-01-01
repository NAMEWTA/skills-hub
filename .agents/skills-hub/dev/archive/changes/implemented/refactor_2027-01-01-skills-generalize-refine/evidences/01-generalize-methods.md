# 01 核心方法正文去示例与泛化验收

2027-01-01，基于基线 `78e771dc` 完成 5 份方法归属正文与 `docs/operations/validation.md` 的纯通用重构。

## 实际变更

- `skills/dev/dev-architecture/references/reviewable-design.md`：标题改为 `# 用架构图与流程图审核设计`，删除全部订单页缓存、30 秒 TTL、100 项 LRU、切换组织 A1/B2/A3 示例和业务 Mermaid，重构为通用的触发门槛、架构图/流程图必审项、缓存与异步退路和三类反例破坏测试。
- `skills/dev/dev-guardrails/references/architecture-lint.md`：标题改为 `# 架构 Lint 与分层边界检查`，删除订单页直连 `@orders/private-cache` 与具体 ESLint 订单代码块，提炼为通用防护阶梯、正反例与静态盲区对照表及存量治理与退役规则。
- `skills/dev/dev-guardrails/references/behavior-tests.md`：重写「先选择能看见错误的边界」，删除 A/B 切换组织、付款超时等业务案例，提炼为真实集成、端到端完整状态迁移、单测补独有风险和最小替身四条纯原则。
- `skills/dev/dev-review/references/plan-cross-review.md`：删除页面清屏与服务缓存示例段，保留纯通用背靠背双人复核、反例裁决、前提重审与单人缺口规则。
- `skills/ops/ops-inspect/references/inspection-method.md` 与 `docs/operations/validation.md`：保留 `#只凭已有材料核验发布` 锚点，删除 A1/B2、切换组织前 A 可见与 A 行等示例，改为通用四维发布核验归属矩阵。

## 验证结果

- 关键词残留扫描（`订单|@orders|A1|B2|切换组织|清屏|闪现|30 秒|100 项|付款超时`）：在全部 5 份方法正文与 `docs/operations/` 下均 **0 命中**。
- `npm run check`：通过（95 个技能、3 条提示词、1,201 份 Markdown、3,631 个本地链接，0 错误）。
