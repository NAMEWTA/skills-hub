# 10 独立分发与组合验证

[原票](../tasks/10-package-scenarios.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

## 两份随包示例复验

`npm run check`、`npm run check:package`、`npm run check:full` 最终均通过。真实 npm 包 1731 个文件，全装后两份剧本的必需和条件技能均可定位。Windows EPERM 跳过 75 个 Claude 链接。单装另由[剧本测试](08-debug-issue.md)验证缺口。

首次完整测试期间示例发生编辑，全装时源包和目标摘要不一致，安装器回滚。固定文件后重新执行整套测试，625 通过、26 跳过、0 失败。原件见 `examples-check-full.log` 与 `examples-final-check*.log`。

## 上一轮场景剧本复验

Windows、Node.js 24.21.0。`npm run check`、`npm run check:full` 和 `npm run check:package` 均通过。651 项测试中 625 项通过、26 项跳过、0 失败。真实分发包包含 75 个技能、1733 个文件，单装及混装项目分别检查四份示例。Windows EPERM 跳过 75 个 Claude 链接。临时原件为 `scene-check.log`、`scene-check-full.log`、`scene-check-package.log` 和 `scene-isolated/`。本轮用隔离进程和模拟答复验证恢复，未单独启用另一宿主或外部服务。

## 首轮实施记录

以下记录对应改版前的原始样本，现行格式以[场景剧本设计](../playbook.md#正文约定)为准。

整合审查按规格与规范两轴分别执行。已修复未选域冲突、分批迁移 ops 忽略失效、写入中断并发变化、旧主题放行过早和检查器漏报分支等问题。统一 README、帮助、版本说明生成、知识导航及来源声明。

## 实际核对

`npm run check` 通过，71 个自有技能、75 个总包、15 个材料项目。`npm run check:full` 最终 650 项，624 通过、26 跳过、0 失败，状态图回放完成。初轮 CLI 旧断言仍期望未选域一起移动，后续补了选中与未选对照和切换失败提示。`npm run check:package` 实际打包 1733 个文件，单装四包、选 tools、混装、全装、重装及读取资源成功。版本为工作树现有 0.1.60，本次没有发布。

本地 Codex 运行两条独立安装路线，见[跨会话开发](07-resume-development.md)、[周期报告](09-periodic-report.md)。[结构反例](06-check-playbook.md)可通过静态检查，人工走查在未确认规格前阻断。实际目录恢复见[修复演练](02-repair-records.md)与[入口切换](04-herdr-handoff.md)。

## 证据边界

本机 `check-final.log`、`all.log`、`npm-final.log` 分别保留三项检查。Windows EPERM 使实际分发包 75 个 Claude 链接跳过。四个原失败用例加实际权限探测，三个以联接验证补链锁和断链保留，一个相对链接随项目搬动用例明确跳过。其余跳过含平台、权限和依赖条件。未实测 Claude 等其他宿主、远程 worker、线上部署、真实发版、消息投递或 UI 修复。
