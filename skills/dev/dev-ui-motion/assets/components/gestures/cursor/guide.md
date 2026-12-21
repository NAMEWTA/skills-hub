# 局部自定义光标

分类｜拖拽与手势
用途｜光标进入画布后变成局部取色指针，离开恢复系统光标。
检索｜motion-primitives Cursor Cursor 光标指针 鼠标跟随 局部游标 悬停 cursor pointer
画幅｜3/2
适配｜仅在已挂载的目标区隐藏默认鼠标。保留触屏点按与键盘选色，不覆盖整页指针。

[试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| cursor | 局部自定义光标 Cursor 光标指针 鼠标跟随 局部游标 悬停 cursor pointer | - | 对提取的 .mp-cursor 调用 const demo = mountCursor(node)。卸载调用 demo.destroy()。 |

光标中心与实际指针重合，坐标取自当前画布。触摸按下选色，左右方向键切换。减少动效时保留系统指针，销毁后移除隐藏样式。React 版的 attachToParent 可限制作用范围。

外层提供有宽高的容器并设置 `container-type: size`，也可改为项目字号。用 `demo.replay()` 试播，`demo.setTempo(true)` 放慢节奏。系统偏好减少动效时核对同一内容和操作结果。React 版在技能目录运行 `node scripts/motion.mjs react cursor`，依赖和接口见[接入说明](../../../../references/primitives.md)。
