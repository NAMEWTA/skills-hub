# 14 将帮助完整并入 dev-workflow

[用户第 11 项](../source/request.md#本轮指令) · [规格](../spec.md#2-至-11-入口与方法归属)

**交付**　帮助与执行共用一个入口，原有指南可达，移除 dev-help。

**直接依赖**　无。

## 实施边界与调用方

只保留 `skills/dev/dev-workflow/SKILL.md` 和本包宿主卡片。吸收 `dev-help` 的触发语和入口决策，区分问法、选技能和已经授权执行。建议在 `dev-workflow/references/help/` 安置原 16 份参考资料。逐项核对 `guide-index.md`、十章 `guide-*.md`、`capabilities.md`、`help-method.md`、`prompting.md`、`recipes.md`、`harness-adapter.md`。保留完整示例和 24 条原则的用途。重复的路由规则引用本包权威说明，消除回调自身的请求。迁完删除原独立包。

更新 `dev-workflow` 相关索引、`operating-method.md`、`method-handoffs.md`、`delegate-role.md`，以及 `dev-guardrails`、`dev-learn`、`dev-personalize`、`dev-setup`、`dev-verify` 的现有引用。同步 README、开发导航、安装与工具说明。避免把运行环境说明改为强制初始化。

重定向 `materials/pstack/manifest.tsv` 的 14 行相关映射和迁移表中 10 条旧目标。保留历史首列，不能整表替换。`tests/project-migration.test.mjs` 中以旧包名触发安装的通用样例换用现行入口。`tests/skill-composition.test.mjs` 检查完整旧包已退出、参考可达、没有内嵌技能。处理旧帮助包的升级诊断。

## 验收

- “有哪些能力、怎样选、给个示例”可到达完整指南，回答后停止。明确要求按示例执行时复用当前约束，不让用户重发，也不递归调度自身。
- “check on pr 123”只查询一次。只有持续跟进的明确请求才按权限继续，授权跟进不自动包含合并。缺少同伴时只说明真实可用能力。
- 每份原资料均有可达去向。合并后没有同名卡片、嵌套 SKILL.md 或旧安装说明。正文不超过 500 行和 12000 个非空白字符，描述不超过 1024 字符。

## 验证入口

执行 `node scripts/check-skill-quality.mjs --report` 与 `node --test tests/skill-composition.test.mjs tests/project-migration.test.mjs tests/materials.test.mjs tests/tools-doctor.test.mjs`。在只装工作流与完整开发域两个项目分别查用法和执行明确任务。

[实施结果与验证边界](../evidences/14-workflow-help.md)
