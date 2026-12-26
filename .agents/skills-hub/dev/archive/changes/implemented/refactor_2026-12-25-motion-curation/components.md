# 119 项逐件取舍

[返回提案](brief.md)　[并排试玩](review.html)　[融合与移出理由](decisions.md)

沿用精简前的 119 个目录及当时的设计判断。现役项点中文名试玩，点标识读指南。标为原版的条目链接到历史去处，合并项请使用箭头后的标识。[现役组件索引](../../../../../../../skills/dev/dev-ui-motion/references/catalog.md)列出当前 105 件。

[按钮与操作](#按钮与操作)　[卡片与面板](#卡片与面板)　[日期与时间](#日期与时间)　[提示与反馈](#提示与反馈)　[拖拽与手势](#拖拽与手势)　[图标与图形](#图标与图形)　[输入与表单](#输入与表单)　[列表与内容](#列表与内容)　[导航与标签](#导航与标签)　[弹窗与浮层](#弹窗与浮层)　[加载与进度](#加载与进度)　[滑块与调节](#滑块与调节)　[开关与切换](#开关与切换)　[局部过渡](#局部过渡)　[数字与文字](#数字与文字)　[图表与数据](#图表与数据)

## 按钮与操作

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [加号旋转对勾](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/add-check/index.html) [`add-check`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/add-check/guide.md) | [场景保留](review.html#add-check) | 对比清单里快速加入或撤回 | 两笔加号折成勾，落点就在原按钮。保留紧凑图标，关注关系仍交给带文字的关注按钮。 |
| [归档纸片落箱回弹](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/archive-drop/index.html) [`archive-drop`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/archive-drop/guide.md) | [首选](review.html#archive-drop) | 收件箱逐条归档 | 悬停只露出纸片，归档成功才落箱。图形说明内容去了哪里，列表无需再弹一层成功提示。 |
| [书签收藏填充](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/bookmark-fill/index.html) [`bookmark-fill`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/bookmark-fill/guide.md) | [首选](review.html#bookmark-fill) | 阅读器保存稍后读 | 书签下沉并填满，静止后仍能认出已保存。长列表反复点击也无需看一圈粒子。 |
| [环绕描边流光](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/border-trail/index.html) [`border-trail`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/border-trail/guide.md) | [精修](review.html#border-trail) | 渲染中或短暂强调主操作 | 边缘有一处亮点就够。吸收升级按钮只跑一圈的触发方式，把暂停演示移出业务按钮。 |
| [加购落袋角标](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/cart-drop/index.html) [`cart-drop`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/cart-drop/guide.md) | [精修](review.html#cart-drop) | 购物车确认加购 | 物品落袋比整张卡片弹跳清楚。当前角标画死为 1，改用接口返回的件数，失败时维持原值。 |
| [复制上滚确认](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/copy-roll/index.html) [`copy-roll`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/copy-roll/guide.md) | [首选](review.html#copy-roll) | 代码块与邀请链接复制 | 图标与短词同槽上滚，成功就地可见。等剪贴板写入兑现，失败保留原文本供手动复制。 |
| [下载完成圆环](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/download-ring/index.html) [`download-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/download-ring/guide.md) | [场景保留](review.html#download-ring) | 导出文件准备与下载 | 向下箭头给出文件去向，等待弧只表示忙碌。拿得到真实字节数时另选确定进度条。 |
| [星标放射收藏](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/favorite-star/index.html) [`favorite-star`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/favorite-star/guide.md) | [精修](review.html#favorite-star) | 邮件标星或优先级 | 星标与书签可同时存在。去掉旋转和放射同时抢眼的情况，保留实心终态和一次短促放射。 |
| [关注状态切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/follow-tick/index.html) [`follow-tick`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/follow-tick/guide.md) | [场景保留](review.html#follow-tick) | 人物与作者关注关系 | 关注后胶囊出现文字和勾，能说清关注对象的关系。接入时按本地化文案预留最长宽度。 |
| [多色光晕 · 原版](review.html#glow-effect) `glow-effect`（已移出） | [移出](review.html#glow-effect) | 多色边缘光效 | 六种光晕模式主要改变气氛，外溢容易污染邻钮。常用强调改用单次描边，放弃多色呼吸与换色预设。 |
| [点赞爆发计数](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/like-burst/index.html) [`like-burst`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/like-burst/guide.md) | [首选](review.html#like-burst) | 内容点赞并显示总数 | 爱心填充和总数滚动指向同一结果。只在新增时散开，撤销时让数字安静退回。 |
| [磁吸按钮](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/magnetic/index.html) [`magnetic`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/magnetic/guide.md) | [场景保留](review.html#magnetic) | 作品页单一主操作 | 固定外圈、移动内层，让指针靠近时有吸附感。限有精确指针和充足留白的场景，密集行按钮不用。 |
| [静音声波切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/mute-wave/index.html) [`mute-wave`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/mute-wave/guide.md) | [场景保留](review.html#mute-wave) | 播放器静音与恢复 | 声波有无直接读出状态，视觉词汇与音量一致。用播放器真实静音值同步。 |
| [图钉抬落置顶](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/pin-lift/index.html) [`pin-lift`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/pin-lift/guide.md) | [场景保留](review.html#pin-lift) | 会话与笔记置顶 | 图钉落到基线能交代位置固定。保留它和收藏的区别，列表若重排，位置变化由列表负责。 |
| [播放暂停变形](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/play-pause/index.html) [`play-pause`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/play-pause/guide.md) | [首选](review.html#play-pause) | 播放与暂停 | 三角与双竖线沿同一中心变形，余光能看懂。等播放器事件同步，缓冲另给状态。 |
| [刷新旋转对勾](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/refresh-turn/index.html) [`refresh-turn`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/refresh-turn/guide.md) | [场景保留](review.html#refresh-turn) | 保留旧结果的数据刷新 | 原位转动只占一个图标位，勾线说明已更新。失败能重试，刷新中不清空现有列表。 |
| [发送飞箭按钮](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/send-arrow/index.html) [`send-arrow`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/send-arrow/guide.md) | [场景保留](review.html#send-arrow) | 发送消息或邀请 | 箭头飞离解释发出，提交收缩无法替代方向感。失败须保留草稿，等待期间防止重复发送。 |
| [流光旋转描边按钮 · 原版](review.html#shine-upgrade) `shine-upgrade` → [`border-trail`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/border-trail/guide.md) | [并入 `border-trail`](review.html#shine-upgrade) | 升级入口短时强调 | 只带走聚焦或移入时的一圈边光。删除专属 PRO 外壳和点击文字二次弹跳，动作交给宿主。 |
| [提交胶囊缩圆变形 · 原版](review.html#submit-morph) `submit-morph` → [`submit-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/guide.md) | [并入 `submit-ring`](review.html#submit-morph) | 异步表单提交 | 吸收实心内层收圆、非 Promise 拒绝和等待禁用语义。去掉第二套状态机及固定橙色成功圆。 |
| [提交收缩等待环](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/index.html) [`submit-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/guide.md) | [精修](review.html#submit-ring) | 提交、保存和原位重试 | 保留等待环、勾线和回展结果。合入内层收缩与严格请求判断，文案改为宿主可配。 |
| [赞同拇指加一](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/thumb-plus/index.html) [`thumb-plus`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/thumb-plus/guide.md) | [场景保留](review.html#thumb-plus) | 不公开总数的赞同反馈 | 拇指短暂抬起并飘出 +1，适合紧凑问答。只说明本次动作，不强制引入爱心、总数或粒子。 |

## 卡片与面板

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [详情展收卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/disclosure/index.html) [`disclosure`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/disclosure/guide.md) | [首选](review.html#disclosure) | 账单摘要与订单明细 | 总额留在原位，下面展开费用构成。没有一组互斥问题时，单卡比手风琴更合适。 |
| [余额点阵峰群卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-balance-dots/index.html) [`kpi-balance-dots`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-balance-dots/guide.md) | [场景保留](review.html#kpi-balance-dots) | 低分辨率的活动强度概览 | 五档点阵擅长表现强弱区间。选择某列读等级，金额仍以标题读数为准，不从光点反推余额。 |
| [预算光点进度条](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-budget-meter/index.html) [`kpi-budget-meter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-budget-meter/guide.md) | [精修](review.html#kpi-budget-meter) | 预算消耗与上限 | 保留一条进度轨和独立上限刻度。把临界、超额和零收入的读数写清，光点不能盖住界线。 |
| [收入频谱柱卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-income-bars/index.html) [`kpi-income-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/kpi-income-bars/guide.md) | [场景保留](review.html#kpi-income-bars) | 月度收入与按日检查 | 卡头看总额，密集细柱查某天。接入时明确每格单位，避免把示例倍率当作实际金额。 |
| [分层渐进模糊](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/progressive-blur/index.html) [`progressive-blur`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/progressive-blur/guide.md) | [场景保留](review.html#progressive-blur) | 图片底部叠加字幕 | 渐进模糊只服务文字可读性，主体仍需清晰。浅深两类底图都可读时，可省掉整层滤镜。 |
| [三端容器响应报表台](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/responsive-report-shell/index.html) [`responsive-report-shell`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/responsive-report-shell/guide.md) | [精修](review.html#responsive-report-shell) | 宽表进入侧栏或手机 | 表格变卡片时筛选仍在，值得独立保留。默认先展示可读报表，把模拟设备和缩放标尺放到演示选项。 |
| [指针聚光](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/spotlight/index.html) [`spotlight`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/spotlight/guide.md) | [场景保留](review.html#spotlight) | 展览或项目封面聚焦 | 局部亮斑告诉用户指针在哪一张，卡面不变形。整片鼠标区域只选一个跟随效果。 |
| [透视倾斜卡片](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/tilt/index.html) [`tilt`](../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/tilt/guide.md) | [场景保留](review.html#tilt) | 票券、实体卡面和藏品预览 | 透视能说明薄片与材质。保留平面命中和回正，避免在可拖动列表中争用手势。 |

## 日期与时间

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [日历跨行区间选择](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/date-range/index.html) [`date-range`](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/date-range/guide.md) | [精修](review.html#date-range) | 跨行选择日期范围 | 保留两端和跨周连续色带。补月份、星期参照与不可选日期反馈，不能把裸日号样例当完整日历。 |
| [倒计时环形低时变色](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/deadline-ring/index.html) [`deadline-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/deadline-ring/guide.md) | [场景保留](review.html#deadline-ring) | 倒计时和限时确认 | 数字给精确剩余时间，环表示余量。低时变化只增强提醒，切回前台依墙钟重算。 |
| [昼夜弧形时间选择器](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/sunrise-time-picker/index.html) [`sunrise-time-picker`](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/sunrise-time-picker/guide.md) | [首选](review.html#sunrise-time-picker) | 提醒时间与全天时段设置 | 弧线、光点、数字和天空同时解释一个时间值。拖动看连续位置，键盘和文本框负责精确输入。 |

## 提示与反馈

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [铃铛摇晃角标](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/bell-notify/index.html) [`bell-notify`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/bell-notify/guide.md) | [精修](review.html#bell-notify) | 通知入口与未读数 | 铃舌反向摆动很有辨识度。仅新增未读时响动，示例角标 1 换成真实数量，清空时静默。 |
| [领取撒花反馈](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/claim-burst/index.html) [`claim-burst`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/claim-burst/guide.md) | [场景保留](review.html#claim-burst) | 首次达成、领取与奖励 | 反馈有庆祝意味，适合低频且已确认成功的事件。一次只选彩纸或表情，保存操作不用。 |
| [导出菜单与胶囊轻提示](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/export-action-toast/index.html) [`export-action-toast`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/export-action-toast/guide.md) | [首选](review.html#export-action-toast) | 列表导出与复制分享链接 | 菜单收起后同一轻提示反馈真实结果。连选时旧结果失效，提示不堆成一列。 |
| [面容扫描识别反馈](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/face-scan/index.html) [`face-scan`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/face-scan/guide.md) | [场景保留](review.html#face-scan) | 有实际面容核验的专用终端 | 扫线到笑脸能交代核验结果。仅在宿主确有匹配流程时使用，普通登录与通用等待不推荐。 |
| [404 图形跳跃换位](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/shape-hop-404/index.html) [`shape-hop-404`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/shape-hop-404/guide.md) | [场景保留](review.html#shape-hop-404) | 品牌错误页与空页 | 四块图形换位提供记忆点，错误说明和返回入口保持稳定。普通表单错误仍用字段反馈。 |
| [触点坐标水波涟漪](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/tap-ripple/index.html) [`tap-ripple`](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/tap-ripple/guide.md) | [场景保留](review.html#tap-ripple) | 触屏大面积可点击区域 | 波纹从手指落点展开，能确认点到哪一块。小型图标已有明确按压态时不用叠加。 |

## 拖拽与手势

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [列表拖拽抬起排序](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/drag-reorder/index.html) [`drag-reorder`](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/drag-reorder/guide.md) | [首选](review.html#drag-reorder) | 可排序清单与队列 | 抬起的对象始终是同一行，邻行让位。键盘、拖动、取消和放下后的次序都能核对。 |
| [拖动对比图](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/image-comparison/index.html) [`image-comparison`](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/image-comparison/guide.md) | [首选](review.html#image-comparison) | 修图、改版或处理前后对照 | 一条分界线共享同一画面坐标，差异直接可见。对齐裁切后再谈视觉变化。 |

## 图标与图形

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [星座节点连线 · 原版](review.html#constellation) `constellation`（已移出） | [移出](review.html#constellation) | 关联网络气氛图 | 五个点游移时没有真实节点身份或边权，容易让人以为关系在变化。没有图数据时用静态标志。 |
| [单摆节拍图标 · 原版](review.html#pendulum) `pendulum`（已移出） | [移出](review.html#pendulum) | 单摆节拍装饰 | 点一次摆一轮，既不给剩余时间也不跟随节拍。舍弃纯摆动，计时和等待分别选倒计时环与忙碌环。 |
| [圆角方框描边 · 原版](review.html#square-trace) `square-trace` → [`path-trace`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/path-trace/guide.md) | [精修并改名 `path-trace`](review.html#square-trace) | 标志或闭合路径的描边 | 固定轮廓上只让亮段行进。吸收星形的任意路径能力，改名 path-trace，保留圆角框作默认轮廓。 |
| [星形路径描边 · 原版](review.html#star-trace) `star-trace` → [`path-trace`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/path-trace/guide.md) | [并入 `path-trace`](review.html#star-trace) | 品牌轮廓追光 | 保留自定义路径和点划尾段。去掉星体自转，避免轮廓和高光同时运动，星形路径留作接入例子。 |
| [扭转线束图标 · 原版](review.html#twist-lines) `twist-lines`（已移出） | [移出](review.html#twist-lines) | 交叉线束装饰 | 十一条细线在中心交叠，小图标中难辨前后，没有对接输入。放弃编织纹理，空间投影仍有线框立方体。 |
| [晴云雨动态天气图标](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/weather-icon/index.html) [`weather-icon`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/weather-icon/guide.md) | [场景保留](review.html#weather-icon) | 列表里的紧凑天气状态 | 一枚图标就能区分晴、云和太阳雨。整张天气卡的时序和温度对窄行过重。 |
| [线框立方体旋转](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/wire-cube/index.html) [`wire-cube`](../../../../../../../skills/dev/dev-ui-motion/assets/components/icons/wire-cube/guide.md) | [场景保留](review.html#wire-cube) | 三维工具的预览占位 | 几条投影边就能表现深度，八顶点的投影方法可迁移到模型工具。不要把它当所有页面的加载器。 |

## 输入与表单

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [勾选复选框](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/check-mark/index.html) [`check-mark`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/check-mark/guide.md) | [首选](review.html#check-mark) | 多选表单和偏好勾选 | 原生复选框负责值与键盘，勾线补足选中过程。多选和立即生效的开关保持区分。 |
| [步进计数滚动](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/count-stepper/index.html) [`count-stepper`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/count-stepper/guide.md) | [首选](review.html#count-stepper) | 数量、席位与购物车调整 | 两端按钮固定，数字在中间进退。连续点按不改变手指落点，到达边界要能感知。 |
| [输入校验错误抖动](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/error-shake/index.html) [`error-shake`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/error-shake/guide.md) | [首选](review.html#error-shake) | 表单校验失败 | 抖动指出错误字段，文字给出可执行的补救。输入修正后消退，减少动效时信息仍完整。 |
| [四位验证码联动输入](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/otp-entry/index.html) [`otp-entry`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/otp-entry/guide.md) | [首选](review.html#otp-entry) | 短验证码输入和粘贴 | 单个输入框支撑多格呈现，整段粘贴与选区操作顺手。填满和服务端通过应分开表达。 |
| [密码明文眨眼切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/reveal-password/index.html) [`reveal-password`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/reveal-password/guide.md) | [首选](review.html#reveal-password) | 密码显隐 | 同一输入框保留选区，短暂查看后可以立即恢复掩码。失焦和离开页面的恢复行为值得直接借用。 |
| [展开搜索框 · 原版](review.html#search-expand) `search-expand` → [`toolbar-dynamic`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/toolbar-dynamic/guide.md) | [并入 `toolbar-dynamic`](review.html#search-expand) | 空间受限的站内搜索 | 保留输入回调和中文选词保护。独立放大镜与工具栏解决同一搜索任务，移除这套外观。 |
| [搜索工具栏变形](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/toolbar-dynamic/index.html) [`toolbar-dynamic`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/toolbar-dynamic/guide.md) | [精修](review.html#toolbar-dynamic) | 搜索工具栏折叠 | 按用户复审保留双按钮短栏。展开后原位出现返回键和输入框，收起时保留草稿，焦点跟随操作。 |

## 列表与内容

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [手风琴问答](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/accordion/index.html) [`accordion`](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/accordion/guide.md) | [场景保留](review.html#accordion) | 常见问题与成组折叠内容 | 成组标题建立层次，按内容高度展开。保留问答导航，账单单项展开仍用详情卡。 |
| [分组错峰入场](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/animated-group/index.html) [`animated-group`](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/animated-group/guide.md) | [场景保留](review.html#animated-group) | 新结果分组入场 | 同一批内容出现时用少量错峰建立阅读顺序。长列表限制总等待，筛选后不强制整页重播。 |
| [重叠头像扇形展开](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/avatar-fan/index.html) [`avatar-fan`](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/avatar-fan/guide.md) | [场景保留](review.html#avatar-fan) | 参与人摘要与名单预览 | 头像重叠节省空间，展开后识别人和余数。保留完整可访问名称，不能仅靠色块区分。 |
| [无缝连续滚动](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/infinite-slider/index.html) [`infinite-slider`](../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/infinite-slider/guide.md) | [精修](review.html#infinite-slider) | 非交互品牌标志带 | 保留无缝衔接和暂停。默认静置或进入视口后限次播放，副本不放可点击元素，避免持续分散注意。 |

## 导航与标签

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [共享滑动底色](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/index.html) [`animated-background`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/guide.md) | [精修](review.html#animated-background) | 列表筛选与分段选择 | 按真实按钮宽度移动底板，保留方向键与已选状态。引入一次轻微伸展，预览不覆盖已选线索。 |
| [拖拽轮播](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/carousel/index.html) [`carousel`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/carousel/guide.md) | [场景保留](review.html#carousel) | 单张图文逐页浏览 | 一屏一个对象，拖动可中断，首尾有边界。需要逐项停留的内容不适合连续滚动带。 |
| [悬停放大程序坞](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/dock/index.html) [`dock`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/dock/guide.md) | [场景保留](review.html#dock) | 桌面快捷工具坞 | 邻标随距离逐级放大，适合精确指针查找工具。触屏直接选取，标签在放大时预留净空。 |
| [液滴跃迁玻璃导航栏](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/droplet-ripple-dock/index.html) [`droplet-ripple-dock`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/droplet-ripple-dock/guide.md) | [场景保留](review.html#droplet-ripple-dock) | 品牌型五项导航 | 液滴落点和局部折射带来辨识度。仅在低密度页面使用，默认减弱背景图标，避免抢过当前页。 |
| [流体胶囊标签栏](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/fluid-tab-bar/index.html) [`fluid-tab-bar`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/fluid-tab-bar/guide.md) | [首选](review.html#fluid-tab-bar) | 少量主目的地切换 | 胶囊把文字空间让给选中项。跨项移动只选目的地，尾部经过中间项不触发页面切换。 |
| [汉堡菜单叉号变形](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/menu-cross/index.html) [`menu-cross`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/menu-cross/guide.md) | [场景保留](review.html#menu-cross) | 抽屉菜单展开与关闭 | 三横线折成叉号，提示同一处可以关闭。实际展开状态应跟随抽屉，返回键也能同步。 |
| [弹性分页指示点](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/page-dots/index.html) [`page-dots`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/page-dots/guide.md) | [场景保留](review.html#page-dots) | 引导页与分页位置选择 | 扁长点指明当前页，独立按钮适合外部控制。纯指示器无需复制整个轮播。 |
| [分段滑动切换 · 原版](review.html#segment-glide) `segment-glide` → [`animated-background`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/guide.md) | [并入 `animated-background`](review.html#segment-glide) | 列表与网格视图切换 | 保留滑到中途短暂加宽的质感。去掉固定 List 和 Grid 的 SVG 排版，交给真实按钮测量。 |
| [工具栏展开面板](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/toolbar-expandable/index.html) [`toolbar-expandable`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/toolbar-expandable/guide.md) | [场景保留](review.html#toolbar-expandable) | 多工具共用一个展开区 | 选中工具与对应内容位于同一边界，能在多个工具间切换。单搜索框无需这层结构。 |

## 弹窗与浮层

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [淡入缩放弹窗](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/dialog/index.html) [`dialog`](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/dialog/guide.md) | [场景保留](review.html#dialog) | 需明确决策的确认框 | 轻微淡入缩放足够表达阻断，适合确认操作。背景锁定和焦点约束由真实模态容器承担。 |
| [悬浮聚焦气泡提示](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/hint-bubble/index.html) [`hint-bubble`](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/hint-bubble/guide.md) | [首选](review.html#hint-bubble) | 图标说明与字段帮助 | 悬停与键盘聚焦都能读到同一说明，移开或按 Esc 收起。提示里不放需要操作的内容。 |
| [共享元素详情弹窗](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/morphing-dialog/index.html) [`morphing-dialog`](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/morphing-dialog/guide.md) | [场景保留](review.html#morphing-dialog) | 从缩略卡查看同一对象详情 | 图片和标题维持身份，关闭能找回原卡。普通确认框缺少来源对象，不必用共享元素过渡。 |
| [按钮展开编辑浮层](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/morphing-popover/index.html) [`morphing-popover`](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/morphing-popover/guide.md) | [首选](review.html#morphing-popover) | 就地编辑与新增便签 | 按钮原地打开短表单，关掉再开能找回草稿。页面其余区域仍可操作，适合低成本编辑。 |

## 加载与进度

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [四点错峰弹跳加载](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/bounce-loader/index.html) [`bounce-loader`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/bounce-loader/guide.md) | [场景保留](review.html#bounce-loader) | 对话回复或轻量等待 | 横向点列有明确阅读方向，适合行内留白。建议默认跟随文字单色，避免彩色跳点挤压消息。 |
| [虚线旋转环](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/index.html) [`dash-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/guide.md) | [精修](review.html#dash-ring) | 按钮里的未知时长等待 | 保留清楚的伸缩弧，把点状环的亮度递减用于弧尾。补真实忙碌启停，移除第二圈装饰底纹。 |
| [九点对角波纹](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dot-grid/index.html) [`dot-grid`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dot-grid/guide.md) | [场景保留](review.html#dot-grid) | 点阵产品的局部加载 | 九个点按对角扫过，方形槽位与环形图标不同。可与点阵图表共用视觉语言，避免整页同时播放。 |
| [追光点状环 · 原版](review.html#dot-ring) `dot-ring` → [`dash-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/guide.md) | [并入 `dash-ring`](review.html#dot-ring) | 圆形忙碌反馈 | 只迁移亮头暗尾的方向感，不保留十六颗点逐帧改变半径的另一套等待器。 |
| [点阵粒子上传进度](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/matrix-upload/index.html) [`matrix-upload`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/matrix-upload/guide.md) | [首选](review.html#matrix-upload) | 文件传输和最终确认 | 点阵保留进度轨迹，文件信息、传输量与服务器确认能同时看清。完整卡适合任务列表和上传中心。 |
| [双星轨道加载 · 原版](review.html#orbit-pair) `orbit-pair`（已移出） | [移出](review.html#orbit-pair) | 双点绕圈等待 | 两点始终相对，转一轮不会多说明一个任务状态。留一个紧凑忙碌环，放弃双星轨道造型。 |
| [门户滚动加载球](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/rolling-logo-loader/index.html) [`rolling-logo-loader`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/rolling-logo-loader/guide.md) | [场景保留](review.html#rolling-logo-loader) | 单一品牌启动页 | 球壳、滚动标志和地面形成接触关系，适合一次性启动。普通请求不引入整屏背景和波场。 |
| [阅读进度线](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/scroll-progress/index.html) [`scroll-progress`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/scroll-progress/guide.md) | [场景保留](review.html#scroll-progress) | 长文与阅读器 | 细线位置与实际滚动绑定，内容增长后重新计算。读者可判断剩余篇幅，无需定时播放。 |
| [骨架扫光内容替换](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/skeleton-swap/index.html) [`skeleton-swap`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/skeleton-swap/guide.md) | [首选](review.html#skeleton-swap) | 列表首屏异步加载 | 骨架和真实内容占同一位置，揭示数据时阅读位置稳定。失败后让位给明确重试，不能一直扫光。 |
| [三步打勾进度条](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/step-track/index.html) [`step-track`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/step-track/guide.md) | [场景保留](review.html#step-track) | 分步填写与流程进度 | 完成勾、当前步和下一步的位置稳定。步骤切换由业务校验结果驱动，不能因点击就当作已完成。 |
| [环形上传进度确认](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/upload-circle/index.html) [`upload-circle`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/upload-circle/guide.md) | [首选](review.html#upload-circle) | 上传列表里的单行进度 | 一格就装下百分比与结果确认。传输到 100% 后继续等服务端结果，适合多文件并排。 |
| [看板负载进度环](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/workload-rings/index.html) [`workload-rings`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/workload-rings/guide.md) | [场景保留](review.html#workload-rings) | 看板中各阶段独立进度 | 各环配任务数和负责人，可分别检查每个阶段。独立完成度不应塞进总和必须为百分百的构成图。 |

## 滑块与调节

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [光感场景调灯面板](../../../../../../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/index.html) [`scene-lighting-panel`](../../../../../../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/guide.md) | [首选](review.html#scene-lighting-panel) | 灯光、调音与连续参数控制 | 液面、光束、读数共用推子值，单路也值得提取。拖动时保持手指和显示一致，松手再处理吸附。 |
| [单线弹性滑块](../../../../../../../skills/dev/dev-ui-motion/assets/components/sliders/track-slider/index.html) [`track-slider`](../../../../../../../skills/dev/dev-ui-motion/assets/components/sliders/track-slider/guide.md) | [首选](review.html#track-slider) | 常规连续参数调节 | 实线长度和拇指位置直接对应数值，真实 range 保留键盘输入。无场景质感需求时优先用它。 |

## 开关与切换

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [铰链开锁切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/hinge-lock/index.html) [`hinge-lock`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/hinge-lock/guide.md) | [场景保留](review.html#hinge-lock) | 本地编辑锁或画布锁定 | 锁梁绕铰点转动，开闭状态一眼可辨。涉及权限时以宿主确认值为准，动画本身不授予权限。 |
| [像素粒子主题开关](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/pixel-particle-switch/index.html) [`pixel-particle-switch`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/pixel-particle-switch/guide.md) | [首选](review.html#pixel-particle-switch) | 有品牌表达的主题切换 | 粒子重排、背光和滑块共享同一位置，拖到一半即可反向。适合设置页的主动作，避免逐行铺开。 |
| [月付年付价格滚动切换](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/price-switch/index.html) [`price-switch`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/price-switch/guide.md) | [首选](review.html#price-switch) | 定价页月付与年付 | 周期选择和金额变化一次读完。保留币种、计费单位和节省条件，不能只留下价格滚轮。 |
| [弹性拉伸开关](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/stretch-switch/index.html) [`stretch-switch`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/stretch-switch/guide.md) | [首选](review.html#stretch-switch) | 常规设置开关 | 轨道不动，滑块在两端之间拉伸。用于一列布尔选项，减少动效时也能用位置判断开关。 |
| [日月深色模式开关](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/sun-moon/index.html) [`sun-moon`](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/sun-moon/guide.md) | [场景保留](review.html#sun-moon) | 紧凑工具栏的日夜切换 | 太阳收成月牙，图标自身解释目的。导航角落空间有限时比大面积粒子开关合适。 |

## 局部过渡

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [滚入视口显现](../../../../../../../skills/dev/dev-ui-motion/assets/components/transitions/in-view/index.html) [`in-view`](../../../../../../../skills/dev/dev-ui-motion/assets/components/transitions/in-view/guide.md) | [场景保留](review.html#in-view) | 内容首次进入视口 | 以稳定外框观察可见性，内层单独显现。长文中按阅读位置触发，与整组错峰入场分开。 |
| [内容面板换场](../../../../../../../skills/dev/dev-ui-motion/assets/components/transitions/transition-panel/index.html) [`transition-panel`](../../../../../../../skills/dev/dev-ui-motion/assets/components/transitions/transition-panel/guide.md) | [首选](review.html#transition-panel) | 同一位置更换标签内容 | 离开和进入沿选项顺序确定方向。旧面板只参与绘制，焦点、读屏和输入交给当前面板。 |

## 数字与文字

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [弹簧数值](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/animated-number/index.html) [`animated-number`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/animated-number/guide.md) | [场景保留](review.html#animated-number) | 概览数值向目标收敛 | 整项数值连续变化，适合观察总量变化。避免让中间值成为下单或支付金额，读屏只报目标。 |
| [逐位进位数字滚轮](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/index.html) [`flow-counter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/guide.md) | [精修](review.html#flow-counter) | 金额与计数的逐位进退 | 按数位复用并固定分隔符。吸收连续输入的短程滚动，保留格式化和反向接管，去掉强制点按外壳。 |
| [逐位数字滚轮 · 原版](review.html#sliding-number) `sliding-number` → [`flow-counter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/guide.md) | [并入 `flow-counter`](review.html#sliding-number) | 连续拖动时的带小数读数 | 带走补零、固定小数位和密集输入时的短程策略。示例曝光滑杆、第二套数位节点不进提取结果。 |
| [环形旋转字 · 原版](review.html#spinning-text) `spinning-text`（已移出） | [移出](review.html#spinning-text) | 旋转环形徽章 | 读完文案要追着字转，标志和文字相互牵制。保留静态徽章设计的可能，移出反转和循环滚字实现。 |
| [分段显现](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-effect/index.html) [`text-effect`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-effect/guide.md) | [场景保留](review.html#text-effect) | 标题、短句和分行显现 | 字素、分词与显式换行是三种阅读节拍。优先按词或行，正文与操作提示直接可读。 |
| [逐字立体翻转](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-roll/index.html) [`text-roll`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-roll/guide.md) | [场景保留](review.html#text-roll) | 极短链接与品牌导航 | 翻转层有固定占位，适合指针或键盘经过时提示可操作。保留原词可读，不用于长标题。 |
| [字符解码 · 原版](review.html#text-scramble) `text-scramble`（已移出） | [移出](review.html#text-scramble) | 随机字符解码 | 噪声抢先占据真实文字的位置，默认约 800 毫秒才稳定。舍弃随机替换，短标题用分段显现。 |
| [字素打字机光标](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/typewriter/index.html) [`typewriter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/typewriter/guide.md) | [场景保留](review.html#typewriter) | 有意按字揭示的引导或演示 | 字素级推进和擦除可以演示命令输入。真实流式内容按收到的文本展示，不加第二层等待。 |

## 图表与数据

| 当前组件与接法 | 建议 | 借用场景 | 值得拿走的部分与边界 |
| --- | --- | --- | --- |
| [错峰柱状生长高亮](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bar-growth/index.html) [`bar-growth`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bar-growth/guide.md) | [场景保留](review.html#bar-growth) | 内嵌的小型柱状趋势 | 无坐标的几根柱足以指出峰值，适合贴着摘要数字。旁边保留量纲，精读周数据换周柱图。 |
| [砖纹归因柱与影响列表](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/brick-attribution-bars/index.html) [`brick-attribution-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/brick-attribution-bars/guide.md) | [精修](review.html#brick-attribution-bars) | 分析损失原因与受影响页面 | 保留选原因后同步筛选列表的关系。窄屏先列原因和总量，再列页面，压低砖纹对文字的干扰。 |
| [3D 气泡象限散点矩阵](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-chart/index.html) [`bubble-quadrant-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-chart/guide.md) | [精修](review.html#bubble-quadrant-chart) | 机会点的投入回报比较 | 坐标和气泡大小已经携带信息，减弱球面镜光与背景纹理。小点优先保可点范围和数值浮层。 |
| [近四周高亮胶囊柱图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/capsule-week-bars/index.html) [`capsule-week-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/capsule-week-bars/guide.md) | [场景保留](review.html#capsule-week-bars) | 近期几周与更早周次对照 | 圆顶柱突出最近四周，键盘可读每周数据。它承载真实时段和差值，微型柱图不承担这个任务。 |
| [双期面积对比擦洗图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/comparison-area-chart/index.html) [`comparison-area-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/comparison-area-chart/guide.md) | [首选](review.html#comparison-area-chart) | 本期对前期的逐点核对 | 实线与虚线共用一个游标，比较同一位置的差值。保留周期切换和周末标识，不加第二个粒度菜单。 |
| [同心三环意图进度图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/concentric-intent-arcs/index.html) [`concentric-intent-arcs`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/concentric-intent-arcs/guide.md) | [精修](review.html#concentric-intent-arcs) | 构成概览中点选一个类别 | 保留中央读数和行环联动。取消最少 6% 的弧长，零值不画弧，微小值通过旁边的行获取焦点。 |
| [竞品超越多折线图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/crossover-line-chart/index.html) [`crossover-line-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/crossover-line-chart/guide.md) | [精修](review.html#crossover-line-chart) | 多条折线何时发生超越 | 保留交点和末端直标。按相邻数据核实交叉区间，无交叉时隐藏提示，避免写死一次超越。 |
| [抖色点阵天气卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dither-weather/index.html) [`dither-weather`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dither-weather/guide.md) | [场景保留](review.html#dither-weather) | 有时段选择的天气卡 | 天空、温度、降水随时段共同变化。点阵适合作为主视觉，基础读数始终用清晰文本。 |
| [点阵柱状图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/index.html) [`dot-matrix-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/guide.md) | [精修](review.html#dot-matrix-chart) | 高密度时序与逐列检查 | 点阵纹理有辨识度，浮层金额必须与列值和总量同源。去掉索引加数，先修不等长序列再推荐。 |
| [多粒度双波对比曲线](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/granularity-spline-chart/index.html) [`granularity-spline-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/granularity-spline-chart/guide.md) | [精修](review.html#granularity-spline-chart) | 按日周月季比较业务和基准 | 保留粒度菜单与可隐藏基准线。按实际标签和数据范围生成坐标，不让自定义季度仍落在固定月份和上限上。 |
| [斜纹阈值柱状图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/index.html) [`hatched-threshold-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/guide.md) | [首选](review.html#hatched-threshold-chart) | 拖动目标线试算达标情况 | 阈值、纹理和达标数同步变化，移动本身就回答问题。保留键盘调节与数值标记。 |
| [引线分段占比条](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/leader-proportion-bar/index.html) [`leader-proportion-bar`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/leader-proportion-bar/guide.md) | [场景保留](review.html#leader-proportion-bar) | 容量分配与剩余份额 | 同一条轨道说明各类如何分完总量，窄段用引线辨认。需要精排大小时换独立对齐条。 |
| [双向镜像现金流柱图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/mirror-cashflow-chart/index.html) [`mirror-cashflow-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/mirror-cashflow-chart/guide.md) | [首选](review.html#mirror-cashflow-chart) | 同期流入与流出 | 共用零线，方向直接区分收支，便于看哪段发生逆转。正负方向需与金额文字一致。 |
| [径向六瓣转化漏斗](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/index.html) [`petal-funnel`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/guide.md) | [精修](review.html#petal-funnel) | 六类状态的构成与选择 | 花瓣是辨识度很高的选择器。示例加总六类再算占比，建议改称六瓣状态分布，移除逐级转化暗示。 |
| [像素饮水记录卡](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/pixel-water-tracker/index.html) [`pixel-water-tracker`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/pixel-water-tracker/guide.md) | [场景保留](review.html#pixel-water-tracker) | 饮水目标与可撤销记录 | 水位和杯量给真实进度，达标鱼跃提供一次奖励。保留撤销后的退水，不把庆祝循环播放。 |
| [行内折线擦洗联动表](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/scrub-sparkline-table/index.html) [`scrub-sparkline-table`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/scrub-sparkline-table/guide.md) | [首选](review.html#scrub-sparkline-table) | 行内核对趋势与排名 | 同一行的名次、关键词和分段条随游标回到指定周，免去打开详情。离开后恢复最新周。 |
| [趋势折线描边光点](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/spark-draw/index.html) [`spark-draw`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/spark-draw/guide.md) | [场景保留](review.html#spark-draw) | 摘要内嵌趋势折线 | 从路径画到末端，视线落在最新值。仅表达形状，标出时间范围和单位，不能暗示绝对涨幅。 |
| [斜纹轨道构成进度条](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/striped-breakdown-bars/index.html) [`striped-breakdown-bars`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/striped-breakdown-bars/guide.md) | [精修](review.html#striped-breakdown-bars) | 同一总量下逐项核对金额 | 条形共同起点方便比较。保留切维度和百分比，总额为零时直接显示零值空态，避免用除数兜底值代替总额。 |
| [交互式韦恩重叠图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/venn-overlap-chart/index.html) [`venn-overlap-chart`](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/venn-overlap-chart/guide.md) | [精修](review.html#venn-overlap-chart) | 两个集合的交集与差集 | 三区可选、可锁定，适合检查重叠对象。圆半径固定，注明面积为示意，精确数量以分区读数为准。 |
