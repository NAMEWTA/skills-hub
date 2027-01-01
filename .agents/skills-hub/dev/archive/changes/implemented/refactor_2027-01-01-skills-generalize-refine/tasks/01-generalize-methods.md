# 01 重写核心方法正文：彻底去示例并全泛化

规格：承接 [spec.md](../spec.md) 的 R1 与「核心决定与唯一归属矩阵」。
共享上下文：[plan.md](../plan.md) 的唯一归属约定与锚点兼容要求。
影响关系：重构 5 个方法归属正文（含运维发布模板与对应 `docs/operations/` 引用）。文件名和对外锚点 `#只凭已有材料核验发布` 保持不变，下游消费者（票据 02、03）依赖本票定稿后的纯通用术语和结构。
交付：五份核心方法参考正文全部脱离订单页缓存、切换组织、A1/B2 混版等具体业务示例，成为面向任意技术栈与业务形态的纯通用判定规范。
直接依赖：无。
边界：只改五份核心方法归属文档及其直接配套的运维发布模板/文档（`ops-deploy/assets/release.md`、`docs/operations/`）；不改各技能 `SKILL.md` 的跨入口精简（归票 02），不改 `docs/development/`（归票 03），不改 `.agents/skills/` 副本（归票 05）。
可选导航（观察于 `78e771dc`，实施前复核）：
- `skills/dev/dev-architecture/references/reviewable-design.md`
- `skills/dev/dev-guardrails/references/architecture-lint.md`
- `skills/dev/dev-guardrails/references/behavior-tests.md`
- `skills/dev/dev-review/references/plan-cross-review.md`
- `skills/ops/ops-inspect/references/inspection-method.md`、`skills/ops/ops-deploy/assets/release.md`、`docs/operations/validation.md`、`docs/operations/overview.md`、`docs/operations/method-ownership.md`

## 实施要点

1. **`reviewable-design.md`**：
   - 将 H1 改为通用标题（如 `# 用架构图与流程图审核设计`）。
   - 删除全篇订单页缓存、30 秒 TTL、100 项 LRU、切换组织 A1/B2/A3、业务 Mermaid 图与业务时序表。
   - 改为纯通用审核清单：
     - **何时需要画图**：明确仅在涉及跨模块数据流、写入归属、权限隔离、异步并发或失败恢复的新行为时要求，不适用于简单局部改动。
     - **架构图必审项**：权威数据源、唯一写入者、信任边界、禁止绕行的访问路径、可选/可降级依赖的虚实区分，以及不渲染图形时正文须可独立推演。
     - **流程图必审项**：触发入口、权限/前提校验、正常路径、拒绝/降级/重试/恢复终态，以及并发或乱序响应的代次/版本仲裁条件。
     - **缓存与异步状态退路**：何时允许使用、隔离键组成、失效与回填一致性、关闭/故障时的直连或降级条件、不可证明收益或隔离时保留直通。
     - **反例挑战法**：用“删去关键校验边”“把过期/失败分支改接命中”“制造乱序到达或途中撤权”三类通用破坏测试检验设计图是否能自证拒绝错误写入。
2. **`architecture-lint.md`**：
   - 将 H1 改为通用标题（如 `# 架构 Lint 与分层边界检查`）。
   - 删除订单页直连 `@orders/private-cache` 示例与具体 ESLint 订单代码块。
   - 保留并提炼纯通用方法：
     - **防护阶梯**：先收紧公开导出、包边界与类型可见性 → 再复用项目已有依赖/导入限制规则 → 仅在越界可稳定复现且既有约束无法表达时才引入自定义依赖图解析器。
     - **三类通用验证对照表**：直接越界依赖（阻断并指出允许入口）、合规分层调用（放行）、经别名/再导出/动态路径的静态盲区（标明静态规则覆盖边界，将运行时行为交真实集成验证）。
     - **规则治理**：存量命中审计与收窄范围策略、例外的最小放行与到期/退出条件、误报补对照而非整条关闭、上游边界升级后的规则退役。
3. **`behavior-tests.md`（「先选择能看见错误的边界」节）**：
   - 删除“先让 A 可见、接受切换后延迟 B、切回有权限的 A”“两个进程写临时文件”“模拟付款超时”等具体场景叙事。
   - 提炼为四条纯通用边界原则：
     - **真实集成为主**：穿过公开入口、真实模块、协议与隔离同类存储，核实事务、时钟、并发和权限与目标环境的语义差异。
     - **关键旅程端到端**：覆盖跨进程、页面或外部边界的完整状态迁移（触发前合法基线 → 处理中过渡态 → 终态可用性 → 迟到或并发事件到达后的稳定性），不只检查末帧或空白结果。
     - **单测补独有风险**：只覆盖上层难以稳定命中的边界阈值、纯算法或特定故障分支；替换前确认替代检查能抓同错。
     - **最小边界替身**：真实隔离依赖与授权沙箱均不可用时才替换最外层单步，记录协议依据、未证明范围与复验入口。
4. **`plan-cross-review.md`**：
   - 删除具体“页面清屏与服务缓存”“失去可信权限版本”示例段，保留纯通用的：适用门槛（跨模块迁移、权限变化、难回退或共享关键约束；普通修复不默认启用）、同版冻结全案、背靠背双人独立审查、反例裁决（不按票数）、假设失效时按影响面重审、单人环境标明缺口与待审边界。
5. **`ops-inspect/references/inspection-method.md`（保留 `#只凭已有材料核验发布` 锚点）及关联运维文件**：
   - 删除 `A1`、`B2`、`切换组织前 A 可见`、`A 行`、`A 的迟到响应` 等业务示例。
   - 重构为通用四维核验矩阵：
     - 目标已运行新版本且健康检查通过，但业务成功回执来自旧版本 → 仅确认部署生效与该项健康，不能推出新版本业务成功；
     - 仅有终态/末帧快照或缺少操作前基线 → 仅确认该时点表象，不能推出过程无异常或目标状态可持续操作；
     - 失败记录命中目标路径，但缺少同条件旧版基线 → 确认当前路径失败，不能判定缺陷引入版本；
     - 恢复/回滚作业执行完成 → 仅确认恢复动作已运行，不能推出目标版本已切回或原故障已消除，须在同目标、原失败路径、恢复后版本上复验通过。
   - 同步精简 `ops-deploy/assets/release.md`、`docs/operations/validation.md`（去掉“仅有末帧或切换前态缺失”这类前端绑定措辞，改为“仅有瞬时/终态记录或缺少前置基线”）。

## 验收

- [x] 用关键词扫描 5 份方法正文及修改后的 `docs/operations/`：不出现 `订单`、`@orders`、`A1`、`B2`、`切换组织`、`清屏`、`闪现`、`30 秒`、`100 项`、`付款超时` 等具体业务示例词（合法对照：通用术语如“隔离键”“迟到响应”“合法对照”“静态盲区”仍完整保留）。
- [x] `reviewable-design.md` 与 `architecture-lint.md` 标题均为通用工程方法名，且原文件名与 `#只凭已有材料核验发布` 锚点保持不变。
- [x] 独立通读五份正文，在完全不读 `.agents/skills-hub/dev/changes/` 的前提下，均可直接指导后端 API、CLI、数据迁移、队列任务与前端场景的设计、Lint、测试、复核与发布核验。
- [x] 运行 `npm run check`，Markdown 与本地链接检查零错误。

## 验证入口

在仓库根执行：
- `rg -n "订单|@orders|A1|B2|切换组织|清屏|闪现|30 秒|100 项|付款超时" skills/dev/dev-architecture/references/reviewable-design.md skills/dev/dev-guardrails/references/architecture-lint.md skills/dev/dev-guardrails/references/behavior-tests.md skills/dev/dev-review/references/plan-cross-review.md skills/ops/ops-inspect/references/inspection-method.md docs/operations/`（预期无命中）
- `npm run check`（预期全部通过）
