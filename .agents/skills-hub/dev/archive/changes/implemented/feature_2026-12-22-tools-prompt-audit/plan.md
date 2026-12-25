# 新增主动审计工具，统一 doctor 入口

**修订版，用户已[确认执行](source/request-03.md)，交付与限制见[整体验收](evidence.md)。** 本次计划以[最新要求](source/request-02.md)为准，保留[原始需求](source/request.md)中的项目维护目标。详细行为见[规格](spec.md)。

| 工具 | 如何启动 | 负责什么 |
| --- | --- | --- |
| `tools-prompt-audit` | 仅用户本次主动点名执行 | 一次性维护项目文档、技能、指令、CI 和权限规则，支持手动复查上次结论 |
| `tools-doctor` | 保持现有项目升级入口，增加明确的 Home 只读分支 | 统一处理技能安装、升级、资料迁移、链接修复与 Home 结构诊断 |

两个工具互不自动调用。开发域继续按现有方式工作。即使任务部分重合，也不转移 `dev-guardrails` 的方法，不改任何 `dev-*` 的职责、路由、安装副本或来源映射。两个工具均不依赖安装 dev 域。

## 主动审计

| 用户操作 | 计划中的结果 |
| --- | --- |
| `$tools-prompt-audit` | 检查当前项目，更新可确定且不改变契约的自有文档和技能。列出执行规则的迁移建议与证据缺口。 |
| `$tools-prompt-audit 只检查 packages/web` | 只读返回定位、依据、拟议差异和未检查范围。 |
| `$tools-prompt-audit 模型升级了，复查旧补丁` | 查清旧补丁保护的场景，在可比条件下核对现行效果。没有依据时保留。 |
| `$tools-prompt-audit 同时落实项目内的 CI 和拒绝规则` | 复用或补充项目检查。验证违规被阻止、合法场景通过、实际入口生效后才删除对应提醒。 |

只提到升级、纠错、讨论技能、安装、其他技能推荐或计划到期，都不启动扫描。支持关闭隐式调用的宿主使用其原生机制，其他环境由入口再次核对用户请求。详见[调用能力与已知限制](research/doctor-and-invocation.md)。

保留实现看不出的理由、准确测试命令和适用条件。清除重复目录树、通用步骤和已证实过时的补丁。保留能指向正确资料的短导航、技能必要顺序和机器消费的格式。方法独立写入 `skills/tools/tools-prompt-audit/`。脚本只做静态盘点，具体修改按证据决定。

## 统一 doctor

在实施前的自编运行包中只找到 `tools-doctor` 和 `home-doctor`。[合并调查](research/doctor-and-invocation.md)列出受影响的模板、命令、测试和旧版入口。

- 将 Home 诊断的完整方法和脚本并入 `tools-doctor`，删除 `skills/home/home-doctor/`，旧名从新装、全选和实际分发中退出，不留兼容技能。
- 保留裸 `$tools-doctor` 的完整升级行为。用 `$tools-doctor 只检查 Home` 或 `skills-hub doctor --home <根>` 进入只读诊断。Home 单装继续独立，缺少 tools 时仍可做最小自查。
- 旧项目通过新版 doctor 升级时，先验证替代入口与备份，再移除可确认的旧包和链接。旧只读命令不得指向同名升级脚本。定制包、冲突和历史资料保留。

## 交付顺序和接续点

| 票据 | 可观察结果 | 直接前置 |
| --- | --- | --- |
| [01 主动调用与独立安装](tasks/01-ownership.md) | 用户点名可用，其他情况下不启动。单装能完成基础审计。 | 无 |
| [02 识别项目实际生效的内容](tasks/02-inventory.md) | 标注来源、作用域、覆盖、链接、命令和无法核实的部分。 | 01 的独立入口 |
| [03 更新自有文档和技能](tasks/03-maintain.md) | 按证据保留、更新、删除或移动，修复入链。复跑无多余改动。 | 02 的作用范围 |
| [04 落实项目级约束](tasks/04-controls.md) | 验证前置拒绝、检查和 CI 实际覆盖，保留尚未接管的保护。 | 03 的改写与恢复边界 |
| [05 用户主动复查](tasks/05-recheck.md) | 比较历史结果，区分模型变化与指令变化，不自动调度。 | 02 的范围与加载依据 |
| [06 合并 Home 诊断](tasks/06-doctor.md) | 新装只剩一个 doctor，原有升级和 Home 只读检查均可用。 | 无 |
| [07 退役已安装旧版](tasks/07-retire.md) | 升级保全资料与定制，旧的只读命令仍指向只读诊断。 | 06 的替代入口 |

01 和 06 分别启动，后续按表中依赖交付。安装器帮助、导航模板与 doctor 副本、CLI 测试、打包检查和工具用法在本次整合时统一核对。各票保留同名验收记录。

## 整体验收

1. 隔离验证两项工具分别单装、Home 单装、tools 整域和全量安装。确认自有 doctor 只剩一个，两个工具不会互相启动或依赖开发域。
2. 用真实点名与未点名请求对照。只读零写入，获准维护后有可核实差异，重复执行无额外变化。对权限、钩子和 CI 分开记录已配置、实际运行与阻止违规的证据。
3. 用发布版旧包、同名定制、旧脚本、冲突链接和中断重试验证升级。分别检查原有项目升级、只读预览、Home 诊断输出和未覆盖项。Home 诊断不得启动升级。
4. 仓库根在 Node.js 22.14+ 下运行专项测试及 `npm run check`、`npm run check:full`、`npm run check:package`。有隔离 SDK 时运行 `npm run check:claude`，另验真实用户调用和误触。未运行的宿主、远端设置和模型对照须明确列出。

本次交付本地技能、测试与使用说明，不自动清理真实项目或发布。

## 研究依据

[本仓现状](research/repository.md) · [主动调用与 doctor 合并](research/doctor-and-invocation.md) · [OpenAI 和开源实现](research/openai-and-implementations.md) · [Claude 与 GitHub](research/claude-github.md) · [Google 与 Grok](research/gemini-grok.md) · [实证研究与 Meta](research/empirical.md)
