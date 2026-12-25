# 从审美判断到可复查的前端行为

检索日为 2026-12-25。用 `frontend design slop / generative UI diversity / design hierarchy`、`中文排版 / 表格密度 / optical alignment`、`pixel art / devicePixelContentBox / tabular-nums`、`animation interruption / slider / error recovery` 等组合检索。下表指向公开原文或规范条目。网页版本以本次可读内容为限。操作建议是对本项目的推导，具体字号、色值和动效参数见[原型说明](../design.md)。

## 设计判断的依据

| 编号与来源 | 能复用的判断 | 本项目限制或反例 |
| --- | --- | --- |
| W1 [Anthropic，Improving frontend design through Skills](https://claude.com/resources/articles/improving-frontend-design-through-skills) · [OpenAI，Designing delightful frontends](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4) | 前者讨论生成结果趋同和按任务给具体指导。后者建议把素材的构图、风格和用途说清，渲染后检查。 | 给出内容、使用场景与验收参照。仅替换一种流行字体或另一种强调色仍可保留原来千篇一律的结构。 |
| W2 [Imteyaz 等，Design Theater](https://arxiv.org/abs/2607.22928) | 摘要报告以 24 项任务、5 个工具、120 个界面比较设计理由与实现，功能项尤其值得回查。 | 只取验证问题。不能把该实验的失效率推算到本仓。声称“能恢复”就实际取消一次，再看数据和焦点。 |
| W3 [Rusia 等，Design Creativity Bench](https://arxiv.org/abs/2610.11539) · [Peng 等，DesignPref](https://arxiv.org/abs/2511.20513) | 前者区分合题、同题差异、跨产品变化。后者记录设计师对同一视觉方案的偏好差异。 | 均按预印本摘要取设计问题，未复跑实验。不设通用“AI 味百分比”。同题看结构，跨题看能否换掉安排，喜好交给使用者。 |
| W4 [Linear 的界面重设计](https://linear.app/now/how-we-redesigned-the-linear-ui) · [NN/g 视觉层级](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/) | 把导航、页头、面板、视线与密度一起看。在常见和最挤的场景中试方案。 | 工作台的顶部信息不该抢过当前对象。需要读数字的观测簿，不沿用观潮台的大图。 |
| W5 [Ant Design 亲密性](https://ant.design/docs/spec/proximity-cn/)与[对齐](https://ant.design/docs/spec/alignment-cn) · [Carbon 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/) · [Smashing Magazine 网格指南](https://www.smashingmagazine.com/2017/12/building-better-ui-designs-layout-grids/) | 用距离表达关系，用共同边缘支撑扫读。Carbon 区分固定间距与流动列宽。 | 先标端点，再选比例。Carbon 的 8px 单元不替换本仓预设的 4px 间距。网格辅助线不能证明字面光学对齐。 |
| W6 [W3C 中文排版需求](https://www.w3.org/TR/clreq/) · [MDN text-wrap](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-wrap) · [等宽数字](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-variant-numeric) | 核对标点禁则、混排、字形与断行。短标题可试平衡换行。数字字形支持时固定每位宽度。 | CLReq 是排版需求资料。不要按英语单词数裁中文。`tabular-nums` 也不保证负号、单位和小数点对齐。 |
| W7 [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) · [Rauno Freiberg 界面指引](https://interfaces.rauno.me/) · [Josh W. Comeau 的阴影方法](https://www.joshwcomeau.com/css/designing-shadows/) | 先做几何对齐，再看可见轮廓、阴影光源、动效可中断与焦点。 | 视觉偏移约 1px 只作比较。改变父级内边距可能破坏整列。阴影用于深度，列表不需要每行悬浮。 |
| W8 [NN/g 空状态](https://www.nngroup.com/articles/empty-state-interface-design/) · [GOV.UK 单处报错](https://design-system.service.gov.uk/components/error-message/)及[错误汇总](https://design-system.service.gov.uk/components/error-summary/) | 在失败处说明发生了什么和恢复方法。多个错误时提供到对应字段的路径。 | 搜索无匹配给清除筛选，首次为空给创建路径。一次请求失败不能标成用户输入有错。 |

## 像素、材质与响应式

| 编号与来源 | 能复用的判断 | 现场测试 |
| --- | --- | --- |
| W9 [web.dev 像素映射](https://web.dev/articles/device-pixel-content-box) · [MDN image-rendering](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/image-rendering)与[像素画缩放](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look) | CSS 尺寸、后备位图、设备像素分开。非整数缩放时，同样大小的色块可能占不同数量的物理像素。 | 先决定是细线要清楚，还是画面本来就要颗粒。数据线走 SVG，低分辨率插画用固定逻辑行高。测试非整数 DPR 与跨屏重绘，不能许诺每个像素都等大。 |
| W10 [Pixel Joint 像素画教程](https://pixeljoint.com/forum/forum_posts.asp?TID=11299) · [Android Arts 像素画教程](https://www.androidarts.com/pixtut/pixelart.htm) | 用连贯色块保住轮廓，检查孤点、边缘并行色带和抖色纹理。 | 缩小时先看灯塔和地平线。海面可以有高光，标签、数字、焦点不做颗粒化。教程作为美术观察参考，未搬运图像。 |
| W11 [MDN 容器查询](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries) · [滚动条留位](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-gutter) · [web.dev 布局偏移](https://web.dev/articles/optimize-cls) | 看容器而非只看屏幕。为异步内容留出空间。区分覆盖式与占位式滚动条。 | 比较打开对话框前后原按钮的 x、y、宽、高。检查插入新行后焦点是否还可见。一次低 CLS 不证明交互没跳。 |

## 控件、动效与性能

| 编号与来源 | 能复用的判断 | 不适用时怎么办 |
| --- | --- | --- |
| W12 [Carbon Motion](https://carbondesignsystem.com/elements/motion/overview/) · [Emil 的交互细节](https://emilkowal.ski/ui/good-vs-great-animations)和[七个动画建议](https://emilkowal.ski/ui/7-practical-animation-tips) | 区分高频操作反馈和低频表现。弹层有明确来源时按触发边设置原点，针对距离、频率和再次输入试缓动。 | 没有空间关系的对话框用小幅进入。拖动直接跟手，别给每个事件排过渡。频繁触发时先试即时结果。 |
| W13 [Motion 减少动效](https://motion.dev/docs/react-accessibility) · [MDN 偏好查询](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) · [WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) | CSS 与脚本都要响应偏好，运行中切换也要停在真实状态。 | 2.3.3 属 AAA。这里选择提供减少动效为产品目标。等待时仍有文字，成功、失败和焦点仍可达。 |
| W14 [web.dev 动画性能](https://web.dev/articles/animations-guide)及[帧内工作](https://web.dev/articles/rendering-performance) · [CSS 过渡实践](https://www.joshwcomeau.com/animation/css-transitions/) | 先量输入、布局、绘制和合成。优先限制属性和面积，分开可见层与稳定命中区。 | 若绘制在 Canvas 上，单换 CSS 属性不能解决全景重绘。合并同帧更新，停止空转，再录同一条输入轨迹。 |
| W15 [React Aria Slider](https://react-spectrum.adobe.com/react-aria/Slider.html) · [原生 range](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range) · [APG Slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) · [丢失捕获](https://developer.mozilla.org/en-US/docs/Web/API/Element/lostpointercapture_event) | 保留范围、读数、可访问名称、方向键和取消。值难以理解时给可读文字。 | 精确时刻需要细调手段。本例步长五分钟，方向键逐步、点按定位。生产上需要分钟级精度时补输入框。触摸辅助技术另测。 |
| W16 [原生 dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) · [APG 模态对话框](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) · [Base UI Dialog](https://base-ui.com/react/components/dialog) | 对照标题、初始焦点、背景隔离、焦点循环、Esc 和关闭后焦点。 | 先沿用宿主控件。可编辑对话框不能照抄只遍历按钮的示例。删除触发器后将焦点交给合理的下一处。 |
| W17 [APG 单选](https://www.w3.org/WAI/ARIA/apg/patterns/radio/)与[标签页](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) · [GOV.UK Radios](https://design-system.service.gov.uk/components/radios/) | 互斥选值、切换面板和页面导航有不同的键盘预期。 | 两个版式用单选，页面入口用链接，当前页显示 `aria-current`。同一条滑动底色不能决定语义。 |
| W18 [NumberFlow](https://number-flow.barvian.me/) · [Radix Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip) | 比较数字过渡、首次提示与连续提示的控制方式。 | 动画中的旧字只绘制，暴露最终数值。触屏上不能只靠悬停提示。可见文字足够时省去提示。 |

## 核对标准层级

下列是 [WCAG 2.2](https://www.w3.org/TR/WCAG22/) 中与本例有关的检查点。只列本轮选型所需部分，不能用这张表签发符合性结论。

- A1　[文本对比](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) AA 的一般文字至少 4.5:1，大字 3:1。[非文字对比](https://www.w3.org/TR/WCAG22/#non-text-contrast) AA 要核对识别必要控件或状态的图形与相邻背景，适用时至少 3:1。图上文字要测实际合成背景，不拿最亮的像素代替最差处。
- A2　[重排](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) AA 检查纵向滚动内容等效 320 CSS px 宽以及横排滚动内容等效 256 CSS px 高。必要的二维内容有例外。另查[文字放大](https://www.w3.org/TR/WCAG22/#resize-text) 200%。重设根字号用于暴露问题，不能代替浏览器原生缩放。
- A3　[最小目标尺寸](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) AA 一般为 24×24 CSS px，间距等例外按条款核对。44×44 属[增强目标](https://www.w3.org/TR/WCAG22/#target-size-enhanced) AAA 的基准。需按平台和密度另选触摸热区。
- A4　[拖动](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) AA 要有不拖动的单指针操作，必要拖动或用户代理规定的行为按原条款判断。单有键盘替代还不能回答点按问题。
- A5　[焦点不被完全遮挡](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)和[状态消息](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)均属 AA。检查新行、固定反馈和滚动区。视觉上能看见一条消息，不代表辅助技术已经读到。
