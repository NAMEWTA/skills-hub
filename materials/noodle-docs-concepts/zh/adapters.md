# 适配器（Adapters）

适配器将外部系统桥接到 Noodle 的待办列表。如果你的团队在 GitHub Issues、Linear、Jira 或其他平台追踪工作，适配器会把这些条目同步进来，供 Noodle 调度和执行。

默认待办是一个 Markdown 文件（`brain/todos.md`）。如果只用它就无需适配器。当你已有外部工单且不想重复维护两份时，才需要使用适配器。

## 工作原理

适配器是在 `.noodle.toml` 中配置的一组命令，每个命令处理一种操作：

- **sync**：从外部来源拉取条目并转为 Noodle 待办格式
- **done**：在外部系统中将条目标记为完成
- **add** _（计划中）_：在外部系统中新建条目
- **edit** _（计划中）_：更新外部系统中的已有条目

```toml
[adapters.backlog]
skill = "backlog"

[adapters.backlog.scripts]
sync = "my-adapters/backlog-sync"
add = "my-adapters/backlog-add"
done = "my-adapters/backlog-done"
edit = "my-adapters/backlog-edit"
```

命令以项目根为当前目录通过 `sh -c` 执行。它可以是任何能在 shell 运行的程序：POSIX shell 脚本、Python 脚本、Node 脚本、编译后的 Go 二进制或一行 `curl`。只要 `sh -c <your-command>` 能调用，就能工作。

## 调度器运行时

调度器不关心待办来自哪里。它读取待办列表；若配置了适配器，会先运行 `sync` 脚本拉取最新条目。对调度器来说，无论来源是什么，待办就是待办。

这意味着你可以在不修改技能的情况下，从 `todos.md` 切换到 GitHub Issues（或反向切换），翻译由适配器承担。

## 数据契约（Schema）

每个适配器命令都有明确的输入输出契约。

### `sync`

无输入。向 stdout 输出换行分隔 JSON（NDJSON），每行一条待办项。

```json
{
  "id": "1",
  "title": "Fix login bug",
  "status": "open",
  "tags": ["bug", "auth"],
  "priority": 1
}
{
  "id": "2",
  "title": "Update docs",
  "status": "done",
  "section": "Documentation"
}
{
  "id": "3",
  "title": "Refactor API",
  "estimate": "medium"
}
```

仅 `id` 和 `title` 为必填。其余任意字段、任意类型都会原样透传到 `mise.json` 供调度器参考。

| 字段 | 类型 | 必填 | 说明 |
| -------- | ------ | -------- | ---------------------------------- |
| `id` | string | 是 | 唯一标识 |
| `title` | string | 是 | 条目标题 |
| `status` | string | 否 | Noodle 用于过滤已完成项 |
| `plan` | string | 否 | Noodle 用于读取计划文件 |

`status` 和 `plan` 是 Noodle 实际解析的唯二可选字段。其他字段（如 `tags`、`section`、`estimate`、`priority` 或你的系统追踪的任意字段）均原样透传；调度器在 `mise.json` 中可见它们并作参考，Noodle 自身不对它们执行逻辑。

### `done`

当订单完成时，Noodle 调用你的 `done` 命令并将条目 ID 作为第一个参数传入。该命令应在外部系统中将该项标为完成。无 stdin，不预期输出。

```
my-adapters/backlog-done <id>
```

### `add` _（计划中）_

主循环暂未调用。实现后，你的 `add` 命令将从 stdin 接收 JSON，在外部系统创建条目，并将新条目 ID 输出到 stdout。

### `edit` _（计划中）_

主循环暂未调用。实现后，你的 `edit` 命令将接收条目 ID 作为第一个参数，并从 stdin 接收包含新值的 JSON。

## 校验

Noodle 逐行校验 `sync` 命令输出的 NDJSON。非法条目会被跳过——不会阻塞其余待办处理。

**校验项：**
- 每行必须是合法 JSON
- `id` 必须是非空字符串
- `title` 必须是非空字符串

**失败行为：**
- 跳过非法条目并为每条生成一条警告
- 同一次 sync 中的合法条目照常处理
- 若全部条目非法，待办为空，不抛致命错误

**警告呈现位置：**
- **Web UI**——与配置警告一同显示在仪表盘警告面板
- **后端日志**——在构建周期中以 warn 级别输出
- **调度器提示**——调度器会看到 `ADAPTER WARNINGS` 章节并可创建修复任务

**警告示例：**
```
backlog sync line 3: invalid JSON: unexpected end of JSON input
backlog sync line 5: missing required field title
backlog sync line 12: missing required field id
```

## 编写适配器

一个最小的 GitHub Issues 适配器可用 `gh` CLI 列出带指定标签的未关闭 Issue，格式化为待办项并向 stdout 打印 NDJSON。命令足够简单，完全可以让代理替你编写：把你的工单系统和上述 schema 交给它，即可生成脚本。

## 配置参考

完整配置说明见 [`[adapters.<name>]`](/reference/configuration#adapters-name)。
