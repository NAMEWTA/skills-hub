# Claude Code 和 GitHub 在哪里执行项目规则

2026-12-22 查阅官方在线文档和下列固定提交。问题是如何判断一条提示已被其他机制可靠接管。本次没有运行两款客户端，也没有读取或修改目标仓库的远端设置。

## 已有的指令审计

- Claude Code [从 v2.1.283 起](https://code.claude.com/docs/en/commands)提供 `/doctor prompt-audit [path]`。它查找旧模型补丁、失效命令、路径和指令冲突，先报告，再按请求修改。默认范围延伸到用户目录，依赖内置 `/claude-api`。[审计范围与限制](https://code.claude.com/docs/en/memory#audit-your-instruction-files)
- Anthropic 的 [claude-md-improver 固定版本](https://github.com/anthropics/claude-plugins-official/blob/a86e34672c44fa1fb1ae2b2c4143abcf26612ace/plugins/claude-md-management/skills/claude-md-improver/SKILL.md)逐文件说明差异和理由，示例发现命令截取前 50 项，评分奖励架构说明。GitHub 社区的 [diagnose 固定版本](https://github.com/github/awesome-copilot/blob/7f59e018008c52c385e7c4799430692cfe1118c2/skills/diagnose/SKILL.md)区分项目工具和宿主自带工具。建议沿用归属判断和局部差异，完整报告漏扫范围。评分不足以决定去留。

## 哪些内容真的进入上下文

Claude Code [建议保留](https://code.claude.com/docs/en/best-practices)精确验证命令、代码容易误导之处和仓库外的决策。局部约束可放在带 `paths` 的规则中，团队流程放到[按需加载的技能](https://code.claude.com/docs/en/skills)。故同一段发布步骤在根指令里可以移走，在发布技能里可能是必要方法。

Claude Code v2.1.277 起支持直接读取 `AGENTS.md`。默认配置下，工作目录或上级若有项目 `CLAUDE.md`、`.claude/CLAUDE.md` 或 `CLAUDE.local.md`，就只读这些 Claude 文件。显式导入或改设置会改变结果。`.agents/` 下的目录导航不在这条自动发现路径中。建议在新会话查看实际加载清单，再核对导入、子目录和入口链接。[加载条件与例外](https://code.claude.com/docs/en/memory#agents-md)

GitHub Copilot 按[客户端与任务](https://docs.github.com/en/copilot/reference/custom-instructions-support)区分聊天、云代理和审查。除 `.github/copilot-instructions.md` 外，还应检查 `.github/instructions/**/*.instructions.md` 的 `applyTo` 与 `excludeAgent`。GitHub.com 的 PR 审查启用自定义指令时读取来源分支的指令和技能。更改本身可能影响同一 PR 上的审查意见。[指令配置与核对](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)列出区别。[技能入口](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills)包括 `.github/skills`、`.claude/skills` 和 `.agents/skills`，审计宜标出各入口并按实际文件去重。

## 操作前能否阻止违规

| 机制 | 影响迁移的限制 |
| --- | --- |
| [Claude Code 权限规则](https://code.claude.com/docs/en/permissions) | `Read`、`Edit` 具有限定的工具和路径范围。子进程间接访问文件未必受同一规则控制。保护敏感文件还需核实进程实际可得权限。 |
| [Claude Code 钩子](https://code.claude.com/docs/en/hooks#block-the-action-when-a-hook-fails) | v2.1.295 起，命令型 `PreToolUse` 可设 `onFailure: "block"`，让脚本缺失、超时也阻止操作。模型判定的钩子仍有不确定性。 |
| [Copilot CLI 权限](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/allowing-tools)和[钩子](https://docs.github.com/en/copilot/reference/hooks-reference) | `--deny-tool` 只管当次会话。命令型 `preToolUse` 崩溃会拒绝，超时回到常规权限判定。云代理不能依赖 CLI 的 `permissionRequest`。 |

建议用无害夹具验证允许、拒绝、检查器故障和超时。若规则目标是阻止操作，事后 CI 无法挽回已经发生的副作用。只覆盖部分入口时，保留剩余风险和适用条件。

## 违规变更能否合并

1. 核对目标分支上[叠加的规则集与分支保护](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)。[分支规则接口](https://docs.github.com/en/rest/repos/rules#get-rules-for-a-branch)只列生效规则，不含评估中或已停用的规则。读取规则集详情时，仅有规则集写权限者能看见 `bypass_actors`。[传统分支保护接口](https://docs.github.com/en/rest/branches/branch-protection#get-branch-protection)另需管理读取权限。缺少权限时，例外或保护状态记为未知。
2. 将[必需检查名称及指定来源](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets#require-status-checks-to-pass-before-merging)与 GitHub 实际采用的提交和最近检查结果对应。启用合并队列时核对 `merge_group`。工作流被路径过滤可能一直等待，单个任务因条件跳过却可能报成功。[必需检查故障示例](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)
3. 本方案建议分开报告本地正反例、CI 是否实际执行、远端是否要求检查，以及是否观察到违规被阻止。还需核对谁能改动[工作流和检查脚本](https://docs.github.com/en/actions/reference/security/secure-use)。仅有工作流文件、一次绿色结果或模型审查意见时，不能据此删除原约束。
