# 哪些取舍有实测依据

[提案](brief.md)　[对照页](review.html)　[逐件判断](components.md)　[验收口径](spec.md)

**实施前基线**　下列数字和源码描述记录改动前的现象。源码链接现已指向修订后的同名文件，旧组件链接指向取舍记录。修后结果见[精修报告](evidences/refine.md)。

2026-12-25 在 Windows 上用 Playwright 和 Chrome 159.0.8154.113 打开工作树中的[本地组件目录](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/index.html)。按 480 × 320 的内嵌尺寸分批查看 119 个当前示例，采集初始画面以及发送重播消息后约 0.5 秒和 1.3 秒的画面。首帧、终态、文字清晰度和邻近元素是否被干扰用来判断设计取舍。需要输入的组件还要人工操作，重播不保证触发每个业务分支。

下面的定向用例取自源包的[提取工具](../../../../../../../skills/dev/dev-ui-motion/scripts/motion.mjs)。按标识选出三份源码里的对应片段，放到宽 490 像素的空白宿主，用指南中的挂载函数传入下列数据。除等待环外启用减少动效，以便直接读取结果。可点击表内标识定位判定代码。普通预览仍用默认数据，不能重现所有边界输入。

## 这四项可能让读者得到错误数字

| 组件与源码位置 | 输入与操作 | 读到的结果 | 对迁移的影响 |
| --- | --- | --- | --- |
| [点阵柱图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/script.js) | `series` 的 `total-daily` 传 `[1,1,1]`，日期为 A、B、C，`unitScale` 取 24。聚焦图表，按 Home，再按两次右键。 | 三个等高列的浮层依次为 `$24K`、`$27K`、`$30K`。浮层额外加了 `(active % 3) * 3`，汇总没有加。 | 同一数值凭所在列改变金额。应同为 `$24K`，合计 `$72K`。另查第 30 行，换序列时列数仍取自 total-daily。 |
| [同心三环](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/concentric-intent-arcs/script.js) | `data.ideas` 三项按半径 74、57、40，分别传入计数 99、1、0。 | 文字为 99%、1%、0%。按 `1 − stroke-dashoffset / (2πr)` 反算，弧长为 99%、6%、6%。绘制给每项设了 6% 下限。 | 0 和 1 画得一样长，容易把零看成非零。保留行选区，用行承接小值命中。 |
| [斜纹构成条](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/striped-breakdown-bars/script.js) | `data.channel.items` 传 A、B 两项，`amount` 都为 0。 | 两行各显示 `$0`，总计显示 `$1`。防止除零的兜底值被用作实际总额。 | 总额应保留 `$0`，占比进入零值展示，轨道无填充。 |
| [多粒度曲线](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/granularity-spline-chart/script.js) | `gran` 取 `quarterly`。四个标签为春、夏、秋、冬，`you` 为 4、9、12、16，`sim` 为 3、4、5、6。 | 刻度仍显示 0% 到 8%，横轴写着 Jan、Apr、Jul、Oct、Dec。主图与游标都按 8.5 缩放。 | 高值越过绘图区，日期也会误导读者。坐标、曲线、游标须共享当前序列的标签和范围。 |

以上四件都保留独特的阅读或操作方式。建议先修对应问题，再用于真实数据。修复可独立安排，不影响本次收录数量。

## 融合前先核对差异

| 对照 | 怎么试 | 观察与判断 |
| --- | --- | --- |
| [提交反馈](review.html#submit-ring) | 刻意让 `run` 返回 `undefined`，点击后等一次微任务。 | [等待环](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/submit-ring/script.js)进入 done 并报“提交成功”。[胶囊 · 原版](review.html#submit-morph)检查返回值，进入 error 并提示重试。此例模拟宿主漏写 return。融合时保留后者的防护。 |
| [分段选择](review.html#animated-background) | 给 [segment-glide · 原版](review.html#segment-glide) 追加第三个同结构按钮，挂载后调用 `ui.set(2)`。 | 第三个按钮的 `aria-pressed` 为 true，图中仍只有 List 和 Grid。选框 x 为 146，宽为 −136。当前插值只适合两个端点，改用实测目标位置。 |
| [逐位读数](review.html#flow-counter) | 给 [flow-counter](../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/flow-counter/script.js) 配置两位最少整数位及一位固定小数。[sliding-number · 原版](review.html#sliding-number) 沿用默认位数。依次设置 9.9、10、107.2、−2.5。 | 两者的可访问读数均含 09.9、10.0、107.2，负值的减号字形有差别。后者拖动时或更新间隔小于 160 毫秒时走短程，源码时长为 220 毫秒，普通更新为 340 毫秒。保留连续输入处理。 |
| [行内等待](review.html#dash-ring) | 正常动效下调用一次 [dash-ring](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/dash-ring/script.js) 的 `play()`。约 0.50、1.25、1.65 秒读取末圈旋转。 | 本次约为 255°、440°、440°。脚本原本设计为单次播放。若用作真正的等待状态，需在请求未完成时持续衔接。 |

## 需要说清的语义与边界

- **[超越折线](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/crossover-line-chart/script.js)**　给 12 周两条序列分别恒定传入 10 和 30，同时故意保留冲突的 `crossIdx = 6` 和 `milestone = 'Passed A'`。按 End 后仍读到 `data-reached="true"` 和 Passed A。组件目前信任宿主的标记。建议在数据变化后重新核对交叉条件。
- **[六瓣图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/petal-funnel/script.js)**　默认六类合计 125，其中 57 与 38 两类合计 95，显示 76%。这是所选状态占总量的比例。保留花瓣选区，建议把“转化漏斗”改称“六瓣状态分布”，不暗示逐级流失。
- **[韦恩图](../../../../../../../skills/dev/dev-ui-motion/assets/components/visualization/venn-overlap-chart/script.js)**　源码把半径固定为 56 与 66。允许示意性布局，图例应说明精确量看分区数字。
- **[购物车](../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/cart-drop/script.js) 与 [铃铛](../../../../../../../skills/dev/dev-ui-motion/assets/components/feedback/bell-notify/script.js)**　两份示例用 `word('1', …)` 画角标。真实总件数和未读数需要各自的数据来源。前者由用户加购触发，后者可由外部消息触发，建议分别保留。

## 证据覆盖范围

审核页已逐一加载 119 个单项、7 组融合、7 组移出和 12 组并存对照，验证筛选、试算、清单与刷新重置。抽取五种内容，在宽 320、390、601、768、841、980、1180、1366 像素的浏览器中检查外层页面横向溢出。移动版用桌面浏览器调整视口检查。

上述结果只覆盖当前工作树与列出的样本。没有对全部组件做逐帧性能测量、真机触控或读屏器验证。品牌视觉取舍和首选顺序是设计判断。此处记录的评审时点尚未实施融合。
