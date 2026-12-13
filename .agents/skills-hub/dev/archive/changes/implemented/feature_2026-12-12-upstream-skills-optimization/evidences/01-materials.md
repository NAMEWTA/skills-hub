# 01 来源同步和版本保护结果

[原票](../tasks/01-materials.md) · [15 组提交及差异](../source/upstream-delta.md) · [原始请求](../source/request.md)

2026-12-12，Windows，Node.js 24.21.0，Git 2.47.1.windows.2。起点 `30533da9bbfd533cc59f3438695f36261f1a01fb`。本轮交付为工作区文件。材料检查通过，Windows 全量回归仍有基线失败。

## 来源和对照

1. 按[清单约定](../../../../../../../../materials/README.md)用 `git ls-remote --symref` 查询 13 个远端，包括 Speculo 的 HEAD（main）。以同一父清单分成 pstack、Matt 与 DeepSeek、Herdr 两项与 Nanobot、Archify、Google 与 Dashboard、其余六个未变单元，使用 `node scripts/sync-materials.mjs --project <名称> --prepare <临时目录>`。同组重复传入 `--project`。准备过程产生固定 SHA、旧映射和差异。未变组与正式树逐项核对，无需替换。
2. 在临时树对照变化补译。按相同项目选择执行 `node scripts/sync-materials.mjs --project <名称> --apply --from <临时目录>`，逐组写入。pstack 同期出现本地归属调整，重新准备后确认仅多出 `dev-restate` 的既有映射变化。未覆盖同期运行文件。
3. 另取 13 个裸 Git 对象库，用 [checkSourceTree](../../../../../../../../scripts/validate-materials.mjs) 检查所有 15 个单元。按 `git ls-tree -rz` 清点后逐对象 `git cat-file blob` 比对，路径、模式、对象及字节均相同。Windows 不证明 POSIX 可实际执行。没有新增可执行文件，12 个已有执行位均能在 Git 索引找到。
4. 后续查询发现 cursor/plugins 前移到 `04a5bf5f4`。与初次准备的 `69cc6836c` 相比，`harness/pstack` 的树对象同为 `83666c58684d1fb3524690dbd022969073e031e6`。已重新 prepare 和 apply。2026-12-12 08:05 台北时间复查全部 ref，15 行均一致。该时间之后的变化另算。
5. 2,368 份原件中，1,930 份有对照、438 份直接读中文原文。未变对照按同 blob 与已登记摘要复用。实际新增 70、修改 200、移动 1、删除 1。没有仅模式变更。未将新增文件冒记成运行采用，未前移任何既有 `runtime_reviewed_blob`。

| 来源 | 修改后的对照和复核范围 |
| --- | --- |
| pstack | 插件 0.15.51 两处版本，README、使用指南、帮助、配方、评测和完整 no-prose。保留原文阈值、例外、示例、工具和调用限制。 |
| Matt、DeepSeek | 21 份文档、2 份程序的变化。核对移除的教学模板、指向来源根外的固定链接、中文锚点和新增的公开内容检查。 |
| Archify | 209 份变化中翻译或更新 16 份文档、2 份说明元数据和 86 份程序的增量注释。用 Node 内置 Acorn 对 86 份程序静态分词，非注释词元一致。其余 102 份代码或配置及 3 份示例夹具保留原字节。沿用的其他程序注释、迁移注释和泰语界面资源保留原文。没有做泰语母语审校。 |
| Google、Dashboard | 28 份文档改动、2 份新增、1 份同内容移动。复核段落、标题、围栏、去注释后示例与路径。保留 Tooltip 旧运行路径，确认新位置和关联指南。 |

核对 9 个前移仓库的 12 份相关许可或声明与集中副本，字节一致。Google 新提交 README 的许可段与集中原文一致。更新[第三方声明](../../../../../../../../THIRD_PARTY_NOTICES.md)区分当前材料与实际运行版。`git diff --check` 报出上游 `visual-design/contrast-color.md` 第 55 行的行末空格。原件需与 Git blob 一致，保留上游字节。

## Dashboard 的回归

初次运行 `node --test tests/dashboard-upstream.test.mjs` 时，旧测试把三棵树锁定为 14 份，新增 `motion.md` 使第一项失败。修改[专项测试](../../../../../../../../tests/dashboard-upstream.test.mjs)分开核对最新材料 15 份与运行包 14 份。对同步前的每个参考先比对已审译文摘要，再以相对路径排序，将每个路径、旧核对 blob 和对应运行文件内容按 NUL 分隔计算 SHA-256。旧版本基线取自 `30533da`，覆盖入口和全部参考。

新测试同时验证当前译文的结构与示例、运行包路径和旧版整体摘要、未变参考逐文件对应、名称、署名、链接和独立安装。重跑 4 项通过。采纳新版时由 [16](../tasks/16-dashboard.md)恢复新版本的逐份对应，不能只替换旧摘要。

## 可复查的命令结果

在仓库根运行。下列运行包检查针对当前工作区，含同期的 dev-restate，未改动独立中文运行包。

| 检查 | 观测结果 |
| --- | --- |
| `npm run check` | 通过。68 个自有入口，合计 72 包、851 份 Markdown、1,787 个本地链接。持久化路径与材料检查通过。最终 pstack 提交更新后复跑通过。 |
| `node --test tests/materials.test.mjs tests/materials-sync.test.mjs tests/dashboard-upstream.test.mjs` | 89 项，84 通过，0 失败，5 项因本机无法建立符号链接跳过。 |
| `npm run check:package` | 通过。本地 0.1.54 制品含 72 包、1,613 个分发文件。安装、命令、资源、许可和复装通过。受 Windows EPERM 限制，72 个 Claude 兼容链接均跳过。 |
| `npm run check:upstream` | 当前已安装副本 3.3.4 通过真实浏览器交付、严格检查、代码分析、SARIF、固定提交比较、架构漂移和本地 PR 图包构建。未测试 3.3.5 运行效果。 |
| `npm run check:full` | 最后一次 596 项，548 通过、23 失败、25 跳过。失败名与同机同依赖基线逐项一致。3 个 CLI、18 个安装、2 个持久化回滚用例受链接条件影响。未执行完整检查在测试失败后才会进入的有限状态示例。 |
| 基线与重试 | 直接检查 `--revision` 生成的隔离目录缺项目依赖，不能作有效对照。改用 [withSnapshot 与 checkTree](../../../../../../../../scripts/check.mjs) 读取初始提交，复制同一份现有项目依赖后执行 full。595 项，547 通过、23 失败、25 跳过。最初两次工作区全量分别额外遇到 Home 任务重命名 EPERM 与知识排除项返回 partial。单独复跑 `node --test tests/home-tasks.test.mjs tests/home-knowledge.test.mjs` 为 24 通过、1 跳过，两项均在最终全量通过。 |

本机运行记录位于 `temp/dev/upstream-20261212/`，包括 `final-trees.log`、`check-final.log`、`targeted.log`、`package.log`、`installed.log`、`baseline.log` 和 `full-final.log`。全量和打包后仅 pstack 仓库提交号再次前移，选定根完全相同。最终版已重新比对 15 个 Git 树并复跑常规检查和 89 项专项测试。未执行材料中的来源程序、CI、hook 或来源依赖安装。没有实测新版外部指南 CLI、Apple 模拟器或各宿主的自动选择。

已清理全部同步准备树。自动审批策略拒绝删除临时 Git 对象库及其只读文件，返回 `blocked by policy`。约 204 MiB 的缓存仍在 `temp/dev/upstream-20261212/objects/`，不进入 Git 或分发包。在这台机器上可用 `node temp/dev/upstream-20261212/git-confirm.mjs check` 对相同提交再次离线核对。
