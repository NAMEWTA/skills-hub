# 04 接续旧 Herdr 主题并切换发现入口

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 6、11.2 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　在途任务保留原路径，交接后新旧身份可追溯且只发现一个入口。

**直接依赖**　[02](02-repair-records.md) 的逐项迁移、保护、回读与清理方法，[03](03-herdr-tools.md) 的两套新包、控制协议和真实附件布局。

**规格**　[5 doctor 的诊断、修复和清理](../spec.md#5-doctor-的诊断修复和清理)、[6 Herdr 的兼容边界](../spec.md#6-herdr-的兼容边界)。参照[交接流程](../architecture.md#herdr-入口和记录的交接)和[审查的规范轴](../review.md#规范轴)。

**主验**　[验收矩阵](../validation.md)中的 A6、F7。

## 现状与修改范围

基线 `72edcd08`。`install.mjs` 的 `installedNames/planLink/prepare` 只识别现有安装名。本仓有受 Git 跟踪的 `.agents/skills/system-herdr-core/` 和固定导航，是否有本地链接和活动任务须另查。

- 在明确选中的新入口和 doctor 明确修复范围内，核清旧分发内容、用户差异、额外文件、Claude 链接目标及当前使用情况。安装器负责本体交付和安全切换，doctor 负责解释差异、获授权的整理、资料修链及核对。不能凭版本文件、目录名或 frontmatter 删除。
- 对旧根和已统一的 system 根分别识别 Herdr 子树。先处理活动写入与真实交接，再迁正式和临时资料，保留历史共享根、地址、编号、任务和回执，当前入口关联新位置。单装一项不触及另一项。数据未获迁移授权时明示所在位置。
- 在可恢复副本、预检和条件回滚保护下切换对应发现入口。覆盖同名定制、错误目标、Windows 权限不足、安装中断和并发替换。以同样标准核对本仓已跟踪自用副本及导航，仅同步已安装范围，不新增隐式域选择。

[本次实施与验证记录](../evidences/04-herdr-handoff.md)。未勾项保留未覆盖的组合场景。

## 验收

- [ ] 旧 worker 未交接时仍能按原路径回报。交接完成后原编号和附件可追溯，新派发使用新根。
- [x] 核实可迁项后本体与 Claude 链接只发现一个同义入口。原有可用链接无法替换时可恢复原入口，保留定制和异常项。
- [x] 不迁资料的安装不宣称完成历史迁移，受影响的 Git 工作树或外部链接不能被绕过，成功重跑无重复项。

## 验证入口

在 `tests/install.test.mjs`、`tests/project-migration.test.mjs` 及定向隔离夹具覆盖一对一、双入口、临时目录、状态交接、链接和异常恢复。对照迁前后目录、清单、发现结果和真实附件。
