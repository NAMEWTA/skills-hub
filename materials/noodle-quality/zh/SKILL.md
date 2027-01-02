---
name: quality
description: 执行后质量门禁。从正确性、范围纪律与原则遵循评估已完成的工作，并通过 stage_message 事件发出评估结论。触发时机：execute 阶段后、/quality、“review this”、“check the work”、“assess quality”。
schedule: "execute 之后的后续阶段。优先跨提供方审查——若 codex 执行则由 claude 做 quality；若 claude 执行则由 codex 做 quality。"
---

# Quality

审查已完成的工作（cook work），通过 `stage_message` 事件发出评估结论。事件 schema 见 `references/stage-message-schema.md`。

完全自主运行。切勿询问用户。

## 第 0 步——加载原则

读取 `brain/principles.md` 并跟随其中的每一条 `[[wikilink]]`。这些原则指导本次审查。**切勿跳过此步。**

## 评估流水线

按顺序执行。一旦发现任何高严重度问题立即提前停止并拒收。

### 1. 范围检查

- 读取分配给执行者的计划阶段（来自执行者初始提示或 mise 上下文）。
- 对执行者的提交运行 `git diff --stat` 和 `git log --oneline`。
- 将超出计划阶段声明范围的文件修改标记为越界违规。

### 2. 代码质量

- `go vet ./...` 和 `go test ./...` 必须通过。
- 若 `scripts/lint-arch.sh` 存在则运行。
- 检查错误处理是否遵循项目约定（写明失败状态信息，而非预期式信息）。

### 3. 原则遵循

- 逐个对照加载的原则检查改动文件。
- 常见违规：打补丁而非重构（`redesign-from-first-principles`）、缺少验证（`prove-it-works`）、增加非必要复杂度（`subtract-before-you-add`）。

### 4. 测试证据

- 新增行为必须配有新测试。
- 测试必须断言结果，而非实现细节。
- 检查计划阶段提到的边界情况是否已覆盖。

### 5. 运行时验证

- 如果计划阶段指定了运行时检查，核实是否确实执行。
- “能编译”不是验证。

## 裁决

通过 `stage_message` 事件发出评估结果：

```sh
noodle event emit --session $NOODLE_SESSION_ID stage_message --payload '<json>'
```

**接受（Accept）**：发出 `blocking: false`。流水线继续推进，调度器看到绿灯。

```json
{ "message": "All checks pass. Tests green, scope clean.", "blocking": false }
```

**拒收（Reject）**：发出 `blocking: true`（或省略 `blocking`）。调度器读取问题列表并决定后续动作（重试、插入 `oops` 阶段或中止）。

```json
{ "message": "Rejected: 3 high issues. [1] Missing test for edge case in handleCompletion. [2] Scope violation: modified cook_merge.go outside plan phase scope. [3] Error message uses expectation form.", "blocking": true }
```

用调度器可直接行动的自然语言撰写消息，附具体文件路径、行上下文和违反的原则，方便调度器为重试执行者撰写简报。

## 非阻断问题

不足以触发拒收的问题（风格小疵、轻微优化、文档缺口）：通过待办适配器记录为新的待办项。

## 原则

- [[prove-it-works]]
- [[outcome-oriented-execution]]
