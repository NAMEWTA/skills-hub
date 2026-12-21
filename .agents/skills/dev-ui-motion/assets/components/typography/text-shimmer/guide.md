# 文字流光

分类｜数字与文字
用途｜亮带沿文字横扫，点击文字暂停或继续。
检索｜motion-primitives TextShimmer Text Shimmer 闪光 扫光 加载 渐变字 shimmer
画幅｜3/2
适配｜亮带宽度随字数改变。业务等待由宿主决定，停止动画时文字仍然清楚。

[试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| text-shimmer | 文字流光 TextShimmer 闪光 扫光 加载 渐变字 shimmer | - | 对提取的 .mp-text-shimmer 调用 const demo = mountTextShimmer(node)。卸载调用 demo.destroy()。 |

以文字宽度为参照将背景从右端移向左端，周期 2000ms。参数 `spread` 控制字数到亮带半宽的倍率，短文案保留最小宽度。

外层提供有宽高的容器并设置 `container-type: size`，也可改为项目字号。用 `demo.replay()` 试播，`demo.setTempo(true)` 放慢节奏。系统偏好减少动效时核对同一内容和操作结果。React 版在技能目录运行 `node scripts/motion.mjs react text-shimmer`，依赖和接口见[接入说明](../../../../references/primitives.md)。
