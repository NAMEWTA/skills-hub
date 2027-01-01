# 双重验证与滚轮时长交付

用户提供的[两段视频](source/video.md)分别收录为[扫码开启双重验证](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/two-factor-setup/index.html)和[滚轮时长选择器](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/duration-wheel/index.html)。在 `dev-ui-motion` 目录搜索 `双重验证 扫码` 或 `时长 滚轮`。仅需原生代码时用 `node scripts/motion.mjs extract two-factor-setup` 和 `node scripts/motion.mjs extract duration-wheel`。

| 任务 | 结果 |
| --- | --- |
| [组件与回归](tasks/01-components.md) | [浏览器与提取](evidences/01-components.md)通过。双重验证离线演示只模拟结果，未接真实身份服务。录屏曲线为估算，未取得用户对成品的视觉确认。 |
| [提交与发布](tasks/02-release.md) | [本机检查与升级](evidences/02-release.md)和[0.1.97 正式版核验](../../../../deploy/npm/releases/2026-12-29-0.1.97.md)完成。Windows 本机因 `EPERM` 跳过 Claude 兼容链接。 |
