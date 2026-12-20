# Matt 技能来源核对

2026-12-20 以 `mattpocock/skills` 的 `skills/` 为根，对比 `26fa27ad68141638ee4bc87a99b37dbca79a13da` 与 `6634aff3416b6cd9cc6ac825ab68349096ff35eb`。准备树的 13 个改动、2 个新增、4 个删除均已核对。建议优先处理四件事。

1. 让 Home 沿用有直接依据的三个方法，修正两条即将失效的来源链接。
2. 补上研究与用户决定之间的依赖，防止未明确项尚存时提前结束地图。
3. 让最终审查覆盖会话内本任务的所有提交，取消两个可能截断证据的字数上限。
4. 保持跟踪器差异和已有宿主授权边界。其余变更在材料层处理即可。

## Home 的旧映射与候选

旧 `in-progress/chief-of-staff/SKILL.md` 的复核 blob 为 `d823bf86956c570f74545e93b77b25338b437671`。新 `in-progress/ea/SKILL.md` 的来源 blob 为 `b71e11233f802f452732cc88b2c96202ffaabaaf`。逐行对比只改了 name、description 和第一段。EA 首段明确用户掌握决定权。两种入口仍限制隐式调用。原名的 SKILL 和 YAML 均删除，新名两份文件均新增，`in-progress/README.md` 相应改链。

| 旧映射及建议保留的相同路径 | 核对与处置 |
| --- | --- |
| `skills/home/home-workflow/references/coordination.md` | 保留直接负责人、已有资料优先、目标与上下文指针、优先处理阻力。补一句明确需用户决定的事项由用户决定。日程、工具改动和跨项目操作沿用已有授权。 |
| `skills/home/home-knowledge/references/knowledge-method.md` | 保留主题互链、引用权威来源、更新受影响页与索引。现行知识仍核实当前状态。 |
| `skills/home/home-history/references/history-method.md` | 保留有日期和仓库版本的事实、被取代决定及更正依据。区分当时事实和现行结论。 |

`docs/home/sources.md` 第 18 行的原件与中文底稿链接都应改为 `in-progress/ea/SKILL.md`，显示名改为 Matt ea。实际复核后将三条路径登记至新 SKILL，YAML 沿用无映射。准备树已记录丢失映射，尚未认定新采用。EA 所列 `../retro`、`../to-spec`、`../to-tickets`、`../implement-spec` 是并列安装后的技能路径。快照对应内容在 `engineering/` 下，不把原相对路径带入 Home。

例如，用户让协调者研究两个项目的公共接口，负责人可整理证据和取舍，让用户决定是否改变接口。不得因 EA 提及五次取一的回顾或后台派遣，就自行添加定时任务、把每个请求转交子代理或替用户接受工具变更。

## 六项保留原复核版本的差异

| 材料 | 运行位置与建议 |
| --- | --- |
| `engineering/wayfinder/SKILL.md` | `skills/dev/dev-plan/references/uncertainty-map.md` 第 86、132、134 行。地图内每项研究都应标出等待研究的追问，先核实事实，再讨论用户决定。无可领取任务时先检查阻塞和他人认领。仍有“尚未明确”内容时，请用户帮助把它拆成问题。只有剩余问题都已解决且未明确项清空，才可判定完成。把要点与链接写在“目前决定”标题下。 |
| `engineering/setup-matt-pocock-skills/issue-tracker-local.md` | `skills/dev/dev-plan/references/local-work-records.md` 第 43 行。现有流程已在问题下保存答案、更新进展并回链地图。建议明确写作 `## 目前决定`，与本地地图模板一致。英文模板保留 `## Decisions so far`。 |
| `engineering/setup-matt-pocock-skills/issue-tracker-github.md` | `skills/dev/dev-issue/references/github-operations.md` 采用的是开放、未认领、无阻塞的筛选方法。新增的记录标题要求属于决定地图，沿用规划方法，不扩展只读盘点的写入权限。 |
| `engineering/implement/SKILL.md` | `skills/dev/dev-build/references/implement-request.md` 第 19 至 24 行。交接给出本会话本任务的起点、所有相关提交和最终版本，含后续修正。区分未提交工作和并发无关提交，继续按授权提交。 |
| `engineering/code-review/SKILL.md` | `skills/dev/dev-review/references/two-axis-review.md` 第 74、80 行。删去两处“少于 400 词”，保留简洁、逐条列证、区分判断与违规的要求。 |
| `engineering/improve-codebase-architecture/SKILL.md` | `skills/dev/dev-architecture/references/module-design.md` 已有术语归属。上游仅去掉调用名前的斜杠，本地无需引入宿主专用调用方式。 |

地图复验可用“先查外部服务支持的区域，再请用户选部署地”。查到三个可选区域时，研究完成，选址仍待讨论。无人可领且“尚未明确”还有迁移时窗时，应继续拆题。遇到其他会话正在处理的事项则沿用其负责人。审查复验可用 A 提交功能、B 只改测试、C 属另一任务的情形。审查 A 与 B 的组合差异，并排除 C，避免只看 B 遗漏功能问题。

## 其余八处

- 架构 `HTML-REPORT.md` 中三处术语引用均改为技能名。初始化入口仅在旧 `CONTEXT.md` 等确为领域术语表时建议改名。若它是 `CLAUDE.md` 引用的代理上下文，应保留。
- GitLab 模板区分 `glab mr note create` 与 `glab issue note`，同步决定标题。此处按来源翻译，未执行远端写命令。
- `engineering/wizard/template.sh` 区分未保存的返回码 1 与已存但无法解码的返回码 2。普通输入和隐藏输入在后一种情况遇空回车都会重新询问。保留输入、提示、EOF、权限及其他代码，中文只改说明性注释。
- `misc/README.md` 移除 `setup-pre-commit`，对应 SKILL 与 YAML 同删，两者旧版均无映射。现有工作区无需据此卸载或重设 Git hooks。
- `productivity/teach/SKILL.md` 新增只引用本次会话实际打开过的网址。上述八处均无直接运行映射。

## 核对范围

用仓库 `scripts/materials-manifest.mjs` 解析并重写子清单。119 份原件的 Git blob 与 SHA-256、119 份中文对照的 SHA-256 均匹配。104 条未变记录逐字段相同，47 条现存运行路径均可定位，已继承的映射与复核 blob 均未修改。按原文核对变更段落、两版 EA 正文、Shell 除注释外逐行相等、文本链接与页内锚点。模板中的占位符和安装后技能路径分别处理。

[固定提交的 MIT 原文](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/LICENSE) 与 `licenses/mattpocock-skills-MIT.txt` 逐字节相同，共 1068 字节，SHA-256 为 `0e7ac423bf2c6e223b7c5b156f8cf72da49d748e56a1641402c31f22ad07dbb5`。[限界上下文](https://martinfowler.com/bliki/BoundedContext.html) 与 [glab](https://gitlab.com/gitlab-org/cli) 两个文档链接、HTML 示例中的 Tailwind 与 Mermaid 地址均通过 HTTP HEAD 检查。未加载示例脚本，未访问向导示例中的支付账户控制台。以上仅核对材料和运行方法，未执行来源内容，未应用正式材料或修改运行包。
