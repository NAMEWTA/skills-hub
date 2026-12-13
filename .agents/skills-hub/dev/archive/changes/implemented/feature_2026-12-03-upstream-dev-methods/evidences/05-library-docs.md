# 05 库文档站审计验收

[原票](../tasks/05-library-docs.md)的 D3 已实施。[写作入口](../../../../../../../../skills/dev/dev-writing/SKILL.md)按任务读取[库文档站](../../../../../../../../skills/dev/dev-writing/references/library-docs.md)。方法采用 Matt `in-progress/perfect-docs/` 的正文及六份方法参考，保留学习图、快速入门、指南、参考、折叠示例、五项检查和人工文风审查。生成参考须检查签名和人工说明，稳定地址期限与是否入 CI 沿用项目约定。

用 Node.js v24.21.0 运行 `node temp/dev/upstream-dev-implementation/methods/run-library-docs.mjs`。

- 从文档提取并运行 CLI 快速入门和库 API 快速入门。库示例包含收起的 import，两条路径都得到 `Label: reader`。将公开导出 `label` 改成 `displayLabel` 后，Node 模块链接定位到陈旧示例导入。接口覆盖同时列出缺失的 `displayLabel` 和陈旧的 `label` 条目。语义链接检查还指出指南去向陈旧。
- 移动学习标题并去掉旧锚点时，响应仍为 HTTP 200，链接检查发现 `#labels` 没有目标。恢复别名后，在 Chromium 中点击旧发布链接，确认浏览器的 `:target` 为 `labels`，紧邻的新标题是 `Display labels`。
- 人工审查指出 `learn.html:5` 在定义 `label policy` 以前要求读者选择它，并给出调整顺序的方法。用“润色保留旧文档链接的 PR 说明”走写作入口，直接产出了包含行为及实测结果的正文。

运行原件在 `temp/dev/upstream-dev-implementation/methods/` 下的 `library-docs.log`、`library-docs-browser.json` 和 `pr-writing-example.md`。验收用最小本地库、HTML 文档和手写参考页，生成式参考与远端发布流程由各目标项目验证。
