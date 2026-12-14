# 02 按当前规则修复目录并核对后清理

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 5.3、6、11、12.3 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　按业务身份合并、修链、清理，重复运行无新增副本。

**直接依赖**　[01](01-install-doctor.md) 的选域预检、随包规则、只读差异和路径保护。

**规格**　[5 doctor 的诊断、修复和清理](../spec.md#5-doctor-的诊断修复和清理)。遵循[修复顺序和清理依据](../architecture.md#一次修复如何收敛)。

**主验**　[验收矩阵](../validation.md)中的 F2、F3、F4、F5、F6、F8。

## 现状与修改范围

基线 `72edcd08`。`scripts/init-persistence.mjs` 已有机械搬迁和路径保护，`scripts/check-persistence-roots.mjs` 对技能中的旧路径字面量也会报错。`home-doctor` 专管 Home 结构和语义的只读诊断。

- 补齐 `tools-doctor` 的修复入口与 `references/repair.md`、`references/verification.md`。明确只读、授权修复、迁移与清理范围。核实必需结构，缺规则、未知归属或实际使用中的路径给出保全位置。
- 处理四域旧根和确有关联的临时资料，按原生事项、任务和附件逐项归位。修复当前导航及引用，不重写原始 Issue、历史归档和上游材料。识别 Herdr 两子树并保护，专门交接由 04 完成。Home 业务语义、登记和地图交原负责人。
- 维护 `scripts/check-persistence-roots.mjs` 及持久化文档。保留旧目标反例，优先用参数化旧来源说明与运行包外真实路径夹具，禁止豁免整个 doctor。使用现在的规则比对，不建版本升级程序。

[本次实施与验证记录](../evidences/02-repair-records.md)。未勾项保留未覆盖的组合场景。

## 验收

- [x] 同一夹具只诊断时零写入，修复后只补必需入口，Home 人工导航、项目根指令和未选择的业务资料保留。
- [ ] 对同名异事、双向独有附件、同内容副本和语义冲突分别处置，无法判断的保留且不影响其他项。
- [x] 从当前入口回读正文和附件。模拟写后中断、源变化、隐藏文件和清理失败，安全接续后第二次运行无差异。

## 验证入口

扩展 `tests/project-migration.test.mjs`、`tests/persistence-roots.test.mjs`、`tests/persistence-initialization.test.mjs`，回归 `tests/home-doctor.test.mjs`。以真实 Agent 对隔离目录执行先诊断再修复，比较清单、摘要、可读引用和剩余旧项，不能只匹配输出字样。
