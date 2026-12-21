# 逐字波光

分类｜数字与文字
用途｜一束光扫过字母，每个字依次抬起、转动再落下。
检索｜motion-primitives TextShimmerWave Text Shimmer Wave 逐字跳动 流光 立体 波浪 文字 wave
画幅｜3/2
适配｜用同一时间轴驱动亮度和空间位移，保留原文字作为按钮名称。

[试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| text-shimmer-wave | 逐字波光 TextShimmerWave 逐字跳动 流光 立体 波浪 文字 wave | - | 对提取的 .mp-text-shimmer-wave 调用 const demo = mountTextShimmerWave(node)。卸载调用 demo.destroy()。 |

默认单圈 1000ms。相邻字延迟为周期除以字数和 `spread`，峰值前移 10px、抬升 2px、放大 1.1 倍。点击暂停，恢复时从原相位继续。

外层提供有宽高的容器并设置 `container-type: size`，也可改为项目字号。用 `demo.replay()` 试播，`demo.setTempo(true)` 放慢节奏。系统偏好减少动效时核对同一内容和操作结果。React 版在技能目录运行 `node scripts/motion.mjs react text-shimmer-wave`，依赖和接口见[接入说明](../../../../references/primitives.md)。
