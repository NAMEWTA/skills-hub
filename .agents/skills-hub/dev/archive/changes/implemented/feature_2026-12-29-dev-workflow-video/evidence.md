# 开发技能分工与演示视频交付

[11 项要求](source/request.md)和[后续实施授权](source/implementation.md)已按[规格](spec.md)交付。对照[任务清单](plan.md)，15 张票据均有同名报告。[实现提交](https://github.com/NAMEWTA/skills-hub/commit/0d01ba6998b4845ef8c92d088408a04e8c0164df)包含当时工作区的 Home 网站统计联动与设置保护。[发布提交](https://github.com/NAMEWTA/skills-hub/commit/0d2c4da072f681aa12b8d48c6e4305b8eef38f95)同步使用指南、方法归属、学习资料与版本。公开包与安装复验见 [v0.1.96 发布记录](../../../../deploy/npm/releases/2026-12-29-0.1.96.md)。

## 入口与方法

| 交付 | 验证 |
| --- | --- |
| 开发域 45 个入口调整到 43 个，办公域 7 个调整到 8 个。原进展短片保留在独立的 `offices-status-video` 中。用户可以从主题、项目、代码或教材开始 | [迁移与单装](evidences/01-video-move.md)、[四种编排](evidences/02-video-story.md)、[渲染与错误处理](evidences/03-video-render.md)、[成片实测](evidences/04-video-acceptance.md) |
| `dev-goal` 处理多个 Change，保留 `program.md`。`dev-plan` 仍处理单份规格。`dev-help` 的 16 份参考资料、十章指南与示例迁入 `dev-workflow`，独立入口退出 | [批次接续](evidences/05-dev-goal.md)、[帮助归并](evidences/14-workflow-help.md) |
| 区分个人偏好、通用技能编写与文稿润色，分开面向读者的历史汇报与恢复工作的证据 | [个人偏好](evidences/06-personalize.md)、[历史用途](evidences/07-history.md)、[编写规范](evidences/08-authoring.md) |
| 需求简报、查重分诊、工单操作各有归属。接入、分诊、修复可以分别启用，交接时核对证据版本与来源 | [事项处理](evidences/09-issue-routing.md)、[工单交接](evidences/10-issue-handoff.md) |
| 通用委派简报归 `dev-parallel`，行为判据归 `dev-guardrails`，测试实践归 `dev-tdd`。第 10 项沿用计划解释，测量判据归 `dev-guardrails`，性能实验归 `dev-benchmark` | [委派](evidences/11-delegation.md)、[行为测试](evidences/12-behavior-tests.md)、[数字与实验](evidences/13-measurement.md) |

## 验收范围

[整合验证](evidences/15-integration.md)覆盖 20 组预览与安装、旧版识别、定制文件保护、跨域组合及完整包检查。四条本机样片均生成 MP4 和 SRT，核对了稳定区间、转场和末帧，听核了教学样片的 11 句中文配音。样片与运行原件留在项目根 `temp/skills-hub/dev/workflow-video-096/`，分发包内保留可重做的[分镜与配图](../../../../../../../skills/offices/offices-status-video/assets/storyboard.md)。

未用手机真机或外放设备测试。Windows 本机因权限限制跳过 Claude 目录链接。职责分工采用相邻意图走查、实装和本地用例，未在所有宿主做自然语言盲测，未向真实工单写入数据或启动后台协作。
