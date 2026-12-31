# 安装与整体验收核对

[对应票据](../tasks/09-validation.md) · Windows，Node.js 24.21.0，2026-12-31 本地工作树

| 检查 | 当前结果 |
| --- | --- |
| `npm run check` | 95 个技能、3 条提示词、3593 条包内链接，以及入口、分域与材料检查通过 |
| `npm run check:full` | 849 项，820 通过，0 失败，29 跳过。有限状态示例与故障注入通过 |
| `npm run check:package` | 本地打包 2721 个文件，安装、重装、许可和制品资源核对通过，未发布 |
| 本仓副本 | 实际会话与反思包逐文件一致。开发导航与修复模板一致。保留本仓独立帮助、批次和视频入口的原有名称 |
| 独立安装 | 单装会话工具可列合成文件，安装反思包后才有索引工具。重装保留已写记录 |

本机 Windows 的 EPERM 使实际包验证跳过 95 个 Claude 链接，已实测技能本体和隔离目录联接。[两条合成请求](03-recovery.md)已演练。真实相对符号链接、不同宿主的自动选技与真实会话接入不在本次通过结论内。私人资料没有用作测试输入。

本机过程日志位于项目根 `temp/skills-hub/dev/2026-12-31-dev-context-history/integration/` 下的 `ondemand-full/`、`ondemand-package/` 和 `ondemand-flows/`，均不随 Git 提交。
