# 微动效组件库取舍提案

**已实施 · 2026-12-25**　119 件收至 **105 件**，150 个片段收至 **136 个**。完成七组融合、七项移出和另外十六件精修。下文保留评审时的判断。

[打开现役画廊](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/index.html)　[查看实施回顾](review.html)　[核对验收记录](evidence.md)

[看每组得失](decisions.md)　[查全部 119 件](components.md)　[核对实测](findings.md)　[精修与验收](spec.md)　[实施计划](plan.md)

本目录的 `review.html` 保留原始清单。可以操作现役组件，查找历史项的原路径和去处。三帧图保留当时的设计意图，实际效果见上方成品。

## 在其他项目中取用

在已安装的 `.agents/skills/dev-ui-motion/` 下运行 `node scripts/motion.mjs search "星形路径"` 或 `node scripts/motion.mjs extract path-trace`。其余六个主体也可以单独提取。

| 检索词 | 返回的主体 | 接入时先给什么 |
| --- | --- | --- |
| 胶囊收缩 | submit-ring | 返回 Promise 的 run 与动作、结果文案 |
| 补零滚动 | flow-counter | 当前值、格式与连续更新方式 |
| 分段切换 | animated-background | 真实按钮、初始项和选择回调 |
| 搜索工具栏 | toolbar-dynamic | 输入回调与外部收起时机 |
| 按钮描边 | border-trail | 业务点击事件与忙碌状态 |
| 行内等待 | dash-ring | busy 和可访问名称 |
| 星形路径 | path-trace | SVG 闭合路径与亮段占比 |

## 先看三组

- **最值得合的是[分段选择](review.html#animated-background)。** 滑块经过中点时稍微拉长，很有手感。留下这个动作，把落点交给真实按钮的宽度和位置。换成四个中文标签也该好用。
- **最值得分开的是[两种上传](review.html#keep-1)。** 一行附件只够放百分比和结果。上传中心需要核对文件名、已传容量和最终确认。把其中一个改成另一个的皮肤，会丢掉信息或占用不必要的空间。
- **最愿意舍掉的是[随机字符解码](review.html#text-scramble)。** 它能制造悬念，也让每位读者为读清一句话多等一次。普通标题保留分段显现。只有叙事真的需要解谜，才值得重新收录。

## 哪些值得优先用

这是个人跨项目复用建议，依据是当前实现、视觉对照和典型使用任务。没有项目调用频率统计。“首选”表示遇到对应问题时先看它，仍需结合宿主数据与输入方式验收。

| 建议 | 当前件数 | 处理 |
| --- | ---: | --- |
| 首选 | 31 | 任务明确，动作能解释操作或结果。先从下面的例子挑。 |
| 场景保留 | 51 | 在特定版式、信息密度或品牌语境里有独立作用。 |
| 精修后保留 | 23 | 含 7 个融合主体和另外 16 个单项。修正项可与精简范围分开审核。 |
| 并入 | 7 | 把有价值的交互移给主体，通过对照验收后撤下原入口。 |
| 移出 | 7 | 放弃独立实现及预设，保留来源记录与本次取舍依据。 |

| 遇到的设计问题 | 推荐先打开 | 最值得借用的细节 |
| --- | --- | --- |
| 填验证码、修正输入 | [验证码](review.html#otp-entry) · [校验反馈](review.html#error-shake) | 一次粘贴整段，出错时把注意力带回具体字段，文字解释如何修正。 |
| 排队、排序、原位改内容 | [拖拽排序](review.html#drag-reorder) · [就地编辑](review.html#morphing-popover) | 邻行让位时能追踪原对象，收起编辑器后仍能找回草稿。 |
| 时间与连续控制 | [昼夜选时](review.html#sunrise-time-picker) · [场景调灯](review.html#scene-lighting-panel) | 天光和灯光都对应同一个可操作的值。保留直接输入与精确读数。 |
| 日常设置与品牌主动作 | [拉伸开关](review.html#stretch-switch) · [像素主题开关](review.html#pixel-particle-switch) | 密集行只需辨认位置。主题切换可以用一次粒子重排预告整页变化。 |
| 解释指标变化 | [阈值试算](review.html#hatched-threshold-chart) · [行内趋势](review.html#scrub-sparkline-table) | 拖动目标线就能知道多少项达标，沿一行回看历史就能核对当周排名。 |

## 建议合并的七对

| 当前两件 | 合并后入口 | 只留下这一套体验 |
| --- | --- | --- |
| [submit-ring 与 submit-morph](review.html#submit-ring) | `submit-ring` | 胶囊收成等待环，成功后展开结果，失败原位重试。 |
| [flow-counter 与 sliding-number](review.html#flow-counter) | `flow-counter` | 位数与符号按格式排好，连续拖动时缩短滚动距离。 |
| [animated-background 与 segment-glide](review.html#animated-background) | `animated-background` | 实测标签尺寸，滑过中段时轻微伸长。 |
| [toolbar-dynamic 与 search-expand](review.html#toolbar-dynamic) | `toolbar-dynamic` | 保留双按钮工具栏和原有展开节奏，接入输入回调与中文选词保护。 |
| [border-trail 与 shine-upgrade](review.html#border-trail) | `border-trail` | 一束光沿圆角走一圈，文字保持平稳。 |
| [dash-ring 与 dot-ring](review.html#dash-ring) | `dash-ring` | 伸缩弧带渐淡的尾部，真实等待结束就停。 |
| [square-trace 与 star-trace](review.html#square-trace) | 新名 `path-trace` | 底图固定，亮段只沿传入路径移动。星形进指南当参数示例。 |

## 建议直接移出的七件

| 范围 | 移出项 | 会放弃什么 |
| --- | --- | --- |
| 按钮强调 | [glow-effect](review.html#glow-effect) | 多色外发光与换色预设。保留轮廓内的短时强调，避免光晕污染邻钮。 |
| 装饰图形 | [constellation](review.html#constellation) · [pendulum](review.html#pendulum) · [twist-lines](review.html#twist-lines) | 星座连线、单摆节拍、交叉线束。三者都缺少能让使用者读出关系、时间或强度的输入。 |
| 等待反馈 | [orbit-pair](review.html#orbit-pair) | 双点对转。现有设计无法分别表达两个对象的状态，单一忙碌弧已经足够。 |
| 文字效果 | [spinning-text](review.html#spinning-text) · [text-scramble](review.html#text-scramble) | 旋转印章和解码悬念。在常规标题里优先保证首次可读。 |

## 取舍边界

沿用[上一轮拆分成果](../refactor_2026-12-25-motion-review/evidence.md)。独立用途继续单独提取。换一个轮廓、颜色或轨迹就能复用同一行为时，收成一件。若换掉会改变读数、触发方式、焦点规则、占位或有明确用途的视觉构图，则分别保留。[十二组并存对照](decisions.md#十二组值得并存的近似项)列出容易误合的情况，另列[四件有争议的场景保留项](decisions.md#仍有争议的场景保留项)。

已减少 14 个入口。另有 16 个保留项完成精修，详见[实测记录](findings.md)。未重排画廊或恢复合集。
