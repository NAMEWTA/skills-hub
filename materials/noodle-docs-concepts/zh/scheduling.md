# 调度（Scheduling）

Noodle 主循环决定做什么、什么时候做、由哪个代理处理。调度器本身就是一个[技能](/concepts/skills)：它读取项目状态，评估带有 `schedule` 字段的技能，然后写出工作订单。

## Noodle 主循环

每个周期按如下顺序运行：

1. **简报（Brief）**：Noodle 将当前项目状态收集成一份 mise（法语烹饪术语 _mise en place_ 的缩写，意为“备料就位”）。快照包含待办、活跃代理、近期历史、可用容量以及已注册的可调度技能。
2. **调度（Schedule）**：调度代理读取 mise 并决定下一步做什么，将决策以订单形式写入 `.noodle/orders-next.json`。
3. **校验（Validate）**：Noodle 读取新订单并对照技能注册表验证，随后将其提升合并进 `.noodle/orders.json`。
4. **派发（Dispatch）**：针对每个待执行阶段，Noodle 启动一个代理会话干活。
5. **执行（Execute）**：代理在隔离的工作树中运行，读取对应技能提示并完成任务。
6. **合并（Merge）**：代理完成修改后，改动合并回主分支。合并串行执行以避免冲突。

主循环持续运行并对文件变更即时响应：当磁盘上的 `orders-next.json` 或 `control.ndjson` 变化时，Noodle 立刻执行一个周期。

## Mise en Place（备料简报）

每次调度决策前，Noodle 会构造一份 mise（调度器所需的全部快照），写入 `.noodle/mise.json`，内容包括：

| 章节 | 内容 |
| ---------------- | --------------------------------------------------------------------------- |
| `backlog` | 来自待办适配器的条目（GitHub Issues、Linear 工单、本地文件） |
| `active_summary` | 按技能、状态与运行环境分组的运行中代理 |
| `resources` | 代理总容量与剩余可用名额 |
| `recent_history` | 最近完成会话的结果 |
| `task_types` | 所有带 `schedule` 字段的技能及其触发描述 |
| `routing` | 默认提供方/模型配置与可用运行环境 |
| `warnings` | 调度器需要知晓的异常（过期配置、注册表失败等） |

因为 mise 是纯 JSON，你可以直接查看它，准确获知调度器看到了什么。

## 订单（Orders）

订单是包含一个或多个阶段的工作单元。调度代理将订单写入 `.noodle/orders-next.json`。

```json
{
  "id": "order-abc",
  "title": "Fix login timeout bug",
  "rationale": "High-priority backlog item, affects production",
  "stages": [
    {
      "do": "execute",
      "prompt": "Fix the login timeout bug described in issue #42",
      "with": "claude",
      "model": "claude-opus-4-6"
    }
  ]
}
```

| 字段 | 说明 |
| ----------- | -------------------------------------- |
| `id` | 唯一标识 |
| `title` | 人类可读摘要 |
| `rationale` | 调度器选择这项工作的理由 |
| `plan` | 可选的关联计划路径列表 |
| `stages` | 待执行的阶段流水线 |

## 阶段（Stages）

阶段是订单中的单一步骤。

| 字段 | 说明 |
| -------------- | ----------------------------------------------- |
| `do` | 要运行的任务类型 |
| `prompt` | 给代理的指令 |
| `with` | 本阶段使用的代理提供方 |
| `model` | 使用的模型 |
| `runtime` | 运行位置：`process` 或 `sprites` |
| `group` | 并行执行分组号 |
| `extra_prompt` | 给执行者（cook）的补充指导 |

主循环自动管理阶段生命周期流转（`pending`、`active`、`merging`、`completed`、`failed`、`cancelled`）。调度器不写状态字段。

### 组合与并发

阶段默认顺序执行：前一阶段完成后再启动下一阶段。借此即可拼出流水线——前一步产出喂给下一步。

```json
{
  "stages": [
    {
      "do": "execute",
      "with": "codex",
      "model": "gpt-5.4",
      "runtime": "sprites"
    },
    {
      "do": "quality",
      "with": "claude",
      "model": "claude-opus-4-6",
      "runtime": "process"
    },
    {
      "do": "reflect",
      "with": "claude",
      "model": "claude-opus-4-6",
      "runtime": "process"
    }
  ]
}
```

每个阶段都能使用不同的提供方、模型和运行环境。上例中，快速编码模型在云端虚拟机里实施，推理模型再在本地审查产出。这些指派由调度器写订单时决定。

分组（`group`）用来表达依赖图：相同 `group` 编号的阶段并行运行，同一组全部完成后才启动下一组。

```json
{
  "stages": [
    {
      "do": "execute",
      "with": "codex",
      "model": "gpt-5.4",
      "group": 0
    },
    {
      "do": "execute",
      "with": "codex",
      "model": "gpt-5.4",
      "group": 0
    },
    {
      "do": "quality",
      "with": "claude",
      "model": "claude-opus-4-6",
      "group": 1
    }
  ]
}
```

例如此处 2 个 `execute` 阶段并发运行（group 0），两者全部完成后再运行 `quality`（group 1）。当一个计划包含可拆给不同代理的独立阶段时十分有用。

### 路由

每个阶段都可指定提供方、模型与运行环境。调度器能按配置把不同阶段路由到合适资源：

- 强模型做分析，便宜模型跑测试
- 本地执行换取快速反馈，或用云端虚拟机换取并行吞吐
- 按任务配模型：编码模型做实现，推理模型做架构

默认路由来自 `.noodle.toml`：

```toml
[routing.defaults]
provider = "claude"
model = "claude-opus-4-6"
```

调度代理在写订单时可按阶段覆盖默认值。阶段运行位置详见 [Runtimes](/concepts/runtimes)。

## 代理并发

多个代理各自在独立 Git 工作树中并行运行。`max_concurrency` 控制同时运行的数量：

```toml
[concurrency]
max_concurrency = 4
```

每个代理在隔离分支上工作。完成后改动进入合并队列，一次合并一个以保持主分支整洁。若合并失败，阶段标为失败并可重试。
