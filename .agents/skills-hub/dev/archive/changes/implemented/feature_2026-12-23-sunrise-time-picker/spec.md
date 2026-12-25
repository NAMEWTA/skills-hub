# 全天提醒时间选择器

按用户指定的 [HUHU B2 原型](https://github.com/NAMEWTA/huhu/tree/9e591f9213eaeca08f765bbc19a251ef4db67c01/.agents/skills-hub/dev/changes/2026-12-22-git-graph-and-vault-files/prototype)「任务 → 提醒 → 添加提醒」，原地替换 `dev-ui-motion` 的 `date-time/sunrise-time-picker`。`time-arc.js` 和 `time-arc.css` 定义动效，`workspace.js` 定义步进。用户截图（SHA-256 `b54f87069b1e46ca1fa5c7299280696d7146923836973e33b031638f8716c73c`）对应夜间 02:20、5 分钟吸附、02:05 / 02:00 / 02:35；用它作为演示初态，原型新增提醒的 19:00 不是组件默认值。用户指定的是这张卡的标准，不改 HUHU、不收录外围弹窗或任务数据。

验收：横坐标等分全天，连续跟手，松手吸附，取消还原。检查 06/12/17/19 时段、日月光晕、变位滚动、扫光收束、精确输入、快捷步进与当天边界。保留离线独立页、画廊双节奏、键盘、触摸、减少动效、强制颜色、提取和多实例卸载。回放轨迹为组件演示补充，不模拟保存或通知。