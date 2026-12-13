# 03 双宿主产物对照验收

[原票](../tasks/03-host-parity.md)的 D1 已实施。现有[审查基线](../../../../../../../../skills/dev/dev-review/references/review-baseline.md)按产品承诺引导至[双宿主产物对照](../../../../../../../../skills/dev/dev-review/references/host-parity.md)。采用固定 DeepSeek 来源 `dsh-pre-push-checks/SKILL.md` 的双端构建、比较字段和有理由的例外维护。构建命令取自目标项目，实际入口由 `dev-verify` 驱动。

用 Node.js v24.21.0 运行 `node temp/dev/upstream-dev-implementation/methods/run-host-parity.mjs`。两个临时入口用同一租户输入生成模型所见的提示词、工具 schema、上下文、技能和 agent 条目，保存两端原始 JSON。

- 仅桌面端改动时，报告指出 `tools.lookup.parameters.required`，列出 SDK 的 `["query"]` 与桌面端的 `[]`。
- 登记桌面端从选区补查询的理由后，同一差异只列为已知。恢复两端相同后报告陈旧例外；去掉例外记录时无差异。
- 两端分别承诺不同的必填规则时，独立核对各自契约；没有联合一致性结论。

运行原件在 `temp/dev/upstream-dev-implementation/methods/` 下的 `host-parity.log`、`host-*.capture.json` 与夹具入口。证据覆盖本仓方法在最小双端项目上的应用。
