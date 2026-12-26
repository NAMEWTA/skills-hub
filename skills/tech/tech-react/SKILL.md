---
name: tech-react
description: 实现和排查 React 组件身份、Hooks/Effect 订阅、SWR 异步缓存、流式 Markdown、虚拟列表滚动、CSS 层叠与浏览器 DOM/事件交互问题。用于切页旧数据覆盖、无限重渲染、新建项重播动画、滚动拉扯跳动、z-index/溢出失效、焦点环被裁、指针拖拽失效及流式页面主线程卡顿。先确认正在执行的渲染器是 React。
---

# React 组件身份、流式滚动与浏览器 DOM

从挂载点与实际路由确认渲染器、React 版本、是否启用 `StrictMode`、数据请求库（如 SWR/React Query）和虚拟列表实现。用一次操作串起事件、数据所有者、渲染、提交与真实 DOM 结果；开发模式下 `StrictMode` 额外调用组件函数与状态更新器不代表用户看见两次提交，定位提交次数须用 React Profiler 或真实 DOM 身份比对。

## 按症状读取专项参考

| 遇到的现象 | 读取参考 | 优先取得的证据 |
| --- | --- | --- |
| 无限 `useEffect` 循环、切页后空白或覆盖用户选择、`StrictMode` 副作用重复触发、首屏主题闪烁、批量插入丢项、动态挂载节点绑不上监听 | [状态、Hooks 与异步缓存](references/state-hooks-and-cache.md) | 提交次数、依赖变化、缓存写入与请求时序 |
| 流式输出时向上滚被拉回、到底后自动滚失灵、展开/折叠卡住或高度暴跳、Markdown 列表标号换行、流式渐显重播、`removeChild` 崩溃、滚动出现 600ms 长任务 | [流式渲染、虚拟列表与滚动](references/streaming-virtualization-and-scroll.md) | `ResizeObserver` 尺寸轨迹、长任务栈、DOM 节点复用与 `scrollTop` 残差 |
| Flexbox 滚动失效或输入框挤出、`@layer` `!important` 覆盖无效、弹窗被兄弟层挡住、Windows 多出双滚动条、焦点环被裁、真实鼠标拖不动、输入框高亮错位或弹窗误关 | [CSS 层叠、DOM 与交互事件](references/css-dom-and-interactions.md) | 计算样式、层叠上下文、事件传播链与经典滚动条环境 |

## 排查与改动原则

1. **先查结构归属，不堆临时补丁**：`z-index` 压不住先查兄弟层叠上下文并改用 `createPortal`；滚动打架先区分程序重测与真实用户输入，不要靠放宽像素阈值或删 `useEffect` 依赖掩盖。
2. **跨平台样式必须脱离 macOS 覆层滚动条测试**：`overflow-x-auto`、未定义 `scrollbar-none`、CJK 任意断字和自定义密度样式在 Windows 经典滚动条与窄屏下表现完全不同。
3. **性能优化必配正确性反证**：加 `memo`、降频流式提交或改虚拟列表渲染后，核对切换主题、改容器宽度、点击旧行、无动画首帧与完整最终输出，防止漏更新或跳过动画收尾。

## 验收与交接

在优化构建（production build）下用真实事件管线（如 CDP `Input.dispatchMouseEvent`、经典滚动条配置、受控 Promise 时序与合成高速流）复现旧故障再复验。交回最短事件序列、状态归属、DOM 节点复用或长任务测量结果，以及未覆盖的浏览器与视口范围。本技能不新建独立技术资料目录。
