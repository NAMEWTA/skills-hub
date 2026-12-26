# Herdr 协作与文件通信

<a id="herdr-方法采用与文件通信"></a>

| 已选择的工具 | 技能 |
| --- | --- |
| Herdr Core 的 `hc`，直接启动终端及 agent、运行后台命令 | [tools-herdr-core](../../skills/tools/tools-herdr-core/SKILL.md) |

Core 提供默认启动命令及文件协作模板。短任务可直接用终端消息派发。需要留档、验收或交接时，从首条消息起使用Core 协议的 task/report 文件。

## 验收记录与附件

`reportNN.md` 记录派发回执。Lead 核对实际结果，按票据标识交回业务负责人。返工用新派发编号，原负责人在所属领域更新验收结论。派发回执只保留任务标识、返回状态和本域附件指针，不链接外域资料。

有附件时，Lead 在派发单指定 worker 可写及 Lead 可读的位置。各 worktree 共用协调项目中的记录根。以下示例中 Core 终端地址是 `build/t7`，历史 TUI 主题采用编码后的 pane 目录名。

```text
.agents/skills-hub/tools/herdr-core/2026-12-14-review/build%2Ft7/report01.md
temp/skills-hub/tools/herdr-core/2026-12-14-review/build%2Ft7/task01/run-01/install log.txt
.agents/skills-hub/tools/herdr/2026-12-14-review/pane%3A7/report01.md
temp/skills-hub/tools/herdr/2026-12-14-review/pane%3A7/task01/run-01/install log.txt
```

从实际回执父目录计算相对路径，按段编码成 URI。上例需退六层到项目根，字面 `%` 编为 `%25`，空格编为 `%20`。

- Core 的回执链接为 `../../../../../../temp/skills-hub/tools/herdr-core/2026-12-14-review/build%252Ft7/task01/run-01/install%20log.txt`。
- TUI 的回执链接为 `../../../../../../temp/skills-hub/tools/herdr/2026-12-14-review/pane%253A7/task01/run-01/install%20log.txt`。

跨挂载时核对双方实际可达的位置，不同根之间不能直接套用示例路径。开发测试原件用目标项目 `temp/skills-hub/dev/`，Herdr 自身日志和诊断用协调项目 `temp/skills-hub/tools/`。安装器补 `/temp/skills-hub/`，原件不随 Git 提交。不能读取必需附件就报告未验证，不提前通过。

## 从旧入口交接

仅 `system-herdr-core` 可切换到 `tools-herdr-core`。TUI 已退役，普通安装保留已有包、链接和历史派发。主动运行 doctor 并确认交接后可归位历史资料、备份并退出已核实的退役入口。先核对要切换的本体、实际 Claude 链接和旧主题。仅安装 `tools-doctor` 或 `tools-playbook` 不会启动迁移。发现定制或冲突时先保留原件和差异，按[安装契约](installation.md)处理。

1. 由原 Lead 读取 topic、manifest、当前派发单和回执，在真实连接中确认 worker 已停止或完成交接。仍有旧绝对路径依赖时保持原位置，避免中断写入。
2. 获授权后用 `tools-doctor` 整理对应的正式记录和临时附件。只迁移 Herdr 的主题与附件，主机维护资料仍归 system。未授权迁移时记录原位置，不自动回退搜索。
3. 保留旧派发单和 worker 回执。Lead 在 topic 关联原共享根、原 pane ID 或完整终端地址、原编号以及迁后可读位置。核对当前导航、同号回执及附件后才清理已迁旧副本。新派发以新根和新编号确定身份。

## Herdr Core

当前源码包含 `tools-herdr-core`。在目标项目根目录从源码安装，并替换下方安装器路径。使用 npm 版时，先运行 `npx @namewta/skills-hub@latest list --domain tools`，确认清单包含该技能后再安装。

```sh
node /path/to/skills-hub/install.mjs install --skill tools-herdr-core
```

目标环境需要已有 `hc`。仅在用户明确选用 Core 时启用，先读 `hc --skill`。Core 可以直接创建终端并启动程序，以返回的完整 terminal address 定位任务，例如 `t7` 或 `build/t7`。文件协作使用 `.agents/skills-hub/tools/herdr-core/YYYY-MM-DD-topic_name/`，清单键为 `terminal_address`。Herdr App 的窗口、标签页和布局任务读取本机 `herdr-app --skill`。Core 的[启动命令](../../skills/tools/tools-herdr-core/SKILL.md#启动-agent)和[文件协作](../../skills/tools/tools-herdr-core/SKILL.md#文件协作)均在技能入口中。

<a id="来源与完整性"></a>
<a id="必要适配与本地扩展"></a>

## 来源与许可

方法参考归[材料区](../../materials/methods.md)，贡献者归属和许可见[第三方声明](../../THIRD_PARTY_NOTICES.md)。
