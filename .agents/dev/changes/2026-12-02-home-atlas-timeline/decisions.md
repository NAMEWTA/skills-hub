# Home Atlas 产品取舍

2026-12-02，用户确认了默认 v1 方案，并追加统计。D1–D3 是确认采用的原型口径，D4 记录新增统计的实现选择。[实施授权](source/implementation-request.md) · [规格](spec.md)

## D1 窗口按原段结束日

**建议将相同结束日的合格日志放在同一窗口。** 现行 `ledger.mjs` 的 `windows` 用 `(from ?? 'single') + '_' + to` 作键。Markdown 解析器已提供 `from`、`to`、`items` 和 `key`。当前五组是键值不同的结果，改网站投影就能得到 5 仓、5 段、641 条的一窗视图。[分组实现](../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs) · [正文解析](../../../../skills/home/home-website/assets/website/site/templates/project-logs.mjs)

首窗只有确定的右端。随后用前一个有公开日志的右端作为左边界。这是相邻观测截止日之间的展示范围。原段可能覆盖更长历史，标题保留真实原值。晚存时沿用 writer 记录的右端。若补录插入 12-01 与 12-08 之间的 12-04，结果是“截至 12-01”“12-02 — 12-04”“12-05 — 12-08”。12-08 的窗口锚点仍指向它，已经撤掉的最后一段可以使该窗口消失。每条摘要仅随原段出现一次。单日期可归组，零项基线可显示，未知的左端照实留空。旧的全历史状态存在 `displayDates.from: null` 而 Markdown 含精确起点的实例，以正文保留该起点。

| 口径 | 收益 | 代价 |
| --- | --- | --- |
| 按原段右端和相邻右端划窗（推荐） | 同日五仓自然同窗，原始段和锚点可复用，给同一快照相同结果 | 中间补录、撤项或隐藏可能改变相邻窗口左端。最早窗口只能说“截至” |
| 固定自然周或月 | 窗口边界稳定，可对比自然周期 | 不同记录日会合并。需明确自然周起点或月口径，批量观察与展示区间会更松散 |
| 统一采集批次定义全站窗口 | 能表达哪些仓库参与同一次观察，可维护固定窗口 | 需要协调层持久化批次归属。当前只有分仓状态，旧五段无法据此证明真实批次身份 |
| 保留完整起止日期对作窗口 | 标题直接对应每段的原始跨度 | 本次五仓仍分五组，无法达成同一观察窗口下连续按项目阅读 |

**已采用右端划窗。** 补录后按快照重算相邻窗口。每段预览两条，剩余可展开。[首窗与后续窗口](prototype/index.html#timeline)

## D2 登记与成功日志共同决定资格

**建议以当前登记作身份约束，再以已经保存且能核对正文的日志状态缩小公开集合。** 当前 11 项登记、7 项状态、5 项交集。单取状态会重新公开已撤登的 `cde-base` 和 `cde-monorepo`。沿用全部登记则六个项目仍产生空日志入口。公开设置现有 `hidden` 和 `showChangelog`，建议在“只展示具备可公开日志的项目”下，两种关闭均从公开集合排除。零项成功基线可作为已记录的公开项目。[现行登记与配置边界](../../../../skills/home/home-website/assets/website/scripts/inputs.mjs) · [既有公开字段约定](../../archive/changes/implemented/feature_2026-12-02-home-website/spec.md)

### 成功状态怎么证明

1. 先验证状态文件版本、结构及保存链的适用字段。以登记 ID 关联该仓，显式关闭和撤项先剔除。应展示的项目有 `pending` 时让候选失败，包括首次 pending 和已有成功段的 pending。相同状态与正文经成功确认后可重试。状态文件缺失按首次空态或已知输入丢失处理，已知成功站点的来源缺失应报告。
2. 对项目的成功记录与有效日期、原表统计可核对的正文段逐段进行一对一匹配。最少核对右端、提交数，以及状态明确提供的左端。基线和重建基线用其单日标题与零提交约束。旧首次全历史状态缺左端时，可由同右端、提交数及保存/正文顺序定位。writer 向状态末尾追加，向正文开头插段。同签名多次出现时按保存顺序与正文从旧至新分别核对。只有数量与顺序能确定配对时才发布。重复或歧义导致无法解释的已保存段，报告后请站主恢复或校对。
3. 仅 Markdown 的项目留在 Home。已有状态但未经核对的附加日期段同样留在 Home 并给出诊断。匹配段中的说明及符合公开规则的非区间补记可供项目原文阅读。缺失或损坏的成功正文触发候选失败。明示的移除在成功切换后生效。候选失败期间旧版仍可能含此前公开的项目，站主可从刷新结果识别这一状态。

现有网站对日期和提交数的不匹配只警告，当前 writer 的 `pending` 与正文前后字节摘要能区分完成、回退和冲突。建议将资格判断放在网站输入这一处。页面、统计、搜索和 JSON 共享投影，经构建复读防止采到正在更新的一半。[现行输入诊断](../../../../skills/home/home-website/assets/website/scripts/inputs.mjs) · [状态契约](../../../../skills/home/home-project-changelog/scripts/contract.mjs) · [短锁与恢复](../../../../skills/home/home-project-changelog/scripts/storage.mjs)

**已采用登记与匹配成功段共同决定资格。** 关闭日志时排除项目。匹配的成功基线可见。未匹配的日期段保存在原 Markdown，构建给出本机诊断。

## D3 正文的写入归属

**建议本轮继续由 `home-project-changelog` 写 Markdown，并让网站派生 JSON。** `apply` 复核冻结状态和当前 Markdown 摘要，`renderNext` 将有日期、统计、类别和标记的新段插在旧段前。存储从短锁内记录 pending、替换 Markdown 到追加成功状态，以前后字节摘要和回读区分重试结果。站点 `parseMarkdown` 已能取出完整日期对和正文，`publicProject` 派生有版本的公开结构。跨仓组窗口只消费这些段。状态记录已保存范围和恢复信息，缺少单条摘要正文。[写入 `apply`](../../../../skills/home/home-project-changelog/scripts/changelog.mjs) · [生成正文](../../../../skills/home/home-project-changelog/scripts/summary.mjs) · [事务实现](../../../../skills/home/home-project-changelog/scripts/storage.mjs) · [公开 JSON 生成](../../../../skills/home/home-website/assets/website/scripts/render.mjs)

| 方案 | 事实归属和人工维护 | ID、重试和迁移代价 |
| --- | --- | --- |
| **Markdown 正文 → JSON 投影** | writer / 人工在每仓 Markdown 修订正文，状态只由 writer 管理高水位与恢复，网站拥有可重建的公开模型。保留文字编辑、阅读与 Git diff | 现有日期对＋原文件同对序号标识段，段内序号标识条目。头部追加时保持已有链接。手工重排可能改键，若需永久 ID 可由 writer 添加一次性持久标识。沿用现有字节摘要、pending、重试与 `show`，这次没有正文迁移 |
| **版本化 JSON 正文 → Markdown 派生** | writer 持有结构化正文，界面或专门编辑器维护。Markdown 变为阅读/导出制品。高水位与恢复仍属 writer，网站继续先投影公开字段 | 可由 writer 一次分配持久 opaque ID，重排也能保留。需迁移旧段、补记、标记、统计和当前锚点映射，重做 `show`、人工更正、pending 前后摘要、恢复与旧状态采用。迁移先在隔离 Home 比对正文及公开输出，验证失败可恢复完整的上一版数据和读取器 |

**已采用 Markdown 正文与 JSON 投影。** `data/projects/<id>.json` 由网站生成。原段分组与统计可以用同一份 Markdown 和已保存状态完成。[既有存储分析](../../archive/changes/implemented/feature_2026-12-02-home-website/changelog-data.md)

## D4 汇总与显式新增

统一从合格原段汇总，窗口使用该窗原段，站点和项目使用各自全部公开区间。以区间提交数求和。功能类别涵盖新能力和重要的预期行为变化，一个区间中的功能条数只能作为显式新增数的上界。[日志类别定义](../../../../skills/home/home-project-changelog/references/writing.md)

在现有 Markdown 表支持可选 `新增` 列。由维护者依据可核实的条目填写区间数量，站点验证其为零到功能条数之间的整数。writer 原有区间写入和已保存状态可以继续用。全量迁移、根据文字猜测及新增第二份可编辑账本都不在这次选择内。混合旧历史的汇总返回未知，直到范围内全部区间可得独立新增数。[统计契约](spec.md#统计)
