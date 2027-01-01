# Agent 工具加载圈交付与发布

[参考视频](source/video.md)中同一任务的等待、终端运行、Python 运行和回到等待已收录为 [Agent 工具加载圈](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/agent-activity-ring/guide.md)。可在本地[打开组件](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/agent-activity-ring/index.html)重播。控制工具、任务结束和缩放特写的边界见[规格](spec.md)。

| 任务 | 结果 |
| --- | --- |
| [组件与迁移](tasks/01-motion.md) | [浏览器复验](evidences/01-motion.md)覆盖卡片、详情、真实输入接管、独立宿主和双实例。曲线按录屏估算，未做实体触摸设备或真实读屏器测试，未取得用户对画面的逐帧确认。 |
| [修复发布检查并发布](tasks/02-release.md) | [跨平台验证和安装](evidences/02-release.md)已完成。修正项目上层别名误判，记录 Windows 兼容链接限制及既有任务索引的间歇失败。 |

[0.1.93 正式版及制品](../../../../deploy/npm/releases/2026-12-29-0.1.93.md)已核实。发布标签对应 `bd703cba`，后续 `bfe0d6b1` 修正画廊回放时序测试，三端验证通过，分发内容不变。
