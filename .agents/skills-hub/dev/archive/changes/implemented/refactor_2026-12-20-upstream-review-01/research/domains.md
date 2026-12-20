# 非 dev 运行包审查

2026-12-20 对照开轮副本、准备报告及运行入口。用安装器 list 和 catalog 核对 40 个安装名，按 withInstallDependencies 核对单选范围。仅 home-website 额外带 home-project-changelog 和 home-route。读取各入口并反查直接调用、方法、脚本与模板路径。入口 Markdown 中 273 处非空本地形式引用，剔除独立包示例中的两个绝对占位、一个省略号和一个 url 后，269 处路径均存在。没有逐个运行脚本或验证全部锚点。

按 runtime_paths 展开 1202 条关系，覆盖 22 包，7 包有多个来源单元。开轮映射均有与原件一致的复核标记。其余 18 包按本地任务检查，不能从映射缺失推断无用。

| 安装名 | 核对结论 |
| --- | --- |
| home-doctor | 保留缺入口也能查的只读诊断。登记修复交 home-setup，项目整体升级才交 tools-doctor。 无直接映射。 |
| home-history | 保留按事件键去重、时间不明留空及来源排除。chief-of-staff 旧映射待按事件职责重核，防止历史覆盖现行结论。 开轮来源 mattpocock-skills、nanobot-memory。 |
| home-integrate | 保留组合验收。参与仓分开通过后仍查真实消费版本、环境与接口，关系查询交 home-map。 无直接映射。 |
| home-knowledge | 保留主题、候选和排除清单的不同写入边界。核对 ea 的结论更新，沿用已有原件和入链。 开轮来源 mattpocock-skills、nanobot-memory。 |
| home-map | 保留生产者、消费者、方向与证据。共用标签不能建立运行依赖，不代替联合验收。 无直接映射。 |
| home-project-changelog | 保留逐仓 JSON 和成功游标。只查看不访问网络，重开历史区间与补采贡献分开。 无直接映射。 |
| home-route | 保留稳定 ID、别名消歧与真实 checkout 核验。身份冲突只停该目标，不读分仓正文。 无直接映射。 |
| home-setup | 保留单独点名先盘点、明确初始化后续办的区别。改名后只刷新已启用站点，勿重建所有配置。 无直接映射。 |
| home-tasks | 保留 list 只读、reserve 占用和回执核对。投递状态未知时不得释放或重复派发。 无直接映射。 |
| home-website | 保留 audit、refresh、activate 的不同写入范围。排行只查公开数据，无需重建。单装联带日志与路由。 无直接映射。 |
| home-workflow | 核对 ea 的任务交接和提炼方法。保留原主题、原会话、项目当地执行、直接验收，不强制新会话。 开轮来源 mattpocock-skills。 |
| offices-docx | 建议将描述中泛指报告、合同的触发限定为 Word 产物。保留批注锚点、接受修订复核及物理分页转 PDF。 开轮来源 anthropic-docx。 |
| offices-human | 保留只审稿和直接交定稿的范围差异。只润色中文报告无需启动文档工具，指定格式后才交接。 无直接映射。 |
| offices-ocr | Docling 新版提取接口需复核三个参考。保留本地优先、逐页覆盖、未授权不上传，区分识字与字段提取。 开轮来源 docling、glm-ocr。 |
| offices-pdf | 收窄泛触发，保留三源共享的一套入口、表单限制及视觉复核。旋转走高级操作，识字交 OCR。 开轮来源 anthropic-pdf、minimax-pdf、openai-pdf。 |
| offices-poster | 保留静态海报与系列知识。预览不写正式版本，交互分析屏按仪表盘任务另选。 开轮来源 designskills-poster-design、designskills-infographic。 |
| offices-pptx | 按实际演示文稿目标选择。保留复制幻灯片的关联部件审计、独立输出和渲染，纯文稿润色不触发。 开轮来源 anthropic-pptx。 |
| offices-xlsx | 保留公式、缓存、实际重算三种证据和 xlsm 限制。只查公式不触发 PDF 或另存原表。 开轮来源 anthropic-xlsx、minimax-xlsx。 |
| ops-deploy | 保留制品、配置、迁移和真实入口验收。单装只能准备方案，实际执行依赖 ops-execute。 开轮来源 speculo。 |
| ops-diagnose | 保留时间线、证伪假设和六项交接。重启恢复不能确认根因，换版本交 ops-deploy。 开轮来源 oncall-triage。 |
| ops-execute | 保留同一 run、分目标结果和断线回查。建议写清明确禁止落盘且仅查历史时的例外，现场操作仍需记录。 无直接映射。 |
| ops-history | 补仅查既有记录且禁止写入的分支。保留查询截点、历史身份和已获准查询的轻量记录。 无直接映射。 |
| ops-inspect | 保留主别名先核身份、只读查版本和逐台未知。部署超时后只查现状不得重发发布。 开轮来源 openai-sentry。 |
| ops-inventory | 保留稳定资源 ID 与多项目共用服务的双向关系。清单归属不推定健康或操作权限。 无直接映射。 |
| ops-maintain | 保留维护窗口与受影响消费者核验。系统升级夹带数据库换版时分流到部署。 无直接映射。 |
| ops-recover | 保留同制品、有效配置和恢复点判断。相同 tag 的不同 digest 不按普通重启处理。 无直接映射。 |
| ops-runbook | 保留历史证据筛选和独立留出复验。一次缓解不生成生产操作规则，项目专属技能不吸收部署职责。 开轮来源 oncall-templates、oncall-replay。 |
| ops-workflow | 保留跨机协调与共享服务单执行者。纯历史查询不触发全网巡检，执行中断沿原 run。 无直接映射。 |
| personal-daily-insight | 限定追问和再来一篇的上下文。保留 today、回看只读及明确追加时的 --extra，防止普通改稿触发持久化。 无直接映射。 |
| system-clash-proxy-config | 保留主机身份、订阅来源与当前活动配置核对。只查地区不改路由，管理通道受保护。 开轮来源 speculo。 |
| system-cleanup | 保留逐项授权与同卷空间复测。审计不删文件，保护工作树、备份和未知链接。 开轮来源 speculo。 |
| system-inspect | 保留只读基线、目标主机和采样窗口。开发机空间紧张先取证，不自动清理或修改代理。 开轮来源 speculo。 |
| tools-doctor | 保留点名升级与只检查分支。只解释 CLI 版本不运行升级，不代替 Home 结构诊断。 无直接映射。 |
| tools-gitea | 保留平台身份、多实例和查询写入边界。只建 PR 不合并，非 GitHub 远端不推定为 Gitea。 开轮来源 speculo。 |
| tools-herdr-core | 选定树内容不变。保留明确选用、完整终端地址和 task/report 验收，泛称后台不启动 Core。 开轮来源 herdr-core。 |
| tools-playbook | 保留创建、只读预览和执行的分界。先查 --section，继续原工作时比对 --compare。设计月报不产出当月报告。 无直接映射。 |
| zh-archify | 3.4.0 新版涉及工具、示例与声明，整包核对后联动。自动检查和视觉审阅分开，图表角色不承担仪表盘。 开轮来源 archify。 |
| zh-chrome-extensions | 同仓另一个包有变化，本包资源未变。保留 Manifest V3、商店审核和 Prompt API 交接，勿与普通网页合包。 开轮来源 modern-web-guidance。 |
| zh-dashboard-design | 保留构建与评审两条路径，先核已知总数再看截图。无数据不显示为零，静态宣传图另选。 开轮来源 dashboard-design-skill。 |
| zh-modern-web-guidance | 新版新增评分和非矩形轮廓，并改 14 份指南。按同版对照与运行包联动，保留原 CLI 和空搜索回退。 开轮来源 modern-web-guidance。 |

## PDF 和相近请求

三个来源的 SKILL.md 都映射到 `skills/offices/offices-pdf/SKILL.md`。开轮 `anthropic-pdf`、`minimax-pdf`、`openai-pdf` 分别有 18、21、5 条展开关系，候选选定树均无变化。前者的 FORMS.md 与 REFERENCE.md 分别支持字段和高级操作，MiniMax 贡献设计重排及坐标填写，OpenAI 要求按渲染图检查。现有 `scripts/page_ops.py` 为本地工具，页码从 1 开始。整篇分卷与选页分别处理，拒绝覆盖及带表单或签名字段的页面变换。按厂商拆包会让同一份表单多次决定输入检查和输出验收。

本地描述第二句把“提到 PDF”“拆分”“合并”“制作报告”都当成触发词。保留首句中旋转、裁边、水印、表单与视觉检查等任务，将后两句换成“按需准备扫描页，识别文字交 offices-ocr。仅提及 PDF 或只要求文字稿时不触发。” Word 同理，把“用户要求制作报告、函件、合同、模板”改成“用户要求制作 Word 报告、函件、合同或模板”。同一问题也可用首句明确目标格式后删去重复长列举。

验收用“只把 PDF 第二页转正”，应进入 `references/advanced.md`，只变更指定页，另存并渲染复核。遇签名或表单先查保真要求。用“只核对同名工作簿的公式，别动 PDF”应进入表格的 `references/formulas-recalc.md`。用“润色报告，直接给文字”应返回正文。若精简后漏掉低频页面操作，恢复相应动作词。

## 记录边界

- `skills/ops/ops-history/SKILL.md` 及 `references/history-query.md` 在开头和结尾要求记录查询。`ops-execute/references/record-contract.md` 与 `docs/operations/overview.md` 也要求轻量记录。建议同改一条窄分支。“用户明确不留任何文件时，只查已有资料，在回复中给出时间截点、来源与缺口。不建 run、不重建索引、不发起现场操作。” 验收“只读昨天原始步骤，禁止落盘”前后目录一致。已有任务中“查完记入本次 run”仍写原 run，排除截点后的查询自身。不能借此跳过真实运维的审计要求。
- `skills/personal/personal-daily-insight/SKILL.md` 的“再来一篇”“追问文章内容”建议改成“围绕已定位的每日认知文章追问、反馈、回看或另写一篇”。首次请求“今天的认知拓展”仍可无历史开始。对“这篇认知文章的例子没看懂”沿 `references/persistence.md` 用 qa 保存到对应文章。对“请解释我贴的新闻，只在这里答”不得生成追问文件。多篇指代不清时先定位再写。

## 发生变化的材料

- Matt 的 `in-progress/chief-of-staff/SKILL.md` 删除，影响 home-workflow 的 coordination、home-knowledge 的 knowledge-method 与 home-history 的 history-method。保留既有三条职责和原采用证据。须比较 ea 新文再决定哪些新路径能建立映射，不按名称自动继承。nanobot-memory、herdr-core 虽提交前移，选定内容相同。
- Docling 的 `references/extraction.md`、`service-client.md`、`slim-packaging.md` 均变。当前 OCR 的 `references/structured-fields.md` 仍讲 template。候选使用 `ExtractionSpec` 和 `spec=`，本地模型另需 `models-vlm-inline`，服务端须匹配 Jobkit/Serve。连同 `remote-services.md` 与 `runtime.md` 核对。只提发票编号须查字段、单位和证据，整份转换走 DocumentConverter。服务不匹配或未授权时不得自动上传。
- Web 候选 `f86bda736b` 新增 `guides/forms/rating.md` 和 `guides/visual-design/element-shape.md`，旧 216 份下有 14 改。只展示评分用 meter，收集评分用 range。元素外轮廓和内容遮罩分别判断。不要动同仓 Chrome 的 24 份资源。联动核对 `tests/web-upstream.test.mjs` 对文件集、复核依据及运行文本的要求。
- Archify 从 3.3.5 到 3.4.0，候选 `fdca69ddb1` 有 230 改、119 增、1 删。核对 `examples/locales/ja.json` 删除后是否存在旧引用、`THIRD_PARTY_NOTICES.md` 及新增 investigation 工具。新入口要求在图上显示判断、失败分支和结果。对照安装完整性和 `scripts/check-upstream-runtime.mjs` 的真实浏览器验收，未完成前保留可复验的旧版。

以上用例为复验建议，未运行办公处理器、宿主自然触发、外部服务、上游程序或安装写入。准备树差异只表示候选内容。正式应用结论与最终版本以本轮[范围表](../scope.md)为准。
