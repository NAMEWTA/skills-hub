# 02 跨技能入口收口、画图门槛收窄与长段拆解验收

2027-01-01，基于票据 01 定稿的唯一归属口径，完成 10 个技能入口与配套参考的收口与去特化重构。

## 实际变更

- **收口三组复读为 1 句轻指针**：`dev-workflow`、`dev-plan`（`SKILL.md` 与 `plan-review.md`、`multiphase-plan.md`）、`dev-build`（`SKILL.md`）、`dev-tdd`（`SKILL.md` 与 `bug-regression-tdd.md`）、`dev-verify`（`SKILL.md`）、`tools-playbook/assets/examples/development.md` 中的双人计划复核与测试分层长段均压为 1 句条件跳转，完整细则唯一归属 `dev-review/references/plan-cross-review.md` 与 `dev-guardrails/references/behavior-tests.md`。
- **收窄画图触发门槛**：统一限定为“涉及跨边界、权限、并发或失败恢复的新行为”，局部小功能与既有契约缺陷不强制画图。
- **清除特化偏置与本轮业务示例**：移除 `dev-architecture/SKILL.md` 的“设计缓存”、`dev-guardrails/SKILL.md` 的“页面越层”、`dev-verify/SKILL.md` 的“切换类场景/闪现”；泛化 `dev-spec`、`dev-architecture/references/rationale-template.md` 与 `dependency-design.md` 中的具体厂商名（Postgres/PGLite/Stripe/Twilio）；清理 `dev-tdd/references/behavior-tests.md` 中 `v0.1.104` 新增的“下单 15 元、订单扣款”沙箱特化示例。
- **拆解入口文字墙**：拆分 `dev-build/SKILL.md` 与 `dev-tdd/SKILL.md` 混装多规则的长段；8 个受影响 `SKILL.md` 非空白字符总数净减少 106 字（其中 `dev-build` 减少 60 字、`dev-tdd` 减少 27 字、`dev-architecture` 减少 36 字）。

## 验证结果

- 复读与特化扫描（`单人时标明缺口|无法独立复核时标明缺口|设计缓存|仅末帧不能证明没有短暂闪现|页面越层`）：**0 命中**。
- 无条件要求“所有新功能必须画图”扫描：**0 命中**。
- `node --test tests/playbook.test.mjs`：**16/16 通过**（确认开发循环实施节按需指向 `dev-review` 的选装预检持续成立）。
- `npm run check`：**通过**（入口预算、95 技能、3 提示词、3,631 本地链接零错误）。
