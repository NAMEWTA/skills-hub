# 运行环境（Runtimes）

运行环境（runtime）决定代理会话在哪里执行。Noodle 内置两种：本地进程（`process`）与 [Sprites](https://sprites.dev) 云端沙箱。调度代理可以按阶段选择运行环境，你也可以设置项目级默认值。自定义运行环境插件已在路线图中，未来可接入自有环境。

## Process（本地进程）

默认运行环境，在宿主机上以子进程运行代理 CLI。

开箱即用、无需配置。最适合本地开发、快速迭代以及单机资源够用的小团队。

```toml
[runtime]
default = "process"

[runtime.process]
max_concurrent = 4
```

`max_concurrent` 默认为 4，用于限制本机同时运行的代理进程数，独立于全局 `max_concurrency` 天花板。

## Sprites（云端沙箱）

Sprites 目前作为内置运行环境提供，后续会拆为独立运行环境插件。通过 [sprites.dev](https://sprites.dev) 提供云端沙箱，每个代理在拥有独立文件系统和 Git 工作树的云端虚拟机中运行。

当你需要超出本机承载能力的并发，或希望代理在云端干活同时释放本机资源时使用 Sprites。

```toml
[runtime.sprites]
token_env = "SPRITES_TOKEN"
sprite_name = "my-project"
max_concurrent = 20
```

| 字段 | 说明 |
| --------------- | ---------------------------------------------------------- |
| `token_env` | 保存 Sprites API token 的环境变量名 |
| `base_url` | 覆盖默认的 Sprites API 端点 |
| `sprite_name` | 供会话使用的 sprite 名称 |
| `git_token_env` | 用于 Git 鉴权的环境变量（默认 `GITHUB_TOKEN`） |
| `max_concurrent` | 单运行环境并发上限（默认 50） |

## 选择运行环境

| 运行环境 | 最适用场景 | 默认 `max_concurrent` |
| --------- | --------------------------------------- | -----------------------: |
| process | 本地开发、快速迭代、小团队 | 4 |
| sprites | 并行吞吐、CI/CD、横向扩展 | 50 |

## 配置

设置项目级默认运行环境：

```toml
[runtime]
default = "process"
```

调度代理可通过在订单阶段中设置 `runtime` 字段按阶段覆盖默认值。常见模式：快速任务跑本地，耗时实施扇出到 sprites。

```json
{
  "stages": [
    {
      "task_key": "execute",
      "prompt": "Implement the new auth flow",
      "runtime": "sprites",
      "status": "pending"
    }
  ]
}
```

`process` 始终可用；`sprites` 需要在配置的环境变量中存在有效 token。Noodle 在启动时校验这一点，只向调度器公布凭据有效的运行环境。

### 教你的调度器使用运行环境

调度器从 mise 读取 `routing.available_runtimes` 来获知当前可用环境。你可以在 `schedule` 技能中写规则来指导它如何选择。以下是真实 `schedule` 技能片段：

```markdown
## Runtime Routing

Read `routing.available_runtimes` from mise before writing orders.

- If only `process` is available, set stage `"runtime": "process"`.
- If `sprites` is available, prefer `"runtime": "sprites"` for
  long-running `execute` work.
- Keep `review`, `reflect`, and `meditate` on `"runtime": "process"`
  unless explicitly justified.
- Always include `"runtime"` on scheduled stages so dispatch routing
  is explicit.
```

因为调度器本身就是一个技能，你对运行环境的分配拥有完全控制权：可以指定实施全跑 sprites、审查留本地，或按任意符合项目的规则拆分。

## 自定义运行环境

自定义运行环境插件即将推出。届时只需实现 Noodle 的 runtime 接口，就能直接接入你自己的虚拟机或执行基础设施。
