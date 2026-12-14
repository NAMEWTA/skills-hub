# 01 在冲突项目单装 tools 并完成只读诊断

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 4、5.3、6、11、12.3 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　旧资料并存时仍可单装 doctor，能看到具体差异，旧域保持原状。

**直接依赖**　无。

**规格**　[1 安装和选择领域](../spec.md#1-安装和选择领域)、[5 doctor 的诊断、修复和清理](../spec.md#5-doctor-的诊断修复和清理)。依照[安装与回滚边界](../architecture.md#安装时如何决定)和[建议一至三](../decisions.md)核对与旧契约的差异。

**主验**　[验收矩阵](../validation.md)中的 A4、A7、A9、F1。

## 现状与修改范围

基线 `72edcd08`。`install.mjs` 的目录发现是动态的。`cli.mjs` 的最终预览和 `scripts/init-persistence.mjs` 的目标与自动迁移仍显式列举领域。`planMoves` 会在选域前处理其他领域。当前没有 tools 包。

- 新增 `skills/tools/tools-doctor/` 的检查入口和随包规则，落实工作根识别、现行依据、应有导航与可选内容的判断。先交付可单独运行的只读诊断。修复行为由 02 交付，当前不得宣称可写。
- 在 `scripts/persistence/tools.md` 说明“跨领域工具与流程辅助”的准入边界，增加统一入口短指针，核对 `tree-select.mjs`、CLI 预览、实际选择、`version.json` 与根忽略。保持现有交互控件和确认方式，仅展示实际可用项。补齐按选择计算迁移的规则，保留安全自动整体移动，识别不可整体搬动的早期 system 和 worktree。
- 对照 `scripts/init-persistence.mjs` 的应用和撤销逻辑及 `install.mjs` 的回滚。保护未搬迁路径与并发改动。同步安装、帮助、持久化规则和受影响的 Home 忽略约定。新包安装不依赖源码，使用固定模板时要可核实其来源和一致性。
- 本票负责共用安装路径和保护。后续票只在相应行为处扩展。暂不切换任何 Herdr 入口。

[本次实施与验证记录](../evidences/01-install-doctor.md)。未勾项保留未覆盖的组合场景。

## 验收

- [ ] 双根冲突和旧派发共存时可单装 doctor，实际目录、链接、导航、版本与预览相符。检查模式项目无写入。
- [x] 存在必须移动的登记工作树、外仓指针或不安全目标时预检失败，项目不变。无冲突的已选旧域仍能整体迁移。
- [x] 故障注入下保全并发新增与可恢复备份。用户忽略例外、未选资料字节及修改时间保持。

## 验证入口

在隔离项目运行 `node --test tests/install.test.mjs tests/cli.test.mjs tests/cli-search.test.mjs tests/persistence-initialization.test.mjs tests/project-migration.test.mjs`。更新“未选也迁”的旧断言，增测新旧根并存及实际 Git 忽略。用仅有已装 doctor 的项目做一次只读走查。完整四项列表随 03、05 补齐，10 复核。
