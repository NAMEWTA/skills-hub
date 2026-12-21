# 同字换位

分类｜数字与文字
用途｜点击切换英文短句，相同字母移动到新位置，新字淡入，旧字淡出。
检索｜motion-primitives TextMorph Text Morph 文字变形 共享字形 重排 文案 FLIP morph
画幅｜3/2
适配｜按忽略大小写的字形和出现次数配对。替换为中文时同样保留重复字。

[试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| text-morph | 同字换位 TextMorph 文字变形 共享字形 重排 文案 FLIP morph | - | 对提取的 .mp-text-morph 调用 const demo = mountTextMorph(node)。卸载调用 demo.destroy()。 |

调用 `demo.set("微风向北")`。量取替换前后每个字的边界，先抵消位置差再回到原位。文字容器单行居中，过长文案宜改用分段显现。

外层提供有宽高的容器并设置 `container-type: size`，也可改为项目字号。用 `demo.replay()` 试播，`demo.setTempo(true)` 放慢节奏。系统偏好减少动效时核对同一内容和操作结果。React 版在技能目录运行 `node scripts/motion.mjs react text-morph`，依赖和接口见[接入说明](../../../../references/primitives.md)。
