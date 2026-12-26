# 仪表盘与数据可视化微动效来源分析（6 条 X 帖子）

2026-12-25 通过 `ego-browser` 只读核对用户指定的 6 条 X 公开帖子，保存原图（9 张 4K PNG/JPEG）、原视频（4 段 MP4）及公开元数据于本机 `temp/skills-hub/dev/2026-12-25-dashboard-ui-motion/`（不随分发包发布）。所有组件均依据画面与交互机制独立使用原生 HTML、CSS、SVG 与 Canvas 编写，未复制任何第三方代码、字体、图标库或视频素材。

## 来源清单与原件校验

| # | 发布者 | 帖子与媒体 | 原件规格与 SHA-256 摘要（前 16 位） | 主要提取对象 |
| --- | --- | --- | --- | --- |
| 1 | Yasir（`@yasirahmadnoori`） | [2134182633060094049](https://x.com/yasirahmadnoori/status/2134182633060094049) · "My favorite dashboards I’ve designed so far." | 5 张浅色特写图（4015×4096）：`9828117867ac4068`、`994cadba8ffc6804`、`dc118d13f73f6f71`、`ef7e49603cb1eee5`、`d934afb4b7dca525` | Fintrack 点阵微图指标卡、Tessera 周期容量引线条、Insights 斜纹阈值柱图、Fulcrum 点阵矩阵柱图 |
| 2 | Yasir（`@yasirahmadnoori`） | [2136318444178198718](https://x.com/yasirahmadnoori/status/2136318444178198718) · "Unslopping a vibecoded dashboard" | 1 段视频（1966×1442，9.78s）：`b357c80a39510885` | 从平庸线框到精修仪表盘的布局标尺校准、工作负载微环卡、容量分段条、团队达标柱图 |
| 3 | Divan Raj（`@desdivj`） | [2116841771401658791](https://x.com/desdivj/status/2116841771401658791) · "Just dragged a dashboard across three devices. No sweat." | 1 段 4K 视频（2880×2160，7.02s）：`bae7401f75ff4a6f` | 单容器连续拖拽宽度在桌面 6 列表格、平板精简 4 列表格、移动端卡片列表 + 底部导航栏间的平滑重排 |
| 4 | MD FARHAD HOSSEN（`@SkfarhadHossen`） | [2136114675855339594](https://x.com/SkfarhadHossen/status/2136114675855339594) · "Animated dashboard design, Part 2 — Which page would you open first?" | 1 段视频（960×720，58.60s）：`9451ad3f41b50cad` | Traffic 双期面积对比与砖纹归因柱图、Local Map 胶囊周柱图、Keywords 3D 气泡象限与同心弧环、Rivals 竞品超越折线、韦恩重叠图与行内擦洗折线联动表 |
| 5 | Yasir（`@yasirahmadnoori`） | [2128373747698839657](https://x.com/yasirahmadnoori/status/2128373747698839657) · "Some of the best dashboard designs you’ll ever see." | 4 张深色全屏稿（4096×4096）：`94739a5be65bdd22`、`a55ead209fa409d2`、`c837a6c102364030`、`96da81273b23635d` | 深色模式同套体系：Insights 六瓣径向转化漏斗与 5 格微条表、Tessera 团队表现与进度刻度条、Fintrack 金融三联微图、Fulcrum 暗底点阵柱图 |
| 6 | ▫️Jubayer（`@jubayer6910`） | [2133215638869143710](https://x.com/jubayer6910/status/2133215638869143710) · "performance overview dashboard design UI" | 1 段视频（1440×1080，16.00s）：`b1a35b33e619574e`（帖中提及 `ingotui.com`，未复制任何源码，页面加载超时仅作来源标注） | 12-Month 多粒度双波曲线、Gross Volume 斜纹轨构成进度条、Daily Cash Flow 零轴双向镜像柱图、Export 菜单与暗色胶囊 Toast |

## 逐视频关键帧与交互时序观察

### 视频 2：`2136318444178198718`（9.78s，按 2 FPS 全程核对）

- **0.0s–1.5s**：初始为低对比度单色线框稿（常规柱图 + 甜甜圈图）；约 0.5s–1.5s 浮现红粉间距辅助线（`24px`、`16px`、`12px`），校准栏宽、内边距与对齐基线。
- **2.0s–5.5s**：引入柔和浅灰表层、状态图标色彩与右侧成员头图渐变。
- **6.0s–7.5s**：核心内容区完成跃迁——普通工作负载卡变为带圆形分段进度环与重叠头像的微环卡；底部旧柱图/甜甜圈替换为「周期容量」分段引线条（蓝色 Logged 50%、橙色 Planned 30%、斜纹 Free 20%）和「团队表现」带 `Target 70%` 虚线阈值及斜纹达标区的竖柱图。
- **设计启示**：仪表盘去 AI 味的关键不是加阴影炫技，而是建立严格间距基线、用斜纹区分未用/未达标区、用饱和渐变只强调达标与焦点，并将业务数字与微小语义图形直接紧邻。

### 视频 3：`2116841771401658791`（7.02s，按 2 FPS 全程核对）

- **0.0s–1.0s**：桌面态（宽视口），左侧固定导航栏 + 顶部面包屑与 Export/New report 按钮 + 状态标签栏 + 复合筛选芯片条 + 7 列财务报表表格 + 底部分页条。
- **1.5s–2.5s**：右侧句柄拖窄至平板态，左侧导航栏收起为顶部菜单按钮，表格自动隐去次要列（Category/Owner/Date 融入首列副标题），保留 Report/Client/Status/Amount 四列，筛选芯片自动折行。
- **3.0s–4.5s**：继续拖窄至手机态，表格彻底转为堆叠卡片列表（左侧标识圆徽 + 标题 + 客户/日期副标，右侧粗体等宽金额 + 状态圆点），底部浮现四项固定导航栏（Overview/Reports/Chat/More）。
- **5.0s–7.0s**：向右拖回桌面宽度，逆向依次恢复平板态与桌面态。

### 视频 4：`2136114675855339594`（58.60s，先 0.5 FPS 扫全片，再 2 FPS 精查 4 个视图）

1. **Traffic（0:02–0:13）**：
   - 0:02.0–0:03.5：双期面积对比图从左向右裁切绘制，叠加周末斜纹纵向色带；右侧「Why clicks were lost」五根由水平细条堆叠的砖纹柱自底向上错峰生长；下方影响列表逐行显现。
   - 0:04.5–0:08.0：指针在面积图横向擦洗，竖向虚线与双曲线空心圆点平滑跟手，浮层实时更新日期与双期数值。
   - 0:09.0–0:12.5：点击 `Every cause` 展开带微缩砖纹图标的筛选面板；选中 `Lost ranking` 后，右侧其余 4 根归因柱和表格非匹配行同步淡退，焦点柱弹出带横向占比进度条（动画升至 `43%`）的浮层。
2. **Local map（0:16–0:25）**：
   - 0:18.5–0:21.5：悬停不同区域排位徽章时，从中心总部绘制平滑弧线连接目标区域并弹出排名卡片。
   - 0:22.5–0:25.0：「Calls from your profile」12 根胶囊周柱中后 4 根为深炭黑近四周强调；悬停任意柱时同辈变浅、浮层横向滑至柱顶并带 `Up 1` / `Down 1` 徽章。
3. **Keywords（0:27–0:38）**：
   - 0:27.5–0:29.0：「Effort against reward」3D 径向球体按横坐标错峰弹入，右侧 Hard 区铺斜纹背景；右侧「What people want」三层同心圆弧同步扫绘。
   - 0:30.0–0:33.5：悬停气泡时外圈出现虚线光环；在气泡间移动时浮层平滑位移，且内部数值（Searches / Difficulty / Per click）做短时数值插值过渡而非生硬跳变。
   - 0:34.5–0:36.5：交互同心圆弧时中心洞口显现大号实时百分比（`2% → 55% → 61%`），并高亮下方对应行。
4. **Rivals（0:41–0:56）**：
   - 0:42.0–0:43.5：四条竞品趋势线左向右绘出，韦恩双圆放大并数字递增（`0 → 64 / 118 / 203`）。
   - 0:44.5–0:47.5：沿趋势线擦洗时，浮层按当前周的可见度排名**动态重排四行顺序**；指针越过「You」超越「Bridge Street」的周次时，右上角 `You passed Bridge Street` 徽章由浅灰切为深炭黑实心点亮。
   - 0:49.0–0:51.5：点击/悬停韦恩图重播递增，悬停 `only them` 区域弹出带占比条的 `Easy to win · 31 of 203` 浮层。
   - 0:52.5–0:55.5：在下方 `Side by side` 表格的迷你折线单元格上横向擦洗时，上方浮出当周可见度胶囊，同时**整行右侧的 `Ranking keywords` 数字与 10 格分段 `Named by AI` 刻度条实时同步回放历史周数据**。

### 视频 6：`2133215638869143710`（16.00s，按 2 FPS 全程核对）

- **0.0s–1.0s**：性能概览页含 4 张 KPI 指标卡、12-Month 双波对比曲线、Gross Volume 斜纹轨三色进度条、Daily Cash Flow 上下镜像双色柱图、Transaction Value 趋势线。
- **1.5s–5.5s**：打开 `Monthly` 下拉菜单（列出 `Daily 365 pts` / `Weekly 52 pts` / `Monthly 12 pts` / `Quarterly 4 pts` 与内嵌 `Similar businesses` 开关），切至 `Weekly` 后主曲线平滑加密形变；随后沿曲线擦洗，珊瑚色竖向虚线、圆点与浮层同步跟随。
- **6.5s–7.5s**：打开 `Gross Volume` 右上菜单，将 `Break down by` 从 `Channel` 切到 `Payment method`，三行标题（Online Payments → Card 等）、斜纹轨上的三色进度长度与右侧金额平滑过渡。
- **8.0s–9.0s**：切换 `Transaction Value Trend` 年份下拉（2026 → 2025），曲线与节点读数切换。
- **10.0s–12.0s**：点击 `Export` 菜单选择 `CSV`，底部居中弹簧滑入暗色胶囊提示 `overview.csv exported · 52 rows`。
- **12.5s–15.5s**：点击 `+ Add funds` 弹出资金面板，切换金额档位与付款方式并计算新余额，提交后同样以底部暗色 Toast 反馈。

## 组件落点与能力映射

按 `skills-hub-ui-motion/references/classification.md` 查重：现有 `visualization/` 仅含天气和饮水两项，`cards/` 仅含 4 项基础卡片原语，无仪表盘图表与容器响应报表组件。本轮新增 7 项独立离线组件，并补充方法指南 `references/dashboard-motion.md`：

| 组件目录 | 中文名 | 对应来源 | 核心可提取片段 |
| --- | --- | --- | --- |
| `visualization/dot-matrix-chart` | 点阵柱图与指标微卡 | 帖 1、帖 5（Fulcrum & Fintrack） | `kpi-spark-cards`、`dot-matrix-bars`、`dot-matrix-board` |
| `visualization/hatched-threshold-chart` | 斜纹阈值图与花瓣漏斗 | 帖 1、帖 2、帖 5（Insights & Tessera） | `workload-rings`、`hatched-bars`、`leader-proportion-bar`、`petal-funnel`、`conversion-suite` |
| `visualization/comparison-area-loss` | 双期面积与砖纹归因图 | 帖 4（Traffic） | `dual-area-scrub`、`brick-loss-bars`、`traffic-attribution` |
| `visualization/bubble-quadrant-rings` | 3D 气泡矩阵与同心弧环 | 帖 4（Keywords + Local Map） | `bubble-quadrant`、`concentric-arcs`、`capsule-week-bars`、`keyword-matrix-board` |
| `visualization/rival-overlap-sparktable` | 竞品折线、韦恩与擦洗表 | 帖 4（Rivals） | `crossover-lines`、`venn-overlap`、`scrub-spark-table`、`rival-intel-board` |
| `visualization/financial-pulse-overview` | 财务双波与双向现金流 | 帖 6（Performance Overview） | `granularity-spline`、`striped-breakdown`、`mirror-cashflow`、`action-toast`、`financial-pulse` |
| `cards/responsive-report-shell` | 三端容器响应报表台 | 帖 3（三端拖拽重排） | `filter-chip-bar`、`adaptive-report-table`、`device-drag-frame`、`responsive-report` |

## 本仓独立补足项

1. 全部静态稿补充真实连续交互：斜纹阈值线支持鼠标拖动与键盘上下调节并实时翻转柱体达标态；点阵柱图支持列擦洗、指标/粒度切换与明暗主题切换；径向花瓣与引线占比条支持双向悬停聚焦与键盘遍历。
2. 全部视频样本补充键盘导航（左右键擦洗、Home/End、Escape 收起浮层/接管回放）、触摸跟手、多实例 SVG ID 隔离、`prefers-reduced-motion` 实时响应、双节奏切换（`?show` / `setTempo`）及 `destroy()` 完整清理。
3. 所有示例数据、名称与图标均为本仓独立编写，零外部字体、零网络请求、零构建依赖。
