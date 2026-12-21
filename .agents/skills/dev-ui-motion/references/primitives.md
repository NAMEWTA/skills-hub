# Motion Primitives 接入

在[离线画廊](../assets/gallery/index.html)选 **Motion Primitives**，或在本技能目录运行 `node scripts/motion.mjs search motion-primitives`。有具体名称时可搜 `TextMorph`、`text-morph` 或“同字换位”。每个组件的指南记录演示条件、可调参数和复用入口。

## 先选动作和状态

| 项目中的问题 | 先比较这些组件 | 验收时观察 |
| --- | --- | --- |
| 总数、价格或时钟改变 | [弹簧数值](../assets/components/typography/animated-number/guide.md)连续逼近目标，[逐位数字滚轮](../assets/components/typography/sliding-number/guide.md)按位进退 | 快速加减、跨十、负号和小数位。业务读数来自真实目标值 |
| 标题随状态切换 | [同字换位](../assets/components/typography/text-morph/guide.md)保留重合字，[短语轮换](../assets/components/typography/text-loop/guide.md)替换整句。只需入场用 [TextEffect](../assets/components/typography/text-effect/guide.md) | 确认多次出现的相同字符各自移动。读屏只读一份原文 |
| 标签、列表、面板切换 | [共享底色](../assets/components/navigation/animated-background/guide.md)标出选择，[内容换场](../assets/components/transitions/transition-panel/guide.md)更换面板，[手风琴](../assets/components/lists/accordion/guide.md)保留多段上下文 | 焦点、选中值与可见内容一致。仅预览时保留原选择 |
| 图像和滚动 | [轮播](../assets/components/navigation/carousel/guide.md)按张翻页，[图片对比](../assets/components/gestures/image-comparison/guide.md)比较同一位置，[连续滚动](../assets/components/lists/infinite-slider/guide.md)展示重复序列 | 检查首尾边界、拖动取消、键盘操作和暂停。必须逐项浏览时用可手动翻页的控件 |
| 打开内容 | [确认弹窗](../assets/components/overlays/dialog/guide.md)等待选择，[共享元素详情](../assets/components/overlays/morphing-dialog/guide.md)保留来源，[编辑浮层](../assets/components/overlays/morphing-popover/guide.md)就地输入 | 检查 Esc、焦点返回、草稿和外部点击。实际模态层接入项目的焦点与滚动管理 |
| 指针反馈和视觉强调 | [磁吸](../assets/components/buttons/magnetic/guide.md)移动局部内容，[倾斜](../assets/components/cards/tilt/guide.md)改变视角，[聚光](../assets/components/cards/spotlight/guide.md)强调位置。其他效果见[分类](catalog.md) | 先保留命中区域和无指针操作。避免整张卡同时跟手、旋转又发光 |

## 用原生片段

以图片对比为例。先打开[试玩页](../assets/components/gestures/image-comparison/index.html)拖动竖线，按 Home、End 检查两个端点。按[指南](../assets/components/gestures/image-comparison/guide.md)复制 HTML、CSS 和 JS 三段。此系列的组件名与主片段名相同。

```sh
node scripts/motion.mjs extract image-comparison image-comparison
```

让外层容器有明确宽高，预览使用 `aspect-ratio: 3/2` 和 `container-type: size`。只在容器中查找组件根。项目已有字号时可改用设计系统的尺寸。

```js
const node = container.querySelector('.mp-image-comparison');
const demo = mountImageComparison(node, { enableHover: true });
demo.set(35);
// 在宿主卸载回调中执行
demo.destroy();
```

每份片段可独立挂载。需要多个实例时分别保存返回值。启用减少动效、触摸、键盘和快速反向检查同一操作。示例文案、图形与本地交互服务于试玩，业务状态、网络请求和权限判断沿用项目实现。离线版选取核心行为，弹簧、渐变插值和共享布局的近似见各条指南。

## 用 React 源码和调用示例

```sh
node scripts/motion.mjs react image-comparison
node scripts/motion.mjs react image-comparison image-comparison-hover
node scripts/motion.mjs react sliding-number clock
```

第一条输出核心 TSX、依赖和该组件的示例名。追加示例名可同时读到调用方式以及示例组合的其他核心组件。在画廊中搜示例名，或打开“放大试玩”后点选 React 示例，取用命令会随选择改变。左侧仍演示同一个原生片段。`toolbar-dynamic`、`toolbar-expandable` 自带示范内容，直接取组件即可。命令只打印文本。没有 Node 时可按路径查[核心源码](../assets/sources/motion-primitives/sources.json)与[示例源码](../assets/sources/motion-primitives/examples.json)。

1. 先看项目是否使用 React、Motion、Tailwind CSS 和相容的 TypeScript 配置。核对客户端边界、`@/` 别名、导出名和实际依赖。保留项目已有的 `cn` 等同类工具。沿用现有的受控值、焦点管理与样式约定。
2. 按输出中的文件路径取代码。若命令列出图片，只需从[共享图片](../assets/shared/images/)复制列出的文件到页面 URL 相对的 `./shared/images/`，也可换成项目图片。检查 import 路径、站点专用控件和占位链接。普通 `dialog` 的滚动锁接到 `@react-aria/overlays` 的 `usePreventScroll`，也可接项目已有能力。
3. 保留随代码输出的 MIT 许可。在目标项目分别检查类型、构建、键盘和减少动效。React 原始接口、单位和默认值以 TSX 为准。原生演示的 `mount…`、`replay` 和 `setTempo` 只用于对应的原生片段。
