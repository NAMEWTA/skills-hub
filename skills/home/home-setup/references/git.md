# Home Git 基线与换机恢复

## 建立或检查本地 Git

在用户选定的 Home 根执行。先用只读检查确认真实 Git 根、`.gitignore` 基线、嵌套边界和预期范围。安装、升级技能、普通登记和查询沿用各自的入口。

```sh
node <本技能目录>/scripts/git.mjs inspect --home "<Home 根>"
node <本技能目录>/scripts/git.mjs init --home "<Home 根>" --expect-ignore "<ignoreRevision>"
node <本技能目录>/scripts/git.mjs apply-scope --home "<Home 根>" --expect-ignore "<ignoreRevision>"
```

完整初始化或明确补 Git 时，根据 `inspect` 选择操作。尚无 Git 时用 `init` 写入白名单并建立 `main`。已有精确 Git 根时检查 `ignoreState`，值为 `absent` 或 `unmanaged` 时用 `apply-scope` 补规则。`init` 对已有 Git 根仍只读。位于祖先仓库内时先确认真正的 Home 根。

完整初始化还包含[根导航接入](registry.md#根导航与交付)，先保留或合并 Home 短指针，再核对其跟踪状态。仅补 Git、克隆后恢复项目或查询跟踪范围沿用已有入口；这些 Git 工具本身不修改根 `AGENTS.md`。

`apply-scope` 使用刚读到的 `ignoreRevision`，仅写 Home 根 `.gitignore`。原有规则保留在白名单段之后，后置规则仍按 Git 的匹配结果生效。已有完整标记段时只复查。用返回的修订判断规则是否落盘，用 `exposed`、`exposedRules` 和 `trackedOutside` 报告仍被放行或已纳入索引的目录和文件。遇到权限、基线变化或部分失败时重跑 `inspect`，从实际状态接续。暂存、提交、远端配置和同步按用户指令操作。

| 默认范围 | 文件 |
| --- | --- |
| 适合进入基线 | 根 `AGENTS.md`、`.gitignore`、`.agents/` 内各领域的正式资料与 `.agents/skills/` 的完整技能包，包括必需的模板、脚本与运行资产 |
| 留在本机或各自仓库 | 项目 checkout、worktree、运行原件、安装缓存、`.claude/skills/` 兼容链接、本机路径覆盖、凭据与确需的宿主薄入口派生适配 |

默认只用根 `AGENTS.md` 作为可跟踪的 Home 短入口。已授权接入确需的 `CLAUDE.md`、`GEMINI.md` 等额外薄入口按本机派生资料处理，不改白名单或 force-add；已有 environment 记录可保存非秘密的重建方法与验证等级，不把本机文件冒称随 Home 提交的内容。

正式资料按用途判断，Home 的候选、派遣记录、回执、知识、历史、归档、索引和状态 TSV 均可入库。执行日志、截图、录像和临时输出放执行仓库根的 `temp/skills-hub/<领域>/`，Home 运行原件放 `temp/skills-hub/home/`。随技能发布并实际需要的图片等资产随技能本体保存。核对各领域自己的本机文件和凭据约定，必要时给其准确路径加规则。检查尤其容易和正式资料混淆的 `env.md`。已有项目的 Git 根、worktree 入口或目录链接是扫描边界。报告被放行或已在索引中的排除项，按授权处理实际冲突，保留项目文件。

检查 `trackable`、`tracked`、`staged`、`head`、`blockedBaseline`、`exposed` 与 `trackedOutside`，按实际结果区分可跟踪、已在索引、已暂存和已有提交。`git status --short` 中的 `??` 表示未忽略的未跟踪路径。`missingSkills` 表示基线还缺哪些 Home 技能入口。建基线时从已经选定的 `skills-hub` 来源补齐缺项并核对本体资源，沿用已验证的技能版本和用户定制。Home 提交同时标识资料和随仓技能版本。接入旧 Home 时查看历史、知识和任务是否存在只能跳到旧机日志或会话的记录，按材料补全正式正文。能确认的事实和未能补齐的缺口分别写清。

## 新机克隆后使用

旧机迁移前用[分支刷新](registry.md#批量刷新当前分支)更新 `repos.json`。确认要恢复的分支和提交已经可从登记主远端获取，再按用户授权提交、同步 Home 基线。刷新不替代推送分支或备份本地工作。

在新克隆的 Home 根，使用 Git 和 Node.js 22.14+ 运行随仓工具：

```sh
node .agents/skills/home-setup/scripts/restore.mjs --home .
node .agents/skills/home-setup/scripts/restore.mjs --home . --apply
node .agents/skills/home-setup/scripts/restore.mjs --home . --repo project-a --apply
```

默认预览所有登记项，`--apply` 恢复缺失项目，可重复 `--repo` 选择准确 ID。源是 `repos.json`。默认路径相对新 Home 根，本机已有合法 `local.json` 时优先使用其覆盖。无须安装技能。可独立查询 `.agents/skills-hub/home/` 正式正文，也可使用同仓 `home-history`、`home-knowledge`、`home-tasks` 的查询入口，项目不可达时这些查询仍可用。

恢复后按新机实际选择的宿主重新核验根入口和技能发现。只有确需且已有授权时，依据既有 environment 的非秘密方法重建本机薄入口；旧机文件不存在或验证等级不同均如实报告。`restore.mjs` 只恢复登记项目，不创建宿主指导文件，也不把旧机的宿主可用性外推到新机。

已有且核验匹配的 checkout 原地复用，报告附加远端漂移及实际分支；有记录分支时以 `branchMatches` 报告差异，不切换。缺失项目从登记主 fetch URL 克隆：有 `activeBranch` 时检出主远端同名分支，只有同名标签或缺失分支则报告 `REMOTE_BRANCH_MISSING`，不发布目标、不回退；显式 `null` 报告 `NO_RECORDED_BRANCH`。仅省略字段时沿用远端默认分支。预览不联络远端，分支是否可用由 `--apply` 核验。v2 新 checkout 按登记恢复远端名称、有序 URL 和显式 push URL；v1 使用单远端克隆，保留共享登记。克隆前检查 Git 展开的实际 fetch 身份，下载后由 `home-route` 核验再放到目标位置。项目保留独立 Git，内嵌项目须已被 Home 忽略且索引中无该路径。

若路径已有其他文件、与另一个登记路径重叠、始于另一个项目内部或经目录链接跳转，报告目标冲突。远端不可访问、授权缺失和本机独有项目逐项报告。其余可恢复项目继续。验证通过且已下载的项目在重跑时复用；新机的 Git/SSH 凭据从本机有效配置取得。记录的历史提交可供需要时另行定位。未推送提交、未提交文件、stash 和旧机 worktree 本身不会随分支名迁移，由原 owner 单独核实和备份。

两个工具输出 JSON。`0` 表示本次检查或操作成功，`1` 表示边界冲突或部分项目无法恢复，`2` 表示用法、环境或读写失败。安装和本地检查不联络远端。只有恢复的 `--apply` 克隆缺失的项目。

## 展示站资料

`.agents/skills-hub/home/website/` 中的 `changelogs/`、`site.config.json`、`contributors.json`、模板与用户选定的 `assets/projects/` 和 `assets/contributors/` 图片可以随私有 Home 保存。身份表可能含作者邮箱，先检查仓库可见范围。自动采集的 `contributions/`、构建缓存、依赖和 `dist/` 由本机生成，默认忽略。仅向静态主机复制经核对的 `dist/`。
