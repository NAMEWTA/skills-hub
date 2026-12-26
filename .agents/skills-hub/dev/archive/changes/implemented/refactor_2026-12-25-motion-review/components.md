# 旧示例与独立组件对照

按原演示顺序找到对应的试玩页和接入指南。后续[精简记录](../refactor_2026-12-25-motion-curation/brief.md)保留了原标识与去处。已移出项不再提供提取，合并项使用箭头后的新标识。在已安装的 `.agents/skills/dev-ui-motion/` 目录执行 `node scripts/motion.mjs extract like-burst`，可将最后一项换成表内任一现役标识。也可以在[离线画廊](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/index.html)按动作搜索。

## 日常微交互

| 原顺序 | 试玩 | 标识与接入指南 | 当前分类 |
| --- | --- | --- | --- |
| 1 | [双星轨道加载 · 原版](../refactor_2026-12-25-motion-curation/review.html#orbit-pair) | `orbit-pair`（已移出） | 加载与进度 |
| 2 | [弹性拉伸开关](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/stretch-switch/index.html) | [`stretch-switch`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/stretch-switch/guide.md) | 开关与切换 |
| 3 | [点赞爆发计数](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/like-burst/index.html) | [`like-burst`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/like-burst/guide.md) | 按钮与操作 |
| 4 | [播放暂停变形](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/play-pause/index.html) | [`play-pause`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/play-pause/guide.md) | 按钮与操作 |
| 5 | [勾选复选框](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/check-mark/index.html) | [`check-mark`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/check-mark/guide.md) | 输入与表单 |
| 6 | [虚线旋转环](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/index.html) | [`dash-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/guide.md) | 加载与进度 |
| 7 | [发送飞箭按钮](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/send-arrow/index.html) | [`send-arrow`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/send-arrow/guide.md) | 按钮与操作 |
| 8 | [分段滑动切换 · 原版](../refactor_2026-12-25-motion-curation/review.html#segment-glide) | `segment-glide` → [`animated-background`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/guide.md) | 导航与标签 |
| 9 | [书签收藏填充](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/bookmark-fill/index.html) | [`bookmark-fill`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/bookmark-fill/guide.md) | 按钮与操作 |
| 10 | [展开搜索框 · 原版](../refactor_2026-12-25-motion-curation/review.html#search-expand) | `search-expand` → [`toolbar-dynamic`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/toolbar-dynamic/guide.md) | 输入与表单 |
| 11 | [提交收缩等待环](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/index.html) | [`submit-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/guide.md) | 按钮与操作 |
| 12 | [汉堡菜单叉号变形](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/menu-cross/index.html) | [`menu-cross`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/menu-cross/guide.md) | 导航与标签 |
| 13 | [复制上滚确认](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/copy-roll/index.html) | [`copy-roll`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/copy-roll/guide.md) | 按钮与操作 |
| 14 | [单线弹性滑块](../../../../../../../skills/dev/dev-ui-motion/assets/components/sliders/track-slider/index.html) | [`track-slider`](../../../../../../../skills/dev/dev-ui-motion/assets/components/sliders/track-slider/guide.md) | 滑块与调节 |
| 15 | [日月深色模式开关](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/sun-moon/index.html) | [`sun-moon`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/sun-moon/guide.md) | 开关与切换 |
| 16 | [线框立方体旋转](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/wire-cube/index.html) | [`wire-cube`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/wire-cube/guide.md) | 图标与图形 |
| 17 | [加购落袋角标](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/cart-drop/index.html) | [`cart-drop`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/cart-drop/guide.md) | 按钮与操作 |
| 18 | [关注状态切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/follow-tick/index.html) | [`follow-tick`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/follow-tick/guide.md) | 按钮与操作 |
| 19 | [单摆节拍图标 · 原版](../refactor_2026-12-25-motion-curation/review.html#pendulum) | `pendulum`（已移出） | 图标与图形 |
| 20 | [下载完成圆环](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/download-ring/index.html) | [`download-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/download-ring/guide.md) | 按钮与操作 |
| 21 | [扭转线束图标 · 原版](../refactor_2026-12-25-motion-curation/review.html#twist-lines) | `twist-lines`（已移出） | 图标与图形 |
| 22 | [星标放射收藏](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/favorite-star/index.html) | [`favorite-star`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/favorite-star/guide.md) | 按钮与操作 |
| 23 | [追光点状环 · 原版](../refactor_2026-12-25-motion-curation/review.html#dot-ring) | `dot-ring` → [`dash-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/guide.md) | 加载与进度 |
| 24 | [静音声波切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/mute-wave/index.html) | [`mute-wave`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/mute-wave/guide.md) | 按钮与操作 |
| 25 | [步进计数滚动](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/count-stepper/index.html) | [`count-stepper`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/count-stepper/guide.md) | 输入与表单 |
| 26 | [弹性分页指示点](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/page-dots/index.html) | [`page-dots`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/page-dots/guide.md) | 导航与标签 |
| 27 | [星形路径描边 · 原版](../refactor_2026-12-25-motion-curation/review.html#star-trace) | `star-trace` → [`path-trace`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/path-trace/guide.md) | 图标与图形 |
| 28 | [铃铛摇晃角标](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/bell-notify/index.html) | [`bell-notify`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/bell-notify/guide.md) | 提示与反馈 |
| 29 | [刷新旋转对勾](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/refresh-turn/index.html) | [`refresh-turn`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/refresh-turn/guide.md) | 按钮与操作 |
| 30 | [铰链开锁切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/hinge-lock/index.html) | [`hinge-lock`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/hinge-lock/guide.md) | 开关与切换 |
| 31 | [九点对角波纹](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dot-grid/index.html) | [`dot-grid`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dot-grid/guide.md) | 加载与进度 |
| 32 | [加号旋转对勾](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/add-check/index.html) | [`add-check`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/add-check/guide.md) | 按钮与操作 |
| 33 | [星座节点连线 · 原版](../refactor_2026-12-25-motion-curation/review.html#constellation) | `constellation`（已移出） | 图标与图形 |
| 34 | [图钉抬落置顶](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/pin-lift/index.html) | [`pin-lift`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/pin-lift/guide.md) | 按钮与操作 |
| 35 | [赞同拇指加一](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/thumb-plus/index.html) | [`thumb-plus`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/thumb-plus/guide.md) | 按钮与操作 |
| 36 | [圆角方框描边 · 原版](../refactor_2026-12-25-motion-curation/review.html#square-trace) | `square-trace` → [`path-trace`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/path-trace/guide.md) | 图标与图形 |

## 半秒动效

| 原顺序 | 试玩 | 标识与接入指南 | 当前分类 |
| --- | --- | --- | --- |
| 1 | [领取撒花反馈](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/claim-burst/index.html) | [`claim-burst`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/claim-burst/guide.md) | 提示与反馈 |
| 2 | [逐位进位数字滚轮](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/index.html) | [`flow-counter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/guide.md) | 数字与文字 |
| 3 | [提交胶囊缩圆变形 · 原版](../refactor_2026-12-25-motion-curation/review.html#submit-morph) | `submit-morph` → [`submit-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/guide.md) | 按钮与操作 |
| 4 | [输入校验错误抖动](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/error-shake/index.html) | [`error-shake`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/error-shake/guide.md) | 输入与表单 |
| 5 | [触点坐标水波涟漪](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/tap-ripple/index.html) | [`tap-ripple`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/tap-ripple/guide.md) | 提示与反馈 |
| 6 | [环形上传进度确认](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/upload-circle/index.html) | [`upload-circle`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/upload-circle/guide.md) | 加载与进度 |
| 7 | [列表拖拽抬起排序](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/drag-reorder/index.html) | [`drag-reorder`](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/drag-reorder/guide.md) | 拖拽与手势 |
| 8 | [骨架扫光内容替换](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/skeleton-swap/index.html) | [`skeleton-swap`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/skeleton-swap/guide.md) | 加载与进度 |
| 9 | [四点错峰弹跳加载](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/bounce-loader/index.html) | [`bounce-loader`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/bounce-loader/guide.md) | 加载与进度 |
| 10 | [晴云雨动态天气图标](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/weather-icon/index.html) | [`weather-icon`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/weather-icon/guide.md) | 图标与图形 |
| 11 | [密码明文眨眼切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/reveal-password/index.html) | [`reveal-password`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/reveal-password/guide.md) | 输入与表单 |
| 12 | [四位验证码联动输入](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/otp-entry/index.html) | [`otp-entry`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/otp-entry/guide.md) | 输入与表单 |
| 13 | [三步打勾进度条](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/step-track/index.html) | [`step-track`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/step-track/guide.md) | 加载与进度 |
| 14 | [归档纸片落箱回弹](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/archive-drop/index.html) | [`archive-drop`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/archive-drop/guide.md) | 按钮与操作 |
| 15 | [悬浮聚焦气泡提示](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/hint-bubble/index.html) | [`hint-bubble`](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/hint-bubble/guide.md) | 弹窗与浮层 |
| 16 | [重叠头像扇形展开](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/avatar-fan/index.html) | [`avatar-fan`](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/avatar-fan/guide.md) | 列表与内容 |
| 17 | [月付年付价格滚动切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/price-switch/index.html) | [`price-switch`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/price-switch/guide.md) | 开关与切换 |
| 18 | [日历跨行区间选择](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/date-range/index.html) | [`date-range`](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/date-range/guide.md) | 日期与时间 |
| 19 | [倒计时环形低时变色](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/deadline-ring/index.html) | [`deadline-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/deadline-ring/guide.md) | 日期与时间 |
| 20 | [趋势折线描边光点](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/spark-draw/index.html) | [`spark-draw`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/spark-draw/guide.md) | 图表与数据 |
| 21 | [错峰柱状生长高亮](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bar-growth/index.html) | [`bar-growth`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bar-growth/guide.md) | 图表与数据 |
| 22 | [面容扫描识别反馈](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/face-scan/index.html) | [`face-scan`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/face-scan/guide.md) | 提示与反馈 |
| 23 | [字素打字机光标](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/typewriter/index.html) | [`typewriter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/typewriter/guide.md) | 数字与文字 |
| 24 | [流光旋转描边按钮 · 原版](../refactor_2026-12-25-motion-curation/review.html#shine-upgrade) | `shine-upgrade` → [`border-trail`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/border-trail/guide.md) | 按钮与操作 |

## 仪表盘

| 原组合 | 试玩 | 标识与接入指南 | 当前分类 |
| --- | --- | --- | --- |
| 点阵柱图与指标微卡 | [点阵柱状图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/index.html) | [`dot-matrix-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/guide.md) | 图表与数据 |
| 点阵柱图与指标微卡 | [余额点阵峰群卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-balance-dots/index.html) | [`kpi-balance-dots`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-balance-dots/guide.md) | 卡片与面板 |
| 点阵柱图与指标微卡 | [收入频谱柱卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-income-bars/index.html) | [`kpi-income-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-income-bars/guide.md) | 卡片与面板 |
| 点阵柱图与指标微卡 | [预算光点进度条](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-budget-meter/index.html) | [`kpi-budget-meter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-budget-meter/guide.md) | 卡片与面板 |
| 斜纹阈值图与花瓣漏斗 | [斜纹阈值柱状图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/index.html) | [`hatched-threshold-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/guide.md) | 图表与数据 |
| 斜纹阈值图与花瓣漏斗 | [看板负载进度环](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/workload-rings/index.html) | [`workload-rings`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/workload-rings/guide.md) | 加载与进度 |
| 斜纹阈值图与花瓣漏斗 | [引线分段占比条](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/leader-proportion-bar/index.html) | [`leader-proportion-bar`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/leader-proportion-bar/guide.md) | 图表与数据 |
| 斜纹阈值图与花瓣漏斗 | [径向六瓣转化漏斗](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/index.html) | [`petal-funnel`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/guide.md) | 图表与数据 |
| 双期面积与砖纹归因图 | [双期面积对比擦洗图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/comparison-area-chart/index.html) | [`comparison-area-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/comparison-area-chart/guide.md) | 图表与数据 |
| 双期面积与砖纹归因图 | [砖纹归因柱与影响列表](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/brick-attribution-bars/index.html) | [`brick-attribution-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/brick-attribution-bars/guide.md) | 图表与数据 |
| 气泡矩阵与同心弧环 | [3D 气泡象限散点矩阵](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-chart/index.html) | [`bubble-quadrant-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-chart/guide.md) | 图表与数据 |
| 气泡矩阵与同心弧环 | [同心三环意图进度图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/concentric-intent-arcs/index.html) | [`concentric-intent-arcs`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/concentric-intent-arcs/guide.md) | 图表与数据 |
| 气泡矩阵与同心弧环 | [近四周高亮胶囊柱图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/capsule-week-bars/index.html) | [`capsule-week-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/capsule-week-bars/guide.md) | 图表与数据 |
| 竞品折线、韦恩与擦洗表 | [竞品超越多折线图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/crossover-line-chart/index.html) | [`crossover-line-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/crossover-line-chart/guide.md) | 图表与数据 |
| 竞品折线、韦恩与擦洗表 | [交互式韦恩重叠图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/venn-overlap-chart/index.html) | [`venn-overlap-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/venn-overlap-chart/guide.md) | 图表与数据 |
| 竞品折线、韦恩与擦洗表 | [行内折线擦洗联动表](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/scrub-sparkline-table/index.html) | [`scrub-sparkline-table`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/scrub-sparkline-table/guide.md) | 图表与数据 |
| 财务双波与双向现金流 | [多粒度双波对比曲线](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/granularity-spline-chart/index.html) | [`granularity-spline-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/granularity-spline-chart/guide.md) | 图表与数据 |
| 财务双波与双向现金流 | [斜纹轨道构成进度条](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/striped-breakdown-bars/index.html) | [`striped-breakdown-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/striped-breakdown-bars/guide.md) | 图表与数据 |
| 财务双波与双向现金流 | [双向镜像现金流柱图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/mirror-cashflow-chart/index.html) | [`mirror-cashflow-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/mirror-cashflow-chart/guide.md) | 图表与数据 |
| 财务双波与双向现金流 | [导出菜单与胶囊轻提示](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/export-action-toast/index.html) | [`export-action-toast`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/export-action-toast/guide.md) | 提示与反馈 |

另有[容器响应报表](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/responsive-report-shell/guide.md)保留宽度、筛选和表格联动。用 `node scripts/motion.mjs extract responsive-report-shell adaptive-report-table` 单取表格。
