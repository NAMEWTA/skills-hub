# 七组融合与七项移出

[返回提案](brief.md)　[实时比较](review.html)　[119 项清单](components.md)　[复现实测](findings.md)

以下是采纳时的设计判断与验收约定。左右对照和数值现象描述的是实施前的行为。对照页现已展示融合后的成品，原版卡片保留退出原因。

## 七组融合

### 1  提交反馈，一次请求，一次明确的结果

[查看成品](review.html#submit-ring)　[`submit-morph` · 原版](review.html#submit-morph) → [`submit-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/guide.md)

两者都从胶囊缩成圆。实测 run 返回 undefined 时，submit-ring 会报成功，submit-morph 会给出重试。保留前者的结果表达，采用后者的判断。

- **带走**　保留固定点击区、等待弧与勾线回展。吸收内层实心收缩、等待禁用语义和对返回值的检查。
- **放弃**　取消两套提交脚本与固定橙色成功圆。去掉写死的 Continue、Done，宿主传入动作和完成文案。
- **验收**　连击两次只发一次请求。未返回 Promise、拒绝或取消均不显示成功。取消后旧结果不得覆盖下一次，焦点和旁边的取消按钮不动。

### 2  逐位数字，一套滚轮，兼顾金额与连续读数

[查看成品](review.html#flow-counter)　[`sliding-number` · 原版](review.html#sliding-number) → [`flow-counter`](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/guide.md)

在隔离页分别输入 9.9、10、107.2，配置两位整数和一位小数后，两边都能呈现 09.9、10.0、107.2。右侧还区分拖动和离散更新。

- **带走**　保留按数位定位、格式化、从当前帧反向接续。吸收连续输入时走短程的处理。整数补零和小数位由 Intl 格式配置提供。
- **放弃**　去掉提取物中的曝光滑杆和整套十格滚轮。更新数字只需传值，点击加一留在演示页。
- **验收**　依次试 09.9 → 10.0 → 09.9、999 → 1,000、负数和货币。快速拖回时接着当前画面走，符号不滚，读屏只报终值。

### 3  分段选择，选框应该跟着实际文字走

[查看成品](review.html#animated-background)　[`segment-glide` · 原版](review.html#segment-glide) → [`animated-background`](../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/guide.md)

按右侧指南追加第三个按钮并选中它，按钮变为 aria-pressed=true，图形仍只有 List、Grid，动态框宽度变为 −136。左侧按 DOM 实测。

- **带走**　按真实按钮宽度和偏移定位底板，保留方向键、Home、End 与尺寸变化重算。借用滑动途中短暂伸长的轮廓，落点严格贴合。
- **放弃**　删除专用 List / Grid 画布和固定双项几何。悬停只预览，不偷偷改变选择，也不遮住已选状态。
- **验收**　用两个短标签和四个中英文混排标签。切换首尾、改变字号、缩窄后，底板只框最终项。移入移出不发业务回调。

### 4  搜索工具栏，短栏原位展开，返回后还能接着写

[查看成品](review.html#toolbar-dynamic)　[`search-expand` · 原版](review.html#search-expand) → [`toolbar-dynamic`](../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/toolbar-dynamic/guide.md)

用户复审后选定 toolbar-dynamic。短栏延展时，返回键留在左侧，输入框顺着展开方向出现。明确的返回入口也方便触屏用户收起搜索。

- **带走**　保留工具栏从双按钮变成返回键和搜索框的布局。宽度过渡 200 毫秒，输入淡入 155 毫秒。输入回调跳过合成中的文本。
- **放弃**　移除单独的放大镜展开版本。工具栏中的个人资料入口在示例中禁用，项目有对应操作时再启用。
- **验收**　输入半句后按 Esc、点返回键、点外部链接或用 Tab 离开，再展开。前两种回到放大镜，后两种不抢焦点。草稿保留，中文选词期间不误关。

### 5  按钮描边，让光沿边缘经过，文字留在原地

[查看成品](review.html#border-trail)　[`shine-upgrade` · 原版](review.html#shine-upgrade) → [`border-trail`](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/border-trail/guide.md)

左侧按钮点击切换动画暂停，轨迹按 offsetDistance 无限循环。右侧边缘转一圈用 1450 毫秒，点击还会让文字跳动 370 毫秒。两者可共享一个不拦截命中的边缘层。

- **带走**　保留沿实际圆角移动的光点。吸收聚焦或移入后只跑一圈的节制。持续运转只绑定真实忙碌状态，失焦或完成及时停止。
- **放弃**　撤掉固定 PRO 徽章、彩色整圈渐变和字面二次弹跳。暂停控件移到演示区，主按钮点击留给宿主。
- **验收**　从鼠标移入换到键盘聚焦，不叠加两圈。点击只触发一次业务操作。忙碌结束、减少动效或卸载时，亮点立即停。

### 6  行内等待，小尺寸先看清运动方向

[查看成品](review.html#dash-ring)　[`dot-ring` · 原版](review.html#dot-ring) → [`dash-ring`](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/guide.md)

左侧弧长会变化，右侧靠连续亮度和点径表达方向。左侧现有 play() 实测转一轮后停住。两者在按钮里都只传递仍在等待。

- **带走**　以伸缩弧为主体，借点环沿运动方向衰减的规律。改成由 busy 状态控制启停，持续等待匀速衔接。
- **放弃**　去掉虚点底圈与 16 个逐帧改变半径的独立点。不给无进度来源的任务显示比例。
- **验收**　在 16、20、24 像素的图标槽分别测试。等待 5 秒不中断，结果返回后不残留帧。减少动效时保留静态忙碌符号与可访问文字。

### 7  轮廓追光，轮廓是输入，追光只写一次

[查看成品](review.html#square-trace)　[`star-trace` · 原版](review.html#star-trace) → [`square-trace` · 原版](review.html#square-trace) → `path-trace`

左边用 rect，右边用 path。二者都以 stroke-dashoffset 推进。右边还让轮廓本身旋转，眼睛会同时追两条运动。

- **带走**　把 square-trace 改名 path-trace。保留静止轮廓和亮段，吸收闭合路径输入及可配点划间隔。沿路径统一归一到 pathLength=100。
- **放弃**　两个旧标识一起退场。默认仍是圆角方框，星形留作替换路径的文档例子。移除星体自转，不新增形状切换面板。
- **验收**　给同一挂载函数分别传圆角矩形、星形和任意闭合标志。底图始终不转，接缝无闪断，只提取一个组件即可运行。

## 七项移出

移出指从运行包、画廊和检索中删除独立实现。对照项仅用于说明遇到类似需求时优先取什么，并不接收被移出项的源码或标识。保留来源、许可和历史记录。

| 当前实现 | 为何移出 | 对照 | 何时值得重新收录 |
| --- | --- | --- | --- |
| [`glow-effect` · 原版](review.html#glow-effect) | 按钮轮廓已经能接住关注点。多色晕染一旦越过边框，重点会扩散到相邻内容。 | [环绕描边流光](review.html#glow-effect) | 有明确的多色品牌光规范，且能在目标深浅底、裁切容器中验证。 |
| [`constellation` · 原版](review.html#constellation) | 星座的五个点彼此相连，会暗示节点之间有业务关系。纯装饰不需要这种暗示，线框立方体至少留下可复用的空间投影。 | [线框立方体旋转](review.html#constellation) | 能绑定真实节点、连通性或选中关系。否则在关联页使用静态示意。 |
| [`pendulum` · 原版](review.html#pendulum) | 单摆只能表达节奏，时间界面更需要可读的剩余量。未知时长用 dash-ring。 | [倒计时环形低时变色](review.html#pendulum) | 确有节拍、呼吸训练或相位输入，需要摆动来提示下一拍。 |
| [`twist-lines` · 原版](review.html#twist-lines) | 中心交叉的细线在紧凑尺寸里容易粘成一团。保留立方体的投影，放弃第二个没有业务输入的几何循环。 | [线框立方体旋转](review.html#twist-lines) | 有音频振幅、频率等真实输入，交叉形态能表达值的变化。 |
| [`orbit-pair` · 原版](review.html#orbit-pair) | 两点保持对径同步绕行，无法分辨两者是否对应独立状态。按钮里只留一个轮廓清楚的忙碌信号。 | [虚线旋转环](review.html#orbit-pair) | 双端同步、配对等确有两个独立对象，并能分别表达等待和连接完成。 |
| [`spinning-text` · 原版](review.html#spinning-text) | 不停转动的字要求眼睛跟随圆周。阅读短标题时，让整行一次落定更有用。静态徽章可以由项目排版承担。 | [分段显现](review.html#spinning-text) | 为某个品牌确需印章版式，有固定短文案、停止位置和静态替代。 |
| [`text-scramble` · 原版](review.html#text-scramble) | 随机字符会占用本该读到结果的时间。终端风格确有特色，但常用标题不需要解码过程。 | [分段显现](review.html#text-scramble) | 明确的谜题、揭晓或终端叙事，噪声本身有叙事作用。 |

## 十二组值得并存的近似项

判别方法很直接。把两者放进同一个真实页面，如果换掉其中一个会丢掉必要信息、输入方式、占位能力或明确的视觉用途，就分别保留。下表包含部分待精修项，处理细节见[逐项清单](components.md)。

| 对照试玩 | 如何选 | 分开的理由 |
| --- | --- | --- |
| [行内上传与文件卡](review.html#keep-1)<br>`upload-circle` / `matrix-upload` | 同样是上传，用户能拿来核对的内容不同。 | 只剩一格时，左边显示比例和确认就够了。右边能同时校对文件名、传输量与最终结果。两者都必须区分传输完成和服务端确认。 |
| [点赞与紧凑赞同](review.html#keep-2)<br>`like-burst` / `thumb-plus` | 决定因素是页面是否展示总数。 | 左边有会进退的总数，粒子只在新增时散开。右边只短暂给本次 +1，没有常驻数字。把公开计数带进问答工具条会改变信息结构。 |
| [通用开关与主题切换](review.html#keep-3)<br>`stretch-switch` / `pixel-particle-switch` | 常规开关看位置，主题开关还要预告整页变化。 | 左边适合十几项并排的设置列表。右边的光色与粒子能预演主题，也可中途反向。窄工具栏另有单图标 sun-moon。 |
| [三项标签与五项导航](review.html#keep-4)<br>`fluid-tab-bar` / `droplet-ripple-dock` | 一个给选中项留出文字空间，一个维持五个固定落点。 | 流体胶囊能展开短标签，适合需要文字辨认的少量目的地。玻璃导航更依赖稳定的图标记忆。不要把飞滴叠到伸展胶囊上。 |
| [确认框与就地编辑](review.html#keep-5)<br>`dialog` / `morphing-popover` | 阻断决策和保留草稿，需要两套关闭规则。 | 确认框里必须明确完成或取消。便签可以收起后继续工作，重新展开仍需找回草稿。来自卡片的详情还应保留 morphing-dialog 的对象连续性。 |
| [总量变化与逐位进退](review.html#keep-6)<br>`animated-number` / `flow-counter` | 前者表达总量趋势，后者让人看清进位发生在哪一列。 | 弹簧数值把整个数推向新目标，适合概览。逐位滚轮能固定分隔符和符号，更适合金额及相邻值。统一的只有终值播报。 |
| [天气图标与时段天气卡](review.html#keep-7)<br>`weather-icon` / `dither-weather` | 状态图标能嵌进一行，完整天气卡承担按小时查询。 | 左边只需回答晴、云还是雨。右边让用户选时段、换温标，并保持场景与读数同步。图标不应依赖天气卡的画布和数据。 |
| [五档强度与精读点阵](review.html#keep-8)<br>`kpi-balance-dots` / `dot-matrix-chart` | 点的长相相似，纵轴的含义不同。 | 余额卡的五格是强度等级，读数与强弱区间足够。右边要按日期查列值并汇总。后者必须先修金额不一致，才能迁入业务。 |
| [前期对比与粒度切换](review.html#keep-9)<br>`comparison-area-chart` / `granularity-spline-chart` | 同期位置的差值和跨时间粒度的基准比较，输入数据不同。 | 左边看本期相对上期的变化，右边切时间粒度，还能隐藏基准系列。右侧的轴标要先跟随输入数据。 |
| [单类聚焦与逐行比较](review.html#keep-10)<br>`concentric-intent-arcs` / `striped-breakdown-bars` | 中心占比便于聚焦一个类别，共同基线便于比较多个金额。 | 同心环保留列表与中心联动，不能根据不同半径的弧长排名。横条适合逐项核对数值。两者均有零值边界，精修后再用。 |
| [构成份额与阶段进度](review.html#keep-11)<br>`leader-proportion-bar` / `workload-rings` | 分完一个整体和各阶段独立完成，分母不同。 | 左边各段合在一起表示容量与余量。右边每个阶段有自己的进度，还要看任务数、负责人。不能把几项独立完成度合成一条占比。 |
| [批次入场与滚入可见区](review.html#keep-12)<br>`animated-group` / `in-view` | 一个由数据到达触发，一个由阅读位置触发。 | 结果列表到达时可让同一批内容按次序出现。长文滚动时只处理进入视口的对象。叠加两个延迟会让已到眼前的内容还看不见。 |

## 仍有争议的场景保留项

下列设计只有在对应场景里才建议使用。它们计在 51 件场景保留中。若将来要继续收紧，优先复核点阵等待和线框立方体。

| 保留项 | 与相似项拉开差别的条件 | 何时改用更简单的那件 |
| --- | --- | --- |
| [九点方阵](review.html#dot-grid) | 小方块按对角线依次点亮，能延续点阵产品从等待到显示网格内容的构图。 | 这是保留理由最弱的一件。若实际产品没有点阵语言，行内等待统一用 [dash-ring](review.html#dash-ring)。聊天回复的[横向跳点](review.html#bounce-loader)仍有独立的行内节奏。 |
| [线框立方体](review.html#wire-cube) | 八个顶点与边的投影可用来解释模型预览区的朝向，保留一种可拆借的空间构图。 | 普通等待用忙碌弧，平面标志用[路径描边](review.html#square-trace)。只有几何外观变化的循环图形无需继续扩充。 |
| [打字机](review.html#typewriter) | 光标推进、删除和补写能演示命令如何输入，删掉其中一段会丢掉演示步骤。 | 一句话从头到尾没有修改，直接用[分段显现](review.html#text-effect)。真实消息按到达顺序显示。 |
| [扫脸结果](review.html#face-scan) | 有真实核验结果时，扫描和表情变化能在专用终端提示当前步骤。 | 通用登录使用[提交反馈](review.html#submit-ring)。避免用固定时长动画暗示已完成核验。 |
