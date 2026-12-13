# 25 替代、归档与学习接续

[原票](../tasks/25-knowledge.md) · 以 main 的 `0a62643` 为起点，在当前工作树核对。Windows、Node.js v24.21.0。运行原件位于本机 `temp/dev/opt-domain/`。

## 七个来源的采用判断

- Matt `engineering/domain-modeling/ADR-FORMAT.md`。保留[旧决定原文与后继指针](../../../../../../../../skills/dev/dev-archive/references/decision-format.md)，不采用删除后仅靠 Git 查找的做法。
- DeepSeek `dsh-archive-agent-notes`。在[归档方法](../../../../../../../../skills/dev/dev-archive/references/archive-method.md)按作用范围区分部分替代、完整合并与反转。独有理由、证据和设计版本有可读去向后才判断冗余，沿用本地记录与附件结构。
- DeepSeek `dsh-prose-standard`。保留[完整命题及同类段落核对](../../../../../../../../skills/dev/dev-archive/references/writing-guide.md)，不强制上游的双语目录或示例路径。
- Speculo `template/references/memory.md` 和 `specdev-a-archive-and-consolidate`。对照[提纯](../../../../../../../../skills/dev/dev-archive/references/consolidation.md)与[长期价值](../../../../../../../../skills/dev/dev-archive/references/retention-criteria.md)，保留当前事实单一位置、历史版本和真实来源。分类和项目资料路径沿用本仓约定。
- Speculo `specdev-l-learn`。回读[学习工作流](../../../../../../../../skills/dev/dev-learn/references/learning-workflow.md)及[讲解格式](../../../../../../../../skills/dev/dev-learn/references/lesson-format.md)。仅解释不建文件，同次授权先学后做时直接接续实施和验证。
- Matt `engineering/retro`。在[复盘方法](../../../../../../../../skills/dev/dev-reflect/references/reflection-method.md)明确修改指导文件时调用 dev-writing。项目词汇表仍归项目知识，已删除的教学词表格式无本地采用关系。

## 结果与限制

`node temp/dev/opt-domain/cases.mjs 25` 按替代规则制作独立样例，从无 Git 的目录沿当前与旧决定双向链接，读取 5 个文件。新记录吸收已确认版本与拒绝按时间判失败的理由，旧记录仍解释旧客户端缺少幂等键。原始观察可达，未证实的网络猜测只留在演练笔记中。见 `25.log`。

人工比较“新端超时后只有确认未生效才可重试”和删去条件的版本。后者允许重复迁移，拒绝精简，并对照恢复步骤的同类表述。文件缺失可机械检查，旧约束是否仍适用需要判断。沿实际学习方法演练“只解释为什么要查回执”，直接回答，不建笔记。改成“先讲解再改部署流程”时，沿用同次授权继续处理，24 的部署修改及隔离证据见[对应报告](24-deploy.md)。

`node scripts/validate-materials.mjs` 核对 15 个来源、2,368 个文件通过。此检查验证结构与映射，语义结论来自逐项对照和上述样例。未对真实项目知识执行迁移，也未发起新的外部会话。 `node scripts/validate.mjs` 首轮发现其他票的运行包外链，负责人调整后复验通过。`node scripts/check-skill-quality.mjs`、本次范围的 `git diff --check` 及六份报告的相对链接核对通过。
