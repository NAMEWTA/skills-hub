# 订单示例与字段参考

## extra_prompt

每个阶段上的可选字符串——用于补充说明*如何*处理该任务。它区别于 `prompt`（做什么）和 `rationale`（为什么调度）。

适用场景：
- 传递来自 `recent_history` 的失败上下文（例如：“上次尝试因未运行测试而失败——本次务必运行测试”）
- 提示执行者（cook）需要注意的依赖或前置条件
- 基于调度上下文给出实现路径约束建议

上限约 1000 字符（超出会被静默截断）。没有额外补充时留空即可。

## 多阶段订单

```json
{
  "orders": [
    {
      "id": "49",
      "title": "implement work orders redesign",
      "plan": ["plans/49-work-orders-redesign/overview"],
      "rationale": "foundation-before-feature: core infra needed by all other work",
      "stages": [
        {"do": "execute", "with": "codex", "model": "gpt-5.4", "runtime": "process"},
        {"do": "quality", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"},
        {"do": "reflect", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"}
      ]
    }
  ]
}
```

## 先规划订单（尚无计划）

规划阶段不填 `do`——避免加载 `execute` 技能，否则会与 `plan` 技能“规划后停止”的指令冲突。使用 `prompt` 直接描述规划任务。

```json
{
  "orders": [
    {
      "id": "97",
      "title": "adapter schema validator — plan",
      "rationale": "complex cross-cutting item without a plan; needs plan-first then adversarial review",
      "stages": [
        {"with": "claude", "model": "claude-opus-4-6", "runtime": "process",
         "prompt": "Plan backlog item #97: adapter schema validator. Use /plan to break it down into phases. Do not implement — planning only."},
        {"do": "adversarial-review", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"}
      ]
    }
  ]
}
```

## 包含辩论阶段的订单

```json
{
  "orders": [
    {
      "id": "52",
      "title": "design cache invalidation strategy",
      "rationale": "unresolved design question needs structured debate before implementation",
      "stages": [
        {"do": "debate", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"},
        {"do": "execute", "with": "codex", "model": "gpt-5.4", "runtime": "process"},
        {"do": "quality", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"}
      ]
    }
  ]
}
```

## 共享基础设施订单

```json
{
  "orders": [
    {
      "id": "infra-event-system",
      "title": "shared event types used by subagent-tracking and diffs-integration",
      "rationale": "foundation-before-feature: both plan 84 and plan 86 depend on shared event types",
      "stages": [
        {"do": "execute", "with": "codex", "model": "gpt-5.4", "runtime": "process",
         "extra_prompt": "Create shared event types in internal/event/ that both subagent-tracking and diffs-integration will consume. Keep scope narrow — only the shared interfaces, not plan-specific logic."},
        {"do": "quality", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"}
      ]
    }
  ]
}
```

## 同一计划中的并行阶段

一个订单，三个执行阶段。第 1 阶段串行（第 2、3 阶段依赖它的共享类型）。第 2、3 阶段触及彼此独立的包（`internal/adapter/` 与 `internal/ui/`），因此可以在同一订单中作为并行阶段运行。

```json
{
  "orders": [
    {
      "id": "84",
      "title": "plan 84: notifications",
      "plan": ["brain/plans/84-notifications/overview.md"],
      "rationale": "one-plan-at-a-time: highest-priority plan with remaining phases; phases 2+3 parallelized (independent packages)",
      "stages": [
        {"do": "execute", "with": "codex", "model": "gpt-5.4", "runtime": "process",
         "extra_prompt": "Phase 1: define shared event types in internal/event/. Phases 2 and 3 depend on these types."},
        {"do": "execute", "with": "codex", "model": "gpt-5.4", "runtime": "process",
         "extra_prompt": "Phase 2: wire event types into internal/adapter/. Independent of phase 3 — can run in parallel."},
        {"do": "execute", "with": "codex", "model": "gpt-5.4", "runtime": "process",
         "extra_prompt": "Phase 3: build notification panel in internal/ui/. Independent of phase 2 — can run in parallel."},
        {"do": "quality", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"}
      ]
    }
  ]
}
```

## 单阶段订单

```json
{
  "orders": [
    {
      "id": "meditate-1",
      "title": "audit brain vault after recent reflects",
      "rationale": "3 reflects accumulated, time to consolidate",
      "stages": [
        {"do": "meditate", "with": "claude", "model": "claude-opus-4-6", "runtime": "process"}
      ]
    }
  ]
}
```
