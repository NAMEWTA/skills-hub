# HomeRepo 项目门户交付

2026-12-12 按[会话授权](source/request.md)完成[规格](spec.md)中的三项工作。开发前将 `main` 从 `01fe22a` 快进至 `fbd452fa2da5165ced60fe2c668afacf56cbc7bf`，同步 44 次提交。验收后按用户指令推送功能提交 `9b0a55f` 和版本提交 `cfa9133`。[v0.1.58 发布核验](../../../../deploy/npm/releases/0.1.58.md)记录了 npm、GitHub 和公开包升级结果。

| 验收项 | 结果 |
| --- | --- |
| [Git 贡献明细与身份映射](evidences/01-data.md) | 区间与逐笔统计分开。174 次真实提交逐条比对通过。六仓样站的账号归并、合并去重、时间边界与隐私测试通过。 |
| [门户与交互](evidences/02-portal.md) | 项目介绍、卡片、原有日志、提交、两级排行和个人热力图可用。通过 9 种页面、5 档宽度的浏览器测试与离线包验证。 |
| [安装与升级](evidences/03-verify.md) | 原版模板升级和重复激活通过。最低支持 Node 版本通过 63 项相关测试。完整回归 609 项通过、4 项环境跳过、0 项失败。分发包实装通过。 |

[样站复现](prototype-review.md)使用模拟项目，包含 35 个 HTML 页面。离线包位于 `temp/dev/home-portal/HomeRepo-demo.zip`。正式启用时按[网站配置](../../../../../../../skills/home/home-website/references/contributors.md)确认项目和实际身份。本次只发布技能包，未向用户的 Home 写入演示资料，也未部署网站。

同步前，未跟踪的 `.agents/skills/system-herdr-core/` 与新版同路径文件重叠，已将旧目录保存在 `temp/dev/home-portal/before-sync-Bl3HjU/`。同步前的 `system-herdr/` 也有备份，原目录原样保留。

## 归档记录

2026-12-13 在 `ae29961` 复核。核对提交 `9b0a55f` 和 01–03 号报告，确认门户模板及升级支持已交付。见 [v0.1.58 发布核验](../../../../deploy/npm/releases/0.1.58.md)。

按 `feature` 从 `.agents/dev/changes/2026-12-12-home-portal/` 归入 `.agents/dev/archive/changes/implemented/feature_2026-12-12-home-portal/`。
