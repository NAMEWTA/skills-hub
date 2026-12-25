# 汐序的页面与组件选择

[P1 观潮台](prototype/index.html)演示同一组数据怎样服务于两种任务。[L1 选型页](lab/index.html)单独检验查找和取用。版本、实测条件和用户确认范围统一见[走查记录](prototype-review.md)。选题、名称、插画和样例均为本次设计。没有把本仓工具页面的外观当成使用者项目的品牌。

## 观潮台与观测簿

**观潮台。** 先让人知道在看哪一处岸线，再看选定时刻的海况。画面宽度随窗口变化，站名和下方时间靠左共轴。日期与“记一笔”作用于整次记录。时间游标从曲线本身取得位置。下方四个极值可以直接点选。此处保留日出、日落、单位、时区和模拟声明，删掉了段落式欢迎语和四组同义预报卡。

- [结构](prototype/index.html)的 `#sea`、`#location`、`#graph` 和 `#turns` 对应[布局](prototype/tide.css)的 `.panorama`、`.identity`、`.readout`、`.plot`。在[状态脚本](prototype/tide.js)中查 `almanac`、`drawGraph`、`setTime` 和 `choose`。
- 固定场景为白礁灯塔，12 月 25 日周五 16:40，2.14 m，涨潮。选另外两处地点会更换站名、画面和预报。三站在 12 月 23 日至 27 日之间可切换。边界按钮停用，当前日期也可以直接打开选项。
- [对照工具](prototype/index.html)的 `#bench` 用 `#modes` 和 `#axes` 设置[样式](prototype/tide.css)中的 `[data-boxes]`、`#axisOverlay`。切换时没有替换数据、文字或事件。遮住标题，比较同一时刻两种布局的第一眼和横向阅读轴。此试验同时改变画幅、字级、边框与留白，只能比较整组结果。如需判断单个因素，保持其余规则一致并单独关闭那条覆盖。
- **取舍**。分块版能更早看到完整曲线。推荐版突出站点与时间关系。用户若是每小时巡检多站的值班员，优先折叠全景、保留曲线空间和跨站列。不能因一版画面更有记忆点就推断值班任务更快。

**观测簿。** 列表保留时间、地点、潮位、笔记和操作。潮位靠右，时间直接回看观潮台，长笔记换行。窄屏按记录重排，搜索和地点筛选可组合。无记录与无匹配分开。保存后显示实际记录并将焦点送到对应编辑入口。删除后计数下降，撤销返回同一记录。记录与脚本只在本页内存中存在。

- [结构](prototype/index.html)的 `#log`、`#notes`、`#query`、`#stationFilter`、`#notice`，对应[样式](prototype/tide.css)的 `.rows`、`.row-open` 和容器查询，以及[脚本](prototype/tide.js)的 `navigate`、`matches`、`renderList` 和 `notice`。新增或编辑后的内容不符合当前筛选时重置筛选，方便查看结果。最后一次删除可撤销，关闭通知、切换页面或开始另一次编辑即结束撤销。
- 主导航使用真实页内链接与 `aria-current`。装饰底线通过 `underline` 和 `ResizeObserver` 追踪当前项。切页不播放整屏换场。两页共享同一个 `notes` 数组，观测簿不重复加载海景。回看恢复对象、日期与时刻，页面回到顶部。

## 昼夜与像素

[画面脚本](prototype/coast.js)的 `Coast.paint` 以 168 个逻辑行重新构图，按可用宽高决定列数。画面依次画天空、云、远岸、海面、塔、树和近景，使用 4×4 有序阈值处理天空色阶。星空和海面之后恢复确定的随机种子，避免时段改变时岩石跟着换形。夕阳和夜色是示意美术，日出日落取样例站点字段，画面不计算真实天体位置。

| 角色 | P1 值与用途 | 为什么这样选 |
| --- | --- | --- |
| 纸面与正文 | [主题](prototype/tide.css) `--paper`、`--ink`。浅色 `#faf9f4`、`#182f35`，深色 `#101f27`、`#f0f3e8`。 | 同一对角色在纸面和主按钮换用。深色将浮层单独提亮。 |
| 曲线与选择 | `--sea` 浅色 `#126b71`、深色 `#78d6ca`。`--sun` 对应标志和游标，`--focus` 单独提供可见焦点。 | 曲线、空心极值和实心当前点在去色后形状不同。位于曲线上的数值另有文字。 |
| 字形与尺寸 | 操作用系统无衬线回退，正文以 16px 为基准，次要文字 14px，区段标题 18px。站名用本机宋体类字体。字标、读数、图表刻度另设尺寸。 | 展示字只在这张封面使用。时钟是图表读数，换字只在数字槽发生。轴标在窄屏减量。没有打包外部字体。 |
| 示意图与控件 | [HTML](prototype/index.html) 的 `#waves`、`#view`、`#line`、`#theme`。图标为本例绘制的 SVG，按钮与图案分别定尺寸。 | 风景像素可见，文字、图表和热区单独绘制。换外观只改变页面角色颜色。变更时刻才改变天空。 |
| 文字保护 | [样式](prototype/tide.css)的 `.panorama:before`、`[data-night]`、`[data-dim]` 由[脚本](prototype/tide.js)的 `renderSky` 同帧更新。 | 晨昏切换时同步改变衬底与字色。极窄且字号放大时把文字移出插画。 |
| 比较 | `#lightbox`、`.split` 和 `split` 同时显示站点 12:00 与 22:00，裁切比例由 `input[type=range]` 控制。 | 在同一位置查看轮廓和昼夜色阶，不修改当前记录时间。 |

## 时间与保存

潮位使用 `height` 中的余弦模拟。选中分钟 `t` 后，潮位等于 `1.5 + 振幅 × cos((t − 满潮分钟) × π / 360)`。地点和日期分别改变相位、振幅。曲线末端标记 24:00，最大可选值 23:55。每步五分钟，PageUp 和 PageDown 跨一小时，Home 和 End 到边界。点击曲线任意处也可选择。满潮和低潮按钮直达对应点。不要用这些数据作真实海况判断。

| 场景 | 可观察状态 | 精确入口 |
| --- | --- | --- |
| 按下、拖动、反向与取消 | 立即用同一时刻更新读数和游标。移动中跳过滚字，每帧只画最新场景。Esc、指针取消或丢失捕获恢复原值。 | [输入](prototype/index.html) `#time` · [样式](prototype/tide.css) `.plot`、`#needle` · [接管](prototype/motion.js) `mountRuler` · [更新](prototype/tide.js) `setTime` |
| 键盘与时点跳转 | 变化位滚动 132ms。输入框的 `aria-valuetext` 提供时刻、米数与趋势。旧字不作业务值。 | [时钟](prototype/index.html) `#clock` · [滚字样式](prototype/tide.css) `span[data-old]` · [滚字](prototype/motion.js) `rollDigits` |
| 主题可连续反转 | 开关立即更新 `aria-checked`。字形重组最长约 310ms。切系统偏好或页内减少动效时停在目标。 | [开关](prototype/index.html) `#theme` · [深色](prototype/tide.css) `[data-dark]` · [字形](prototype/motion.js) `mountParticleGlyph`、`themeButton` · [偏好](prototype/tide.js) `motionPreference` |
| 输入与提交 | 弹层约 165ms 进入。笔记最多 180 个 UTF-16 码元。空白会就地提示。提交后约 650ms 模拟等待，重复提交不产生第二条，Esc 或取消会终止模拟。 | [表单](prototype/index.html) `#entry`、`#memo`、`#save` · [样式](prototype/tide.css) `#save[aria-busy=true]` · [脚本](prototype/tide.js) `edit`、`busy`、`#entry` 的 `onsubmit` |
| 失败、重试与成功 | “下次保存失败”和弹层内模拟开关联动。失败一次后保留文字和条数，按钮原处重试。成功后在观测簿查看新行与计数。 | [提示](prototype/index.html) `#problem`、`#notice` · [反馈](prototype/tide.js) `error`、`renderList`、`finish`。后台幂等和持久化另验。 |

这些时间值只描述原型。等待时间为演练所设，不能用于推算真实请求。`prefers-reduced-motion` 和页面内“减少动效”取更保守的一项。等待不因取消动画就提前成功。

## 组件复用与舍弃

| 本仓来源 | 在 P1 怎么用 | 取舍 |
| --- | --- | --- |
| [sunrise-time-picker](../../../../../../../skills/dev/dev-ui-motion/assets/components/date-time/sunrise-time-picker/guide.md) | 从 `rolling-digits` 提取滚字并适配偏好。参考 `arc-slider` 的接管与回滚机制，沿潮位曲线重写坐标。 | 舍弃闹钟卡、演示时长和固定弧线。此例无需逐分钟输入。 |
| [pixel-particle-switch](../../../../../../../skills/dev/dev-ui-motion/assets/components/switches/pixel-particle-switch/guide.md) | 提取 `particle-glyph`，缩小采样倍率，改用本例按钮和主题状态。 | 去掉舞台背光、回放与拖动开关。保留点击、键盘和快速改向。 |
| [dither-weather](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dither-weather/guide.md) | 沿用 4×4 阈值与同一时段驱动场景和读数的思路，独立绘制海岸。 | 不搬京都预报、两位温度画布或持续轮播。 |
| [animated-background](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/guide.md)与[image-comparison](../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/image-comparison/guide.md) | 参考共享标记与单个范围输入控制裁切，按本例链接和两张画布编写。 | 不带悬停预选、回放控制台或示例图片。 |
| [dialog](../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/dialog/guide.md)与[everyday-actions](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/everyday-actions/guide.md) | 参考进场与 `submit-ring` 的阶段，采用原生弹层、固定宽度按钮、等待环和持久结果反馈。 | 调整只含按钮的 Tab 处理。保留输入框、复选框和取消的焦点路径。 |
| [其余现行目录](../../../../../../../skills/dev/dev-ui-motion/references/catalog.md) | L1 逐个加载原组件，并提供片段选择、重播、独立入口与提取命令。 | 磁吸、连续滚动、飞滴导航等可以独立试玩。密集笔记需稳定命中和阅读，未将这些效果同时放进观测簿。 |

## 选型页

[L1 页面](lab/index.html)的 `#q`、`#list`、`iframe`、`select` 与[逻辑](lab/select.js) `filter`、`choose`、`showPart` 对应搜索、选中、试玩和提取说明。组件代码仍在源库。只有 `everyday-actions` 等实际支持指定片段的页面会在预览中定位片段，其他组件保持整件预览。选择片段总会改变下方接法与命令。没有复制完整目录、重建生产索引或修改安装版。
