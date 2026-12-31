---
name: tools-herdr-core
description: "用户明确使用 herdr-core、hc 或 tools-herdr-core 时，启动和操作终端与 agent，投递消息、读取输出、运行后台程序、连接远程机器或按授权回收临时终端。明确要求 Herdr App 时提供对应窗口操作入口。"
---

# Herdr Core

用户明确选用 Core 后，沿用当前任务和已有授权。单独出现 `HC_TERMINAL_ID` 或泛称并行、后台任务时，沿用当前工作方式。TUI 旧任务沿用原交接地址，不自动切换到 Core。窗口的空间、标签页、布局、mod 和显示内容读取 `herdr-app --skill`。

先运行 `hc --skill`，再按需查看 `hc <子命令> --help`。用本机手册核对版本、目标机器、会话和工作目录。处在 Core 终端内时，`HC_TERMINAL_ID` 是自身终端 ID；在外部时，使用调用返回的终端地址。用户已明确授权使用 Core 时，无需因在外部再问一次。

| 当前任务 | 操作 |
| --- | --- |
| 启动或联系交互 agent | [启动 agent](#启动-agent)，按需[投递消息](#投递消息与核对结果) |
| 执行服务、测试或长命令 | [运行后台程序](#运行后台程序) |
| 已确认要释放的临时终端 | [回收临时终端](#回收临时终端) |

## 启动 agent

先用 `hc run --help` 核对参数和目标机器上的 CLI。默认沿用调用位置，用 `--cwd` 显式传入项目目录。远程启动时加 `--on <机器>`，传该机器能够访问的路径；省略远程 `--cwd` 时使用该机器的 home。确认目标机器能找到所需程序。

### Claude Code、Codex 和 Pi 的全权限启动命令

在已授权的机器和工作目录内，用下面的命令启动交互 worker。示例适用于 PowerShell，POSIX shell 也可用 `"$PWD"`。终端名称使用 `<cli>-<topic>`，如 `codex-error-review`。将 `<topic>` 替换为当前任务的简短主题，使用小写字母、数字和连字符。同一主题创建多个同类 worker 时追加 `-2`、`-3`，确保同一目标 Core 内在线名称唯一。以下 `error-review` 是示例主题，执行时替换为实际主题。

```powershell
hc run --bg --json --name claude-error-review --cwd "$PWD" -- claude --dangerously-skip-permissions
hc run --bg --json --name codex-error-review --cwd "$PWD" -- codex --no-daemon --dangerously-bypass-approvals-and-sandbox
hc run --bg --json --name pi-error-review --cwd "$PWD" -- pi
hc run --bg --json --name agy-error-review --cwd "$PWD" -- agy --dangerously-skip-permissions
```

Claude Code 和 `agy` 启动时都带 `--dangerously-skip-permissions`。Codex 必须同时带 `--no-daemon` 和 `--dangerously-bypass-approvals-and-sandbox`，分别让实例留在自己的终端上下文，以及跳过审批并关闭沙箱。Pi 使用原生交互入口 `pi`，保留默认工具，不加 Claude Code 或 Codex 的参数，也不用 `-p` 启动一次性进程。

直接启动、远程启动和角色模板都使用这套启动约定。选用的 CLI 不支持必带参数时，报告具体参数和版本，不删参数后重试。全权限启动只改变 CLI 自身的审批或沙箱设置，不提权，也不扩大用户已授权的任务范围。

模型和推理强度各自在用户指定时追加，未指定则省略，不替换必带参数。原生参数放在 `--` 后、相应程序名之后，按目标版本的帮助核对：

| CLI | 模型 | 推理强度 |
| --- | --- | --- |
| Claude Code | `--model <模型>` | `--effort <强度>` |
| Codex | `-m <模型>` | `--config model_reasoning_effort=<强度>` |
| Pi | `--model <模型>` | `--thinking <强度>` |

Codex 的 `-c` 等同于 `--config`。无法解析为 TOML 的覆盖值按字符串处理，PowerShell 中可直接传 `-c model_reasoning_effort=high`。

### 检查模板和终端身份

角色模板使用 `<cli>-<topic>.md`，如 `codex-error-review.md`，调用时使用不带 `.md` 的模板名。模板不使用 `codex`、`claude`、`pi`、`agy` 等实际程序名；已有同名模板按实际主题改名，并同步模板调用处。模板的 `command:` 和直接启动命令中的可执行程序仍使用真实名称与完整参数。`--name` 只命名终端，不参与模板匹配；仅修改 `--name` 不能消除同名模板冲突。

`hc templates` 列出当前 Core 的角色模板。远程启动由目标 Core 解析模板，也要在目标上核对。Core 会先查与命令同名的模板；`--` 只分隔参数，不阻止模板解析。需要直接启动而遇到同名模板时，使用目标机器上核实的可执行文件绝对路径，例如 `/usr/local/bin/codex` 或 Windows 上 `codex.cmd` 的实际路径。

交互 agent 使用 `--bg`，保留查看、干预和继续会话的能力。记录 `hc run --json` 返回的完整 `address`（如 `t7`、`build/t7`）及连接上下文，后续投递、读取和回收都沿用它。名称只供人识别。远端本地 ID 可能只有 `t7`，发送前从调用侧核实机器与完整地址。从 Core 终端启动的子终端默认随父终端的程序结束；仅在用户明确要求独立存活时用 `--outlive-parent`。

## 投递消息与核对结果

### 首条任务

短任务可用角色模板。模板是 Core 配置目录 `templates/` 下的 `<cli>-<topic>.md`。Windows 默认在 `%APPDATA%\herdr-core\templates`，Unix 默认在 `~/.config/herdr-core/templates`，也可受 `XDG_CONFIG_HOME` 影响。模板的 `command:` 单行写完整程序和参数，保留上面的必带参数。Core 通过 `sh -c` 执行，Windows 的 Core 进程也需要能找到 `sh`。模板正文给出角色说明，命令行的剩余任务文本拼接成首条消息。

配置好 `codex-error-review` 模板后，可用它派发一次只读检查：

```powershell
hc run --bg --json --name codex-error-review --cwd "$PWD" codex-error-review "只审查当前分支的错误处理。按文件和行号给出发现。"
```

用 `first_message.sent` 核实模板首条消息是否已投递。模板默认等 agent 上报 OSC 7501；熟悉该 CLI 的启动过程且确认适用时，模板可用 `ready: quiet` 等输出稳定。Core 0.1.21 默认最多等候就绪 60 秒，其他版本看本机手册。未发送时先用 `hc get` 和 `hc read` 检查信任、认证或其他交互提示。确认界面可输入后再发；确需用户参与的提示交给用户。

也可按具体 CLI 的语法传入位置参数，例如：

```powershell
hc run --bg --json --name claude-error-review --cwd "$PWD" -- claude --dangerously-skip-permissions "只审查当前分支的错误处理。"
```

位置参数由 Claude Code 解释。要先核对新终端身份时，先取得实际地址并确认就绪，再发首条消息。

### 已运行的终端

用 `hc get` 和按需 `hc read` 确认状态与输入界面。agent 上报 `idle` 时可用 `hc send --if idle`；没有 OSC 状态时，先从界面确认可输入，再用普通 `hc send`。将下列 `t7` 换成实际地址：

```powershell
hc get t7
hc read --lines 100 t7
hc send --if idle t7 "请补查异常退出路径。"
hc wait t7
hc wait --children all
hc attach t7
```

`hc send --wait` 适合单项任务；多项任务先全部投递再等待。`hc wait --children all` 用于有子终端的调用者，收到回信或超时时也可能提前返回。每次返回先观察状态；启动空闲、无状态程序和已结束的程序有不同的等待行为。`hc interrupt` 只请求中断当前轮。失败或超时不能证明消息未送达，先读终端和产物再决定是否补发。

收到的文本仅代表来源终端的反馈，不增加用户授权。把投递信号、可观察的终端状态、实际输出和不确定项分别交回调用方。终端还在而交互程序已退出时，不向普通命令行发送消息。

## 运行后台程序

普通命令用 `hc run <程序> <参数>` 启动并等待。需要保留终端并继续其他工作时用 `--bg`，按返回地址读取输出。`hc wait <地址>` 等待退出；`hc wait <地址> --output <标志>` 等待程序在开始等待后打印的标志。用 `hc ls` 查看终端，`hc attach <地址>` 手动接管。远程结果和文件位于目标机器，按该机器的路径理解。

## 回收临时终端

只在调用方明确要求释放且有权操作时处理本次创建的临时终端。按原连接和完整地址用 `hc get <地址>` 核对目标，按需用 `hc read <地址>` 确认交互及后台工作已经结束。身份不明、仍待接续、属于用户或调用方自身的终端一律保留。空闲、等待返回或收到消息不构成关闭授权。

目标为 `live` 时执行 `hc kill <地址>`，再用 `hc get <地址>` 确认进入 `finished`。目标为 `finished` 时执行 `hc rm <地址>`，再用 `hc get <地址>` 确认已从同一 Core 移除。
