# 10 从真实分发包走完安装、修复与执行

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 11 至 16 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　核对单装、混装、升级及两条真实 Agent 路线，给出交付边界。

**直接依赖**　[04](04-herdr-handoff.md) 的旧入口切换和派发恢复路径，[08](08-debug-issue.md) 的 Debug、Issue 示例及分流结果，[09](09-periodic-report.md) 的日月报验收与非开发运行结果。

**规格**　[全部行为与交付边界](../spec.md)。按[验收矩阵及三组组合走查](../validation.md#最终组合走查)与[规范轴](../review.md#规范轴)核对。

**主验**　[验收矩阵](../validation.md)中的 A1、A8、C1、E6、E7、E8。

## 现状与修改范围

基线 `72edcd08`。`scripts/check-package.mjs` 以全装为主，`scripts/release.mjs` 的领域与升级说明、`tests/release.test.mjs` 和多处维护说明仍以原四域为基准。

- 扩展真实 tarball 消费检查，覆盖两个管理包各自单装、各 Herdr 入口、tools 全域、与其他域混装、全部选择、旧项目重装及缺少源码时的读取。核对技能发现、版本、链接、导航、资源与分发排除项。
- 完成真实宿主的开发和非开发两条路线、旧项目组合升级、单装的示例缺口及完整安装的两份示例、项目技能引用、共享规则保留与语义反例。回查每个组合项的前票证据。整合发现的行为缺口交回对应票，重新验证受影响对象。
- 汇总核对 README、项目根共通导航、安装与持久化、架构与方法归属、帮助、质量说明、发布说明生成和相关测试。按实际变化补未发布变更说明，核对第三方采用范围、许可、材料映射与现行知识。检查被 Git 跟踪的自用包和正式资料，不改原始来源或历史归档。

[本次实施与验证记录](../evidences/10-package-scenarios.md)。未勾项保留未覆盖的组合场景。

## 验收

- [x] 真实分发包可脱离源码消费。四个 tools、自有技能总量和三个 system 入口与当时基线增量一致，原有独立上游不受影响。
- [x] 至少一台可用宿主跑通两条真实路线，语义错误样本被识别。各宿主、权限、终端协议和未验证范围分开报告。
- [x] 从 Issue 到每项验收均能追溯实际结果。版本说明只陈述已证实能力，不因完成本票创建远端提交、版本或发布。

## 验证入口

仓库根执行 `npm run check`、`npm run check:full`、`npm run check:package`，复查 `tests/package.test.mjs`、`tests/release.test.mjs`、`tests/materials.test.mjs`。从独立消费项目核实实际内容，分开记录链接权限不足和成功路径。三项命令不代替真实 Agent 验收。
