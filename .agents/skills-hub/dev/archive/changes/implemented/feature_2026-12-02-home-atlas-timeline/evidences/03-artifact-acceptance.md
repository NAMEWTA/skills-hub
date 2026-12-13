# 03 静态制品与回退验收

从同一最终模板构建真实只读副本和隔离样例。项目集合一致性、全量原文锚点和公开文件内容经制品门禁。真实站从根路径预览，隔离站用 `/portfolio/atlas/`，实测前缀 404 及回首页。双击真实副本的 `dist/index.html`，可导航到时间线、单仓原文和全站搜索深链接。覆盖 Windows Chromium 的 HTTP 与本地文件浏览。HTTP 禁用脚本后可读取静态正文和使用原生展开。[票据](../tasks/03-artifact-acceptance.md) · [统计联验](04-public-statistics.md)

- `node temp/dev/2026-12-02-home-atlas-timeline/integration/implementation/verify-sites.mjs` 验证只读快照、撤登、异常输入、恢复与手动修订正文。修订一次在时间线、全文、分仓 JSON 与搜索索引同步可见。
- `node temp/dev/2026-12-02-home-atlas-timeline/integration/implementation/verify-atomic-guards.mjs` 在候选构建中改输入、另一次注入未声明分仓 JSON。两例拒绝切入，发布目录字节摘要一致，复原后为 `unchanged`。
- 本地升级演练在旧模板的隔离工程备份并更新 11 个文件，使用原站配置和锁定依赖构建。复用现有初始化入口及按文件合并，保留自定义和排除项。真实 Home 接入由 Lead 执行。[模板升级步骤](../../../../../../../../skills/home/home-website/references/website.md#更新已有模板)
- `npm run check` 通过。`npm run check:package` 通过当前 0.1.47 工作树的实际 tarball 安装，包含 73 个技能、1,570 个分发文件，Windows 主机因 EPERM 跳过 73 个 Claude 链接。`npm run check:full` 为 552 项、507 通过、23 失败、22 跳过。失败落在 CLI 安装、Claude 符号链接与初始化回滚用例。平台复验交发布阶段，日志见 `check-full.txt` 与 `check-package.txt`。

完整输入与输出快照、CLI 回显、浏览器截图和回放在 `temp/dev/2026-12-02-home-atlas-timeline/integration/implementation/`。本次 worker 交付是工作树、隔离制品与验收资料。实际 Home 升级、跨平台发布、版本及线上验收由 Lead 接续。
