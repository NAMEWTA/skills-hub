# 短语轮换

分类｜数字与文字
用途｜固定前缀，后一段文字按节奏向上替换。点击暂停或继续。
检索｜motion-primitives TextLoop Text Loop 文字轮播 上移 职位 替换 loop
画幅｜3/2
适配｜为最长词保留空间。读屏只暴露当前一项，离开页面时销毁定时器。

[试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| text-loop | 短语轮换 TextLoop 文字轮播 上移 职位 替换 loop | - | 对提取的 .mp-text-loop 调用 const demo = mountTextLoop(node)。卸载调用 demo.destroy()。 |

默认每 2 秒切换，过渡 300ms，前后项相差 20px。开启减少动效后改为点击切换。可调用 `demo.next()` 手动前进。

外层提供有宽高的容器并设置 `container-type: size`，也可改为项目字号。用 `demo.replay()` 试播，`demo.setTempo(true)` 放慢节奏。系统偏好减少动效时核对同一内容和操作结果。React 版在技能目录运行 `node scripts/motion.mjs react text-loop`，依赖和接口见[接入说明](../../../../references/primitives.md)。
