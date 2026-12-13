# 10 核对非模态浮层和复合控件的可见焦点

**规格条款**　D7，见[当前规格](../spec.md)。

**直接依赖**　[02](02-independent-zh.md) 的浏览器指南。

## 交付

非模态浮层开启时，键盘焦点可能已落到后台元素，但整个焦点控件被浮层遮挡。截图无操作和只读 DOM 都可能错判。

在 [dev-ui-design 交互审查](../../../../../../../../skills/dev/dev-ui-design/references/interaction-review.md) 增加此类浮层和复合控件的走查分支。说明受测视口、初始焦点、Tab/Shift+Tab、关闭与归还。依据项目的目标浏览器核对回退。调用 dev-verify 保存操作和两种观测，API 细节使用对应中文指南。[非模态浮层](../../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-components/dialog.md)

## 验收

在有后台可聚焦控件与可移动非模态面板的最小页面，先复现一次完全遮挡，记录活动元素、视口和可见位置。修复后按相同键序复验遮挡和关闭后的焦点。

在同页放置有页眉的日期条，使初始视图滚动到今天。加载时焦点保留在正常文档路径，Tab 进入日期条时落到今天，方向键可前后移动。用普通消息流作对照，保留正常 Tab 顺序，并验证显式跳转能让读屏焦点到达优先内容。原有菜单键盘与触摸走查仍可独立使用。[初始滚动目标与键盘访问](../../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-behaviors/scroll-target-on-load.md)

## 进度

已实施并通过 Chromium 原生分支与显式回退分支的键盘复验。见[同名报告](../evidences/10-visible-focus.md)。
