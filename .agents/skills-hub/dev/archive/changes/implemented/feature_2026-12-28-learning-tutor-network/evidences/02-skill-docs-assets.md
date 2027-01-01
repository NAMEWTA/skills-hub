# Evidence：Task 02 技能文档、参考与模板

- 票据：[02-skill-docs-assets.md](../tasks/02-skill-docs-assets.md)
- 状态：已完成实施与对抗审查复修，通过入口预算与包校验

## 实际交付
- [SKILL.md](../../../../../../../../skills/learning/learning-tutor/SKILL.md)：27/500 行、1679/12000 非空白字符；保持单一入口，清晰分流随问随学与纵横学习网两轨。
- [openai.yaml](../../../../../../../../skills/learning/learning-tutor/agents/openai.yaml)：更新显示名、简介与含 `$learning-tutor` 的默认提示。
- 新增参考：[network.md](../../../../../../../../skills/learning/learning-tutor/references/network.md)、[evolution.md](../../../../../../../../skills/learning/learning-tutor/references/evolution.md)。
- 升级参考：[teaching.md](../../../../../../../../skills/learning/learning-tutor/references/teaching.md)、[mastery.md](../../../../../../../../skills/learning/learning-tutor/references/mastery.md)（补充跨会话 `- 引用` 结业、同标准失误保留已用题号、重测日期重置与待重测/到期分列）、[persistence.md](../../../../../../../../skills/learning/learning-tutor/references/persistence.md)（区分预校验失败与原件落盘后派生页中断、补齐样例组合前提与换行规范说明）、[scenarios.md](../../../../../../../../skills/learning/learning-tutor/references/scenarios.md)（完整保留国考系统训练与大模型实验原有适用边界与反例，并与纵横学习网示例并列）。
- 模板：[node.md](../../../../../../../../skills/learning/learning-tutor/assets/node.md)、[review.md](../../../../../../../../skills/learning/learning-tutor/assets/review.md)、[record.md](../../../../../../../../skills/learning/learning-tutor/assets/record.md)（补充前置条件与提示字段说明），保留既有 `background.md`、`plan.md`、`question.md`。

## 验证证据
- `node scripts/check-skill-quality.mjs --report`：`skills/learning/learning-tutor/SKILL.md` 实测 27/500 行、1679/12000 字符，全部 92 项通过。
- `node scripts/validate.mjs`：通过，无外域路径、无外部 URL、无来源出处词、无不可达资源。
- `tests/learning-tutor.test.mjs` 的学习域隔离断言通过。
