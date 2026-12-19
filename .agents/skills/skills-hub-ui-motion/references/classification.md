# 分类与查重

从源包运行 `node scripts/motion.mjs search 关键词`，再扫 references/effects.md。先看主要操作目标，次看手势和视觉。日出卡片主操作是调时间，放 date-time，滑块和数字滚动入片段表。仅调色、时长或修正曲线时改既有项。交互、结构或可取用的核心视觉独立才新增变体。多处反复用到且能单独验证的片段才考虑另立组件，原目录仍需自给自足。

| 用途 | 目录 | 用途 | 目录 |
| --- | --- | --- | --- |
| 按钮与操作 | buttons | 开关与切换 | switches |
| 日期与时间 | date-time | 输入与表单 | inputs |
| 选择与下拉 | selects | 滑块与调节 | sliders |
| 导航与标签 | navigation | 弹窗与浮层 | overlays |
| 卡片与面板 | cards | 列表与内容 | lists |
| 加载与进度 | progress | 提示与反馈 | feedback |
| 数字与文字 | typography | 图标与图形 | icons |
| 图表与数据 | visualization | 拖拽与手势 | gestures |
| 局部过渡 | transitions | | |

先用已有分类。需要拓展时补本表，有实际组件才建目录。标签覆盖中英文用途、触发手势、运动方式、视觉材质和常见复用场景。让“价格变化”能命中时钟中的数字滚动，但不要把未实现的控件写进标签。
