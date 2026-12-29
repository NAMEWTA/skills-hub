# 跨领域工具与流程辅助

各包独立选装。跨域传标识和回执，不互引资料路径。

- 操作 Gitea 用 `tools-gitea`。
- `tools-playbook` 按路径或 `./playbooks/AGENTS.md` 找剧本。共用规则查 `./playbooks/common/AGENTS.md`。
- 无原领域记录且需接续时才用 `./runs/<run-id>.md`。
- 点名 `tools-herdr-core` 时读 `./herdr-core/` 指定主题。旧 `./herdr/` 仅用于原任务交接。
- `tools-doctor` 升级技能、迁移资料、修链和清理已核实的旧目录。Home 诊断和仅检查均只读。
- 用户主动运行 `tools-prompt-audit` 时全量审计，报告存 `./prompt-audit/`，确认后实施。

业务目录按需建立。工具运行原件归项目根 `temp/skills-hub/tools/`。
