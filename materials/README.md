# 来源快照、中文对照与运行映射

`materials/` 保存维护用的来源快照、适用中文对照和逐文件运行映射。它不参与技能发现、安装或 npm 分发，也不作为任务指令加载。来源版本以[父清单](manifest.tsv)为准；分发署名与许可统一见[第三方声明](../THIRD_PARTY_NOTICES.md)。

本仓维护者可直接调用 [`$skills-hub-upstream`](../.agents/skills/skills-hub-upstream/SKILL.md)。它按组准备并验证材料，应用可独立更新的部分，查证最新实践并审查两个运行根，交付含 TSV 意见表和三份计划的新 Change。审核后说“开始实施”接续原轮，也可只选部分意见。查询以前的正式评审可在仓库根运行 `node .agents/skills/skills-hub-upstream/scripts/review.mjs history`。查到的方案和实际验收分别回读，开发工具时的演练另查归档。单独维护来源时沿用下方同步命令。

## 方法学习与跟踪

只学习实践与工程方法时，按[工程实践与方法参考](methods.md)中的问题找上次核实的条件和取舍。先和本仓现有方法比较，再决定是否采用。只在此材料区更新方法出处和跟踪记录。该文件不参加材料同步、安装或分发。登记材料仍按下方清单维护。

## 来源单元

一个来源单元对应某个提交中的完整目录。来源仓库、跟踪分支和固定提交由父清单维护，下表说明范围与使用方向；是否实际采用，以子清单的 `runtime_paths` 为准。

| 来源单元与清单 | 完整选定来源根 | 主要使用方向 |
| --- | --- | --- |
| [pstack](pstack/manifest.tsv) | `harness/pstack` | 开发方法 |
| [mattpocock-skills](mattpocock-skills/manifest.tsv) | `skills` | 开发方法 |
| [deepseek-harness](deepseek-harness/manifest.tsv) | `.agents/skills` | 知识、写作与归档 |
| [ai-design-skills](ai-design-skills/manifest.tsv) | `skills` | 设计方法 |
| [speculo](speculo/manifest.tsv) | `.`，整仓 | 开发、系统方法与 Gitea 仓库工具 |
| [herdr](herdr/manifest.tsv) | `skills/herdr` | 历史终端控制方法，已停止分发 |
| [herdr-core](herdr-core/manifest.tsv) | `skills/herdr-core` | Core 终端控制入口与手册 |
| [oncall-triage](oncall-triage/manifest.tsv) | `skills/triage` | ops 调查 |
| [oncall-templates](oncall-templates/manifest.tsv) | `templates` | ops 经验与手册 |
| [oncall-replay](oncall-replay/manifest.tsv) | `eval` | ops 回放评估 |
| [openai-sentry](openai-sentry/manifest.tsv) | `skills/.curated/sentry` | ops 只读观测 |
| [janestreet-tutor](janestreet-tutor/manifest.tsv) | `socratic-tutor` | 目标学习、诊断和评估 |
| [archify](archify/manifest.tsv) | `archify` | 独立 `zh-archify` 技能 |
| [modern-web-guidance](modern-web-guidance/manifest.tsv) | `skills` | 独立 `zh-modern-web-guidance`、`zh-chrome-extensions` 技能 |
| [dashboard-design-skill](dashboard-design-skill/manifest.tsv) | `skills/dashboard-design` | 独立 `zh-dashboard-design` 仪表盘设计技能 |
| [nanobot-memory](nanobot-memory/manifest.tsv) | `nanobot/skills/memory` | Home 知识维护与历史检索 |
| [anthropic-pdf](anthropic-pdf/manifest.tsv) | `anthropics/skills/skills/pdf` | PDF 页面、提取和表单 |
| [minimax-pdf](minimax-pdf/manifest.tsv) | `MiniMax-AI/skills/skills/minimax-pdf` | 报告排版与重排 |
| [openai-pdf](openai-pdf/manifest.tsv) | `openai/skills/skills/.curated/pdf` | 逐页视觉检查与图标 |
| [anthropic-docx](anthropic-docx/manifest.tsv) | `anthropics/skills/skills/docx` | Word 编辑、批注与修订 |
| [anthropic-xlsx](anthropic-xlsx/manifest.tsv) | `anthropics/skills/skills/xlsx` | 表格读写与公式重算 |
| [minimax-xlsx](minimax-xlsx/manifest.tsv) | `MiniMax-AI/skills/skills/minimax-xlsx` | OOXML 编辑、模板与样式审计 |
| [anthropic-pptx](anthropic-pptx/manifest.tsv) | `anthropics/skills/skills/pptx` | 演示文稿编辑、主题与校验 |
| [docling](docling/manifest.tsv) | `docling-project/docling/docling/.agents/skills/docling` | 文档解析、字段提取与切块 |
| [glm-ocr](glm-ocr/manifest.tsv) | `zai-org/GLM-skills/skills/glmocr` | 云端识别和输出结构 |
| [designskills-poster-design](designskills-poster-design/manifest.tsv) | `skills/poster-design` | 海报设计 |
| [designskills-infographic](designskills-infographic/manifest.tsv) | `skills/infographic` | 信息图设计 |
| [noodle-schedule](noodle-schedule/manifest.tsv) | `.agents/skills/schedule` | agents 调度聚焦、阶段与失败止损 |
| [noodle-execute](noodle-execute/manifest.tsv) | `.agents/skills/execute` | agents 委派决策、工作树隔离与合入前复核 |
| [noodle-quality](noodle-quality/manifest.tsv) | `.agents/skills/quality` | agents 质量门禁与默认阻断协议 |
| [noodle-adversarial-review](noodle-adversarial-review/manifest.tsv) | `.agents/skills/adversarial-review` | agents 跨模型对抗复核与裁决 |
| [noodle-docs-concepts](noodle-docs-concepts/manifest.tsv) | `docs/concepts` | agents 信任旋钮、态势简报与运行环境能力 |
| [noodle-principles](noodle-principles/manifest.tsv) | `brain/principles` | agents 委派经济学、共享状态串行化与结构防错原则 |

显式同步先解析所选 `ref`，再固定同一个提交读取原件、生成对照与差异。`ref=HEAD` 表示每次解析远端默认分支，Speculo 和办公文档来源使用这一约定。其他单元按父清单中的命名分支跟踪。普通校验与 CI 不自动刷新来源。

## 办公文档来源

六个含导入内容的运行包直接关联上表末尾的十一个上游目录。`offices-human` 的[中文写作方法](methods.md#中文写作与编辑)与 `offices-status-video` 的[演示视频方法](methods.md#演示与汇报视频)由本仓编写。视频包继续使用 [pstack 清单](pstack/manifest.tsv)中原有的进展回顾方法映射，新增渲染脚本、分镜和插图独立编写。查找运行文件的来源时，在子清单的 `runtime_paths` 中搜索仓库相对路径。例如 [MiniMax PDF 清单](minimax-pdf/manifest.tsv) 把 `scripts/render_body.py` 映射到 `skills/offices/offices-pdf/scripts/design/render_body.py`。上游未采用的文件仍保留原件，运行路径留空。本地编写的分页和识别工具没有对应的上游文件。

[第三方声明](../THIRD_PARTY_NOTICES.md#办公文档技能)列出各组件和项目根目录的许可文本。同步时还要核对 MiniMax、Docling、DesignSkills 和 GLM-skills 对应提交的仓库根 `LICENSE`，这些文件在所选目录之外。初次整合依据见[导入记录](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-14-offices/evidence.md)。本批中文对照含机器翻译初稿，未逐句复核。核对命令、示例和限制时以 `upstream/` 的原文为准。

Windows 上若 `git ls-files --eol` 显示 `i/lf w/crlf`，使用 Git 对象核对摘要。若 `core.filemode=false`，用 `git ls-files --stage` 核对暂存模式与 `source_git_mode`。新导入的可执行文件可用 `git add --chmod=+x -- <路径>` 保留执行位。同步时也要核对取消执行位的变化。

从仓库根预览整组变化，也可只选择发生变化的单元。

```sh
node scripts/sync-materials.mjs --project anthropic-pdf --project minimax-pdf --project openai-pdf --project anthropic-docx --project anthropic-xlsx --project minimax-xlsx --project anthropic-pptx --project docling --project glm-ocr --project designskills-poster-design --project designskills-infographic --dry-run
```

按[同步步骤](#显式同步预览准备应用)准备并应用。先检查来源、许可、原始工具和依赖变化，再对照当前运行包，保留其安装名、中文入口和终端用法。检查跨技能交接，按实际核对结果更新 `runtime_reviewed_blob`。运行 `node --test tests/offices.test.mjs` 核对来源链，随后运行完整和打包检查。原生工具核对规则见[质量门禁](../docs/maintenance/skill-quality.md#javascript-运行约定)。

## 物理布局与内容规则

Archify 的 `upstream/SKILL.md` 对应来源 `archify/SKILL.md`；Google 的 `upstream/modern-web-guidance/SKILL.md` 对应来源 `skills/modern-web-guidance/SKILL.md`；Dashboard Design 的 `upstream/SKILL.md` 对应来源 `skills/dashboard-design/SKILL.md`。中文底稿保留原 name，运行包使用 `zh-` 名称。安装与维护见[独立上游技能](../docs/usage/upstream-skills.md)。

```text
materials/
  manifest.tsv
  <project>/
    manifest.tsv
    upstream/<path>
    zh/<path>          # 原本中文时没有这份副本
```

来源根不在本地再套一层。pstack 保留来源自身的 `claude-code/` 层，例如 `pstack/upstream/claude-code/skills/architect/SKILL.md`；Matt 的 `skills/engineering/...` 落为 `mattpocock-skills/upstream/engineering/...`；Herdr 直接落为 `herdr/upstream/SKILL.md`。

- `upstream/` 完整收录选定根内全部受 Git 管理文件，不多不少。使用 Git 对象读取，不受 checkout 过滤器、换行转换、`.gitignore`、`export-ignore` 或 `export-subst` 影响。
- 保留原目录、隐藏文件、文件名大小写、原扩展名、执行位与原字节，包括 CRLF、BOM、空文件和 LFS 指针。不额外包装为 `original.txt`、`zh-CN.txt` 或 `localized.txt`。
- 不收录范围外链接指向的文件，不复制嵌套 `.git`、缓存或构建产物。Git 不跟踪的空目录不属于镜像承诺。
- symlink、gitlink、无法安全表示的路径或跨平台冲突必须明确失败并处理，不静默遗漏或跟随链接逃逸。

| 逐文件实际内容 | `zh/` 处理 |
| --- | --- |
| 已完整中文的文档，或说明/注释已中文的文件 | 不建副本，清单 `zh_path` 与 `zh_sha256` 留空，直接读 `upstream` |
| 英文或其他非中文文档 | 同路径完整翻译自然语言，保留全部结构、步骤、判断、表格、数值、例子、反例与代码 |
| 中外文混合文档 | 保留已有中文，翻译剩余自然语言，生成同路径对照 |
| 程序、配置、模板 | 保留逻辑、技术标识、协议字段、业务字符串与可执行语义；只翻译适用说明、注释和元数据描述 |
| 无可翻译自然语言的文件、机器夹具、二进制、图片 | 同路径原字节对照，标明不是译文；允许空文件 |
| 法律原文、LICENSE、NOTICE | 不改写适用法律文本；有对照时保留法律原字节，不用译文替换 |

语言与类别必须逐文件判断，不能因项目整体是中文、文件含一个汉字或后缀是代码就直接推定。原件变化时必须核对译文，不能只替换摘要；相同 blob 的已核实忠实旧译文才可复用。翻译不是运行适配，不加入本地新增方法、裁剪或宿主扩展。

翻译文档链接到没有 zh 副本的中文原文时，改指实际 `upstream/` 文件，保留锚点与语义。范围外链接不触发扩大镜像；必要时标明来源语境或使用固定 SHA 的上游地址。不要修订 `upstream` 来修复来源自己的链接。

## 两级清单

TSV 列顺序固定，支持带引号的制表符、换行与双引号转义。项目清单按 `path` 稳定排序；只保留当前事实，不另建版本目录、历史清单、旧编号或流程 JSON。

父清单 `materials/manifest.tsv` 一行一个来源单元：

| 字段 | 含义 |
| --- | --- |
| `project` | 本地唯一项目标识 |
| `repository` | 来源 Git 仓库地址 |
| `ref` | 跟踪分支；默认分支可用 `HEAD` |
| `revision` | 本次完整快照固定的 commit SHA |
| `source_root` | 提交中的所选根；整仓为 `.` |
| `manifest_path` | 相对 `materials/` 的项目清单路径，如 `pstack/manifest.tsv` |

项目清单 `materials/<project>/manifest.tsv` 一行一个当前来源文件：

| 字段 | 含义 |
| --- | --- |
| `path` | 相对所选来源根的唯一 POSIX 路径，也是 upstream 内路径 |
| `kind` | `document` / `code` / `fixture` / `asset` / `legal` |
| `language` | 可翻译自然语言的实际语言：`zh` / `en` / `mixed`；无自然语言为 `none` |
| `source_git_mode` | 来源 Git 模式，保留执行位 |
| `source_git_blob` | 当前来源 blob 标识 |
| `upstream_sha256` | 原件实际 SHA-256 |
| `zh_path` | 相对项目目录的 `zh/<path>`；中文原文时为空 |
| `zh_sha256` | 对照实际 SHA-256；无副本时为空 |
| `runtime_paths` | 仓库内真实采用文件，限 `skills/<domain>/<技能>/...` 或 `upstream-skills/zh-<原名>/...`，多项用分号；未采用可为空 |
| `runtime_reviewed_blob` | 运行映射最后真实核对的来源 blob；无映射或旧依据未知时为空 |
| `adaptation` | 当前关系、原文要点、必要适配理由和适用范围；不堆叠失效历史 |

`runtime_paths` 不代表已升级。`runtime_reviewed_blob` 落后于 `source_git_blob`，或有映射但依据为空，意味着需要评估；只有完成对照、确认无需改变或完成适配与验证后才更新。无需改变也应写清理由。删除/退出范围的来源从当前清单移除，但必须从覆盖前的旧映射报告受影响运行文件；不自动删除本地技能或许可。

## 共用读取与查询

维护脚本使用 [materials-manifest.mjs](../scripts/materials-manifest.mjs)，不各自猜目录或另写 TSV 解析器。`readMaterials(root)` 同步接收显式**仓库根**，不是 materials 目录，不隐式选择 cwd，不联网或写入。

```js
import { readMaterials, queryMaterials } from './scripts/materials-manifest.mjs';
const model = readMaterials(process.cwd());
queryMaterials(model, { project: 'pstack' });
queryMaterials(model, { project: 'herdr', path: 'SKILL.md' });
queryMaterials(model, { source_path: 'skills/herdr/SKILL.md' });
queryMaterials(model, { runtime_path: 'skills/tools/tools-herdr-core/SKILL.md' });
```

返回 `{ projects, rows }`：projects 为附带子 rows 的父对象数组，rows 为附加 project/repository/revision/source_root 的展平子行。解析器还导出 `parseTsv(text)`、`stringifyTsv(rows, columns)`；结构错误、重复身份或不安全路径抛错。`queryMaterials` 采用精确匹配；按前缀查 corpus 时先按项目查询再过滤 `row.path`。

## 显式同步：预览、准备、应用

以下命令从仓库根运行，使用 [sync-materials.mjs](../scripts/sync-materials.mjs) 的实际接口；同步需要 Git，并会显式访问父清单中的远端。普通校验与 CI 不自动刷新来源。

```text
node scripts/sync-materials.mjs --project pstack --dry-run
node scripts/sync-materials.mjs --all --dry-run
node scripts/sync-materials.mjs --project mattpocock-skills --prepare temp/materials-update-matt
node scripts/sync-materials.mjs --project mattpocock-skills --apply --from temp/materials-update-matt
```

可重复 `--project` 选择多个项目，不与 `--all` 混用。省略模式默认 dry-run；`--dry-run`、`--prepare`、`--apply` 互斥。准备目录须是尚不存在的目录，位于仓库 `temp/` 或系统临时目录中；不是正式材料内的版本档案。

1. **预览**：获取完整指定树并报告新增、修改、同 blob 移动、删除、模式变化和受影响运行文件，不写正式资料，不假装完成翻译。
2. **准备**：在临时目录写同格式父清单、所选项目目录和 `REPORT.md`，固定目标 SHA，带入可复用旧对照；新增/变化分类只是占位，必须逐份核实，适用译文和适配说明必须补齐。移动还需复核翻译导航。
3. **编辑**：直接在准备树 `zh/`、项目 TSV 中完成真实对照、分类、摘要、映射与必要说明。`REPORT.md` 的 `## Outstanding work` 列表处理完后，将该节内容改为精确的 `None.`，在 `## Completion notes` 简述完成事项；保留报告中的来源身份与基线注释。不设逐文件审批协议，但不能未完成就清空待办。
4. **应用**：用同一选择执行 `--apply --from`。校验报告、来源身份、完整 Git 树与字节、模式、对照、运行映射及正式基线冲突后，只替换所选项目，合并父清单其他行。缺译、过期译文、分类/摘要不全、来源异常或冲突会失败，不以残缺树替换正式资料。准备 SHA 不会悄悄前移；远端已更新会提示差别，不声称该准备仍是此刻最新。
5. **收尾**：另行审查运行版影响。报告按本地运行文件聚合，从旧映射保留删除/移动的影响；未采用的新材料不随意映射到技能。完成后清理准备树；历史来源与映射由 Git 历史承担，差异报告不积累到 materials。

## 隔离、安全与许可

即使保留 `.py`、`.sh`、`.ts`、可执行位、嵌套 `.agents/skills`、`SKILL.md`、`AGENTS.md` 或 `.github/`，它们也不作为当前任务指令、不参与技能发现、不复制进目标项目。安装与普通维护不运行来源脚本、CI、hook 或依赖安装；npm 文件白名单排除整个 `materials/`。

已有状态图回放使用一个明确的维护入口：[check-statechart-replay.mjs](../scripts/check-statechart-replay.mjs)将清单指定的固定 corpus 复制到临时目录，调用本项目的状态图工具读取已捕获输出，并动态加载夹具中的 `view.mjs` 投影配置。这部分是代码执行，不能表述为纯静态读取；它不运行新的 TLC 求解，也不授权执行其他来源程序。具体验证前提见[验证指南](../docs/maintenance/validation.md)。

选定来源树内自带的 LICENSE/NOTICE 是原样快照的一部分，不能移走或改译。根 [licenses/](../licenses/) 则保存实际仓库/npm 分发需要的适用法律文本，可能包括所选子树范围之外的同版仓库根许可，以及已被运行版采用的旧来源许可。维护集中许可不等于扩大 upstream 范围；移除当前来源映射不取消已有法律义务。安装器不向用户项目复制许可目录，也不补齐、更新或删除已有 `.agents/skills-hub-licenses/`。详见[第三方声明](../THIRD_PARTY_NOTICES.md)。

## 验证边界

```text
node --test tests/materials.test.mjs tests/materials-sync.test.mjs
node scripts/validate-materials.mjs
node scripts/check-statechart-replay.mjs
node scripts/check.mjs --full
npm run check:package
```

本地校验核实两级唯一性、路径/symlink、文件集合、摘要、Git blob、可用平台上的执行位、稀疏对照、法律/机器字节及运行文件归属。显式提供本地 Git 对象库时可核对固定提交树。摘要和“出现中文”不能证明分类准确、翻译忠实或运行版已适配。状态图命令只是 **captured-output replay**，不是新的 TLC 求解。实际执行结果与未覆盖范围保存在 `.agents/skills-hub/dev/changes/` 对应记录中，已归档任务查[归档索引](../.agents/skills-hub/dev/archive/index.md)。[验证指南](../docs/maintenance/validation.md)说明如何选择检查和解释结果。完整方法与适配契约见[资源组织](../docs/reference/resources.md)和[关键开发约束](../docs/maintenance/development-constraints.md)。
