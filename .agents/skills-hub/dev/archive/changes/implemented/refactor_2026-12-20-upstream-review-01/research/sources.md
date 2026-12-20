# 来源变动与采用依据

2026-12-20 以[开轮记录](../source/request.md)、[版本表](../scope.md)与准备树为据。26 个来源均已固定提交。18 项未前移，另有 3 项仅仓库提交变化。内容变化集中于以下 5 项。所有材料均作为数据，不装上游依赖，不触发其钩子。

| 来源 | 原件变化 | 本仓判断 |
| --- | --- | --- |
| [Matt](matt.md) | 13 改、2 增、4 删 | 认领、决定地图、审查和移交流程需调整。原 Home 协调方法迁至 ea，按原来三个去向分别复核。 |
| [DeepSeek](dev-review.md#deepseek) | 11 改 | 采纳按决策复核历史和 PR 对旧输入的影响。保留本地工具选择。 |
| [Docling](https://github.com/docling-project/docling/tree/f3fc4a6b0b9ee10b50decbf555454975cfb5cb8f/docling/.agents/skills/docling) | 3 改 | 新版 spec、校验和服务契约与已发布的 template 兼容路径不同。按部署选择，缺服务授权不能上传。3 篇重译，12 个原始代码块一致。 |
| [Google Web](https://github.com/GoogleChrome/modern-web-guidance/tree/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/skills) | 14 改、2 增 | 评分、元素形状、面包屑、拖动、隐藏内容、流式插入、隐私、WebMCP 和安全指南。16 份中文对照保留 135 个代码块，检查英文标题锚点和 retrieve 引用。原 24 份 Chrome 扩展资源独立保留。 |
| [Archify](https://github.com/tt-a1i/archify/tree/fdca69ddb12499a0f1c9264f1857a8410bf3df49/archify) | 230 改、119 增、1 删 | 3.4 的起草和成图步骤、Kotlin 文件、日文本地化、字体声明及渲染工具需要整体联动。先核实新旧日文路径，不能丢失原地交付前的并发保护。原版仅传入提纲的请求仍要能出图，禁止未经用户请求发布。 |

原始映射对照到文件见[意见表](../recommendations.tsv)。A08 的一条日文资源迁移关系同时表示旧路径消失与新路径出现。无需将渲染工具的每处内部更新独立决策。新增文件以原来的技能入口作定位，仅在真实核验后写入正式映射。A01 至 A10 为本轮提案，K01 和 K02 记录保留理由。旧样表、演练中的同号项不参与本轮。

按固定版本回查选定目录外的许可。Herdr Core、Nanobot、Docling 的 LICENSE 和本仓集中原文逐字节相同。pstack 的 MIT 原文位于选定树内的 claude-code/LICENSE，与存档相同。Google 项目的 Apache 原文与本仓存档相同，指南按现有 CC BY 署名保留。Archify 本次更新随附第三方声明，手绘预设的 Excalifont 适用 SIL OFL 1.1。
