# 20 验证讲解页、语言和动效偏好

[验收票](../tasks/20-archify-viewer.md) · [规格 R4](../spec.md) · [Archify 逐文件清单](../../../../../../../../materials/archify/manifest.tsv)

2026-12-12，Windows，Node.js 24.21.0。在 `0a62643` 工作树上，使用固定来源 `0533457447cf40c351ac2a1744ab642053b88a01` 的完整 3.3.5 中文候选包。使用本仓安装器将候选包安装到隔离项目，以下命令中的 `bin/archify.mjs` 指该项目 `.agents/skills/zh-archify/` 内的入口。过程文件在本机 `temp/dev/opt-arch/`。

## 查看器和讲解页

用 `viewer2.mjs` 驱动隔离 Chrome 158.0.8127.108，视口 1440×900，禁止外部 HTTP 和 HTTPS 资源。记录在 `viewer2.log` 和 `images/`。

- 中文架构页没有动效偏好时显示静态，aria-pressed=false，活动动画 0。点击按钮后存储 live，重开页面显示动态。模拟 prefers-reduced-motion: reduce，按钮禁用且仍保留 live，等待过渡结束后活动动画 0。取消系统限制后恢复动态。
- 对照 [泰语目录](../../../../../../../../upstream-skills/zh-archify/locales/th.json) 和英文目录的全部 542 个键及每个值的占位符集合，未发现差异。改用 meta.locale=th 生成的页面，根语言为 th，动态按钮显示 เคลื่อนไหว。作者说明与界面语言独立。没有做泰语母语审校。
- 对缓存讲解页样本执行 `finalize explainer`，成功交付且保留 writing-scope-length 提醒。该命令默认没有浏览器门禁，另在浏览器打开检查，五个 section，资源时间线没有外部请求。分别插入 open、closed 的声明式 Shadow DOM 模板和外部图片，`check --json` 均以状态 1 拒绝，前两者为 unsupported-shadow-dom，后者为 external-image。见 `viewer/`。

## 四种请求

按[中文入口](../../../../../../../../upstream-skills/zh-archify/SKILL.md#choose-the-artifact)逐例判断是否调用工具。在独立目录和临时 HOME 复核文件与配置副作用，见 `decisions.mjs` 和 `modes.log`。请求分流为人工按规则走查，未运行独立宿主的自动路由评测。

| 请求 | 输入模式 | 产物 |
| --- | --- | --- |
| 一句话回答缓存是什么 | offer | 仅文本，无页面 |
| 比较两种缓存策略，只要文字 | always-on | 仅文本，无页面 |
| 缓存未命中时请求为什么变慢，做成一页 | offer | 直接生成一份 cache.html |
| 已关闭提议，比较两种缓存策略 | on-demand | 不提议、不生成 |

全部临时规则文件摘要保持一致，没有写入真实全局设置。保留中文安装名、偏好键与实际工具名，补充上游更新提醒与中文包安装之间的区别。
