# 03 同步开发文档、方法归属与子系统索引

规格：承接 [spec.md](../spec.md) 的 R3。
共享上下文：[plan.md](../plan.md) 的唯一归属表与触发门槛约定。
影响关系：对齐对外开发指南、方法归属表和本仓长期导航索引；保留 `#新功能开工前看什么` 锚点，避免破坏内部与跨文档链接。
交付：`docs/development/workflow.md`、`docs/development/method-ownership.md` 与 `.agents/skills-hub/dev/notes/subsystems/AGENTS.md` 与修订后的纯通用技能体系完全一致，无订单/缓存/切换清屏等硬编码示例，且指针全部有效。
直接依赖：[01 重写核心方法正文](01-generalize-methods.md) 与 [02 收口跨技能入口复读](02-dedup-skill-entries.md) 定稿后的锚点、唯一归属与触发口径。
边界：仅修改 `docs/development/` 相关指南与 `.agents/skills-hub/dev/notes/subsystems/AGENTS.md`；不改 `skills/`（归票 01、02、04）和 `.agents/skills/`（归票 05）。
可选导航（观察于 `78e771dc`，实施前复核）：
- `docs/development/workflow.md`（`### 新功能开工前看什么` 及后续引用）
- `docs/development/method-ownership.md`
- `.agents/skills-hub/dev/notes/subsystems/AGENTS.md`

## 实施要点

1. **`docs/development/workflow.md`（「新功能开工前看什么」）**：
   - 保留 `### 新功能开工前看什么` 锚点，但去掉“以‘订单页返回太慢，考虑缓存’为例”的业务引导与表中的“切换时清屏、撤权拒绝、缓存故障直读、页面直连缓存、闪现、空白页”等特化措辞。
   - 改写为面向所有类型新行为的通用 5 问审核表（目标与反例、写入边界与失败恢复图、依赖与大任务双人复核、职责驱动而非预列文件、架构 Lint 与真实集成/完整状态迁移验证），并体现“仅对跨边界/权限/并发/失败恢复新行为要求画图，小需求与普通缺陷不加仪式”的规模分级原则。
2. **`docs/development/method-ownership.md`**：
   - 复核 `dev-spec`、`dev-architecture`、`dev-guardrails`、`dev-review`、`dev-tdd` 在职责表中的归属描述，与票据 01、02 的唯一归属表严格对齐，不出现重叠职责或过宽的画图要求。
3. **`.agents/skills-hub/dev/notes/subsystems/AGENTS.md`**：
   - 更新首条指针表述，使之与修订后的“高风险跨边界新行为核对目标与图”“只凭已有材料核验发布归属”口径一致，核验所有相对链接有效。

## 验收

- [x] `docs/development/workflow.md` 的「新功能开工前看什么」节不再出现“订单页”“考虑缓存”“清屏”“页面直连缓存”“闪现”“空白页”等特化示例词，且保留 `#新功能开工前看什么` 锚点。
- [x] `docs/development/workflow.md`、`docs/development/method-ownership.md` 与 `.agents/skills-hub/dev/notes/subsystems/AGENTS.md` 描述的画图门槛、双人复核归属、测试边界归属与 `skills/` 正文零矛盾。
- [x] 运行 `npm run check`，全部文档链接与锚点校验通过。

## 验证入口

在仓库根执行：
- `rg -n "订单页|考虑缓存|清屏|页面直连缓存|闪现|空白页" docs/development/workflow.md docs/development/method-ownership.md .agents/skills-hub/dev/notes/subsystems/AGENTS.md`（预期无命中）
- `npm run check`（预期全部通过）
