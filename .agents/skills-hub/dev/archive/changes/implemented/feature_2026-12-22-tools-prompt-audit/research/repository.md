# 本仓已有哪些能力，新增技能会影响哪里

2026-12-22 查阅 `main` 的工作区。初始基线是 `d3330f79342a3ddb316c587afd93aa48fe4b2ef1`。同时有其他任务在更新防错方法、帮助与安装副本。下列记录反映读取时的内容。实施前再核对差异，不覆盖其他任务的写入。

## 现有职责和新增价值

[dev-guardrails](../../../../../../../../skills/dev/dev-guardrails/SKILL.md) 中的 `references/instruction-audit.md` 已有逐条盘点、先证明替代再删减、争议文字三组比较。它对应 [pstack 子清单](../../../../../../../../materials/pstack/manifest.tsv) 的 `claude-code/skills/no-prose/SKILL.md`，原件 blob 为 `15af317b4fc2cd368b536dd6793dcb815396505f`。可用 `git show d3330f79342a:skills/dev/dev-guardrails/references/instruction-audit.md` 回看基线。

[防错前移](../../../../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md)从具体错误追查根因。用户本次从项目里已经存在的一组指令发起维护，涉及不同宿主、文档、技能、权限和 CI，允许在没有新错误时定期运行。

按[用户修订](../source/request-02.md)，两个领域可以覆盖相似问题。`dev-guardrails` 继续独立持有现行方法、调用关系、来源映射和评测入口。不改 `dev-*`、其镜像、开发域方法归属表或 pstack 的现行归属。`tools-prompt-audit` 独立编写项目维护方法，无需安装任何 dev 技能。只有用户当前明确点名执行时才运行。模型升级、到期和其他技能的建议本身都不启动它。

[统一 doctor 入口的调查](doctor-and-invocation.md)另列 Home 结构诊断、安装选择和历史版本退役的影响。两条工作线共享少量分发与导航文件，功能互不调用。

## 用一条现有约束检查新设计

[根指令](../../../../../../../../AGENTS.md)要求本地资源引用留在技能包内。[验证器](../../../../../../../../scripts/validate.mjs)的 `localTarget` 会核对解析后的路径边界。[回归测试](../../../../../../../../tests/validation.test.mjs)同时覆盖合法中文引用、指向确实存在的兄弟包和编码的上级路径。[检查入口](../../../../../../../../scripts/check.mjs)用 `checkTree` 调用验证器，完整检查还会运行隔离测试。[工作流](../../../../../../../../.github/workflows/validate.yml)在推送、拉取请求和复用调用时安排 `npm run check:full`，还有独立的打包检查。

由此可以给出一条有范围的审计发现。

| 证据 | 可以下的结论 |
| --- | --- |
| 存在验证器、正反例和工作流引用 | 本地检查已有实现，计划复用。继续保留“单独安装时兄弟包可能不存在”这一理由，以及怎样选择验证命令。 |
| 当前只读代码，未跑隔离样例、未查目标提交的 CI 回执和远端必需检查 | 不能说违规已被本次实测拦下，也不能说一定无法合并。无需重复添加同样的校验。 |

这也是“保留准确命令”的例子。[包脚本](../../../../../../../../package.json)同时定义 `check`、`check:full`、`check:package`。能发现命令，仍需知道哪种改动应该跑哪一条。根指令保留选择条件。

## 安装和分发的直接影响

- [安装器](../../../../../../../../install.mjs)动态发现运行包，帮助中列举 tools 成员。[交互安装用例](../../../../../../../../tests/cli.test.mjs)和[分发验证的 checkTools](../../../../../../../../scripts/check-package.mjs)均显式列出四个旧成员。保留这些独立预期并补上新成员，避免改成让目录实际值自证。更新 [README](../../../../../../../../README.md)、[安装说明](../../../../../../../../docs/usage/installation.md)和[工具用法](../../../../../../../../docs/usage/tools.md)。
- [工具导航模板](../../../../../../../../scripts/persistence/tools.md)有 389 个非空白字符。[初始化回归](../../../../../../../../tests/persistence-initialization.test.mjs)限制为 400。可在根执行 `node -e "console.log([...require('node:fs').readFileSync('scripts/persistence/tools.md','utf8').replace(/\s/gu,'')].length)"` 复算。压缩原有措辞留出新指针，保持旧入口可查。用[同步工具](../../../../../../../../scripts/sync-doctor.mjs)更新 doctor 导航副本，以[已有回归](../../../../../../../../tests/tools-doctor.test.mjs)核对一致性。
- 安装目录里缺少某个分发包可能源于安装选择。运行前要区分 `skills/` 源包、用户自建技能、托管副本、Claude 链接与快照。按[工具子系统说明](../../../../../notes/subsystems/tools.md)和[持久化规范](../../../../../../../../docs/reference/persistence-roots.md)处理。仅安装时不运行审计，不产生审计记录。
- [Claude 发现检查](../../../../../../../../scripts/check-claude-discovery.mjs)在隔离项目全量安装，使用实际 Claude 进程检查发现、重载、别名和读取。它刻意不向模型发送任务，不能证明自然请求会调用新技能。另测点名、自然请求和相邻反例。

本次没有修改上述入口，也没有启动验证工作流、子项目脚本、模型评测或自动任务。
