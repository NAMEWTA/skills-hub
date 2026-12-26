# 收起旧入口

核对[逐件清单](../components.md)和审核意见，仅清理采纳的项目。在[组件源目录](../../../../../../../../skills/dev/dev-ui-motion/assets/components/)按组核对四个文件。不要手改已安装副本。

- 六对沿用原主体标识。路径组用 `path-trace` 取代 `square-trace` 和 `star-trace`。其余七件按[移出说明](../decisions.md#七项移出)撤下。不要保留影子目录、隐藏画廊项或指向已删代码的别名。
- 保留“提交等待、补零滚动、分段切换、搜索工具栏、按钮描边、行内等待、星形路径”等真实能力的检索词。画廊和[命令行](../../../../../../../../skills/dev/dev-ui-motion/scripts/motion.mjs)应返回同一主体。已放弃的特效不能继续当作可用能力宣传。
- 同步[使用入口](../../../../../../../../skills/dev/dev-ui-motion/SKILL.md)、受影响的指南、[框架迁移](../../../../../../../../skills/dev/dev-ui-motion/references/integration.md)与[维护方法](../../../../../../../skills/skills-hub-ui-motion/references/classification.md)。按[收录边界](../spec.md#防止把独立设计一并删掉)补正反例，不把维护步骤带进使用者技能。
- 按最终代码核对[第三方声明](../../../../../../../../THIRD_PARTY_NOTICES.md)和[已有许可](../../../../../../../../licenses/motion-primitives-MIT.txt)。重点核查原本带许可的 `sliding-number` 与 `toolbar-dynamic`。若复用了它们的改编代码，在新主体及提取物保留完整许可。历史来源继续可查。
- 从仓库根运行 `node .agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs`。对照[预计数量](../spec.md#收录变动)检查目录、片段、分类与画廊。保留项和移出项均能查到本次决定，旧入口按[版本处理办法](../plan.md#风险与恢复)处理。
