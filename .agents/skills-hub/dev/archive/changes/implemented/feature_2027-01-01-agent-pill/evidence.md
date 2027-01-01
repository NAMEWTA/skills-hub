# 多 Agent 进度胶囊交付

[收录与验证](tasks/01-component.md)完成。[独立试玩](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/index.html)支持手动展开、回放、切换节奏和明暗主题。在画廊搜索“多 Agent 进度胶囊”，或在 `dev-ui-motion` 目录运行 `node scripts/motion.mjs extract agent-progress-pill`。[接入指南](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/guide.md)说明如何用任务快照替换演示数据。

[复验记录](evidences/01-component.md)涵盖几何、回放、提取、双实例、安装、打包与整库测试。Windows 已刷新 `.agents` 本体，创建 Claude 兼容链接时遇到 `EPERM`。成品采用中文文案和独立绘制的图形，曲线按[参考帧](source/video.md)估算，未经用户确认。

代码及安装副本随提交 `78e771dc` 交付。组件和本地安装的验证见上文，公开包与标签的比对结果见 [v0.1.104 发布核验](../../../../deploy/npm/releases/2027-01-01-0.1.104.md)。
