# 05 更名为 dev-goal 并保留批次接续

[用户第 2 项](../source/request.md#本轮指令) · [规格](../spec.md#2-至-11-入口与方法归属)

**交付**　多个 Change 交给 dev-goal，单份规格继续用 dev-plan。

**直接依赖**　无。

## 实施边界与调用方

将 `skills/dev/dev-program/` 整包及入口名称、提示词和宿主卡片改为 `dev-goal`。保留 `references/batch.md`、`assets/program.md` 和现行批次记录路径。无需复制成员资料、迁移既有 `program.md` 或留下旧入口。

同步 `dev-workflow`、`dev-handoff`、`dev-plan/references/plan-template.md`、`dev-parallel/references/program-coordination.md`、帮助导航和 `skills/tools/tools-playbook/assets/examples/automation.md`。更新 `tests/playbook.test.mjs`、`materials/speculo/manifest.tsv`、`materials/methods.md`、README、开发方法与环境文档、安装和工具用法。升级诊断识别原官方名称并保护用户修改。

## 验收

- 给出三项已有 Change，其中两项相互独立、另一项等实际接口。只问顺序时列出可做项、阻塞产物和组合验收，不开始开发。授权接续时核实产物再继续。
- 旧批次中一个成员已经失败，换名后能从原记录接续，保留其他成员的未决点和失败证据。单独给出一份规格仍进入 dev-plan，不新建批次。
- 在只装剧本、加装新包、旧名升级三种环境核对预检和提示。新目录与安装名一致，旧名不能作为现行入口被发现。

## 验证入口

运行 `node install.mjs list --domain dev` 和 `node --test tests/playbook.test.mjs tests/tools-doctor.test.mjs tests/project-migration.test.mjs`。在隔离项目留一份旧批次记录核对接续前后内容。

[实施结果与验证边界](../evidences/05-dev-goal.md)
