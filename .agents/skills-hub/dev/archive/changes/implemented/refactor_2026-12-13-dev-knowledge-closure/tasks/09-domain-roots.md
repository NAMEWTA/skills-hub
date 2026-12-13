# 09 让四个领域从统一根继续工作

来源为[安装追加要求](../source/user-installation.md)。承担[规格第 7、8 节](../spec.md#7-项目版本与自动迁移)的运行、导航与分发。直接依赖 [08](08-installer.md) 的可执行升级路径、统一入口和版本记录。

完成后，已升级的技能能直接读取迁移前的数据，新建记录只写在 `.agents/skills-hub/<领域>/`。不增加两套根之间的持续同步。

| 领域 | 从哪里核对 | 可观察结果 |
| --- | --- | --- |
| dev | [工作树](../../../../../../../../skills/dev/dev-worktree/SKILL.md)、[收尾](../../../../../../../../skills/dev/dev-archive/references/change-closure.md)、[证据](../../../../../../../../skills/dev/dev-verify/references/evidence-storage.md)及所有调用者 | 任务、归档、知识与环境仍可达。检查工作树登记、模板和从目录返回项目根的深度。 |
| home | [登记](../../../../../../../../skills/home/home-setup/scripts/registry.mjs)、[路由](../../../../../../../../skills/home/home-route/scripts/route.mjs)、[日志](../../../../../../../../skills/home/home-project-changelog/scripts/storage.mjs)、[网站输入](../../../../../../../../skills/home/home-website/assets/website/scripts/inputs.mjs) | 原登记能定位同一仓库，导出链接正确，站点读取原日志。用户入口和本机映射保留。 |
| ops | [运行记录](../../../../../../../../skills/ops/ops-execute/scripts/ops-record.mjs)及主机、项目、部署入口 | 隔离资料中能查既有主机、项目和 run，新的本地记录进入新根，不连接真实主机。 |
| system | [系统协作](../../../../../../../../skills/system/system-herdr-core/SKILL.md)和其余系统技能 | 能定位旧主机与已存主题，新记录指针使用新根；过程原件继续在 `temp/skills-hub/system/`。 |

同步[导航模板](../../../../../../../../scripts/persistence/)、当前仓库指令、安装与持久化指南、工作流示例、生成物来源、忽略项和必要测试。核对分段拼接、路径分隔符、相对链接和边界校验。按新层级更新[路径检查](../../../../../../../../scripts/check-persistence-roots.mjs)及[打包检查](../../../../../../../../scripts/check-package.mjs)，不得改变独立上游包和材料原件。项目专用的分层索引由 [01](01-knowledge.md) 接续。

## 验收

- [x] [M7–M9](../validation.md#m-版本与迁移) 以迁移后的隔离项目从各领域实际入口读写资料。保持资料身份和原始来源，检查没有重新生成旧根。
- [x] 核对根目录、任一已选择领域和知识分类的指针。迁移后从项目外部指入和从域内指向源码的有效引用按实际位置重算，保留固定提交链接及原始快照。
- [x] 执行适用的领域回归、持久化检查与包检查。同一候选版本结果交 [07](07-integration.md) 复用。
- [x] M10、M11 扫描 `skills/` 全部自有包和实际运行脚本，覆盖持久根、临时根、Windows 示例、拼接路径、生成物与检查规则。验证源码和已安装包按同一新位置读写，重装后不重建旧根。

## 执行结果

已实施并复核本票范围。见[同名报告](../evidences/09-domain-roots.md)。
