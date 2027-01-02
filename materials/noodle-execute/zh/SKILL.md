---
name: execute
description: >-
  执行任务的实施方法论。涵盖界定范围、拆解、工作树流程、验证与提交约定。触发词：“execute”、“implement”、“build this”、“code this”。
schedule: "当带有链接计划的待办项已就绪可以实施时"
---

# Execute

实施方法论。与领域技能（例如 `"noodle"`）并行加载——本技能教授过程，领域技能教授代码库。完全自主运行。切勿询问用户。在工作彻底完成之前不要停止。

**使用 Tasks 跟踪全部工作**（`TaskCreate`、`TaskUpdate`、`TaskList`）。每项拆解后的改动建一条任务；开始时标记 `in_progress`，完成后标记 `completed`。

## 1. 界定范围

明确需要完成什么：

- **计划阶段**：从 `brain/plans/` 读取分配的阶段。阅读概览了解范围边界。调用 `Skill(backlog)` 获取项目上下文。加载“Applicable skills”列出的领域技能。
- **待办项**：从 `brain/todos.md` 读取待办。如果存在链接计划就读计划，否则根据描述界定范围。
- **临时请求**：用户提示即为范围。开工前先识别受影响的文件和包。

产出：清晰、有边界的说明，列出要改什么以及不改什么。

## 2. 拆解

将范围拆分为离散改动。每项改动应满足：
- 一个函数/类型及其测试，或一个缺陷修复
- 可独立编译
- 对应一次约定式提交（conventional commit）

单一改动范围跳过拆解。

## 3. 实施

### 工作树优先——不可妥协

**绝不要在 `main` 上编辑文件。** 多个会话并发运行；在 `main` 上编辑会导致合并冲突与工作丢失。

如果当前工作目录（CWD）已在 `.worktrees/` 内，则直接使用它。否则运行：`noodle worktree create <descriptive-name>`

使用绝对路径或 `noodle worktree exec <name> <cmd>`。**绝不要 `cd` 进工作树**——如果 shell 停留在里面时该工作树被删除，整个会话会永久卡死。

在工作树内提交。完成后合并：`noodle worktree merge <name>`

仅当用户正以交互方式驱动单代理会话并明确选择在 `main` 上工作时才可跳过。

### 委派

- **自行执行**：单一改动，或强耦合改动（共享类型、顺序依赖）。
- **子代理（Sub-agents）**：2 项及以上触及不同文件的独立改动。前载上下文：范围、相关代码、领域技能名。
- **团队执行（Team execution）**：计划中存在 2 个及以上可并行阶段。见 `references/team-execution.md`。
- **Codex**：不需要判断力的机械工作（重命名、样板代码、重复性修改）。绝不用于架构决策。

当各阶段强耦合时串行推进完全没问题。并行前先问：“某个阶段的产出是否会成为另一阶段的输入？”存在共享类型级契约的阶段必须串行。

## 4. 验证

提交前运行完整验证套件。完整核查清单见 `references/verification.md`。绝不提交失败的代码——遇到失败先修复并重新验证。

## 5. 提交

`<type>(<scope>): <description>`，可选带 `Refs: #<issue-ID>` 尾注。类型：`feat`、`fix`、`refactor`、`test`、`docs`、`chore`。每次逻辑改动对应一次提交。

## 6. 交回（Yield）

全部改动提交并验证通过后，发出 `stage_yield`：

```bash
noodle event emit --session $NOODLE_SESSION_ID stage_yield --payload '{"message": "Implemented: <brief summary>"}'
```

缺少这一步，阶段只能等进程正常退出才算结束——中途被打断的工作会丢失给流水线。

## 范围纪律

- 只改范围内的内容。不写防御性冗余代码、向后兼容垫片或臆测性功能。
- 范围外的新发现写入质量审查记录——不要顺手去改它们。
- 计划或需求有误或不完整：在输出中明确标出，不要悄悄偏离。

## 原则

运行时从 `brain/principles/` 读取：
- [[prove-it-works]]
- [[subtract-before-you-add]]
- [[cost-aware-delegation]]
- [[guard-the-context-window]]
- [[boundary-discipline]]
- [[outcome-oriented-execution]]
