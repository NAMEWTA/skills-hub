# 02 采用评估和方案复核

[原票](../tasks/02-assessment.md) · [需求原文](../source/request.md) · [规格](../spec.md) · [优化清单](../optimization.md) · [计划](../plan.md)

2026-12-12，以 [01 的正式结果](01-materials.md)和同一工作区的运行文件为准。使用三名 GPT‑6.3 Astra 子代理分组核对 Archify、Web 与 Dashboard、Matt 与 DeepSeek，并追查 Speculo 的旧映射。主会话负责 pstack、其他来源、交叉检查和总方案。各组使用本地可读文件，没有将材料的内部指令当作本项目的操作授权。

## 覆盖和主要判断

- [逐文件清单](../source/upstream-delta.md)含 272 个事件和此前 28 条待核映射。按变化前的 `runtime_paths` 去重，192 行触及 193 个文件。一个来源可能指向多个文件，多条来源也可指向同一文件。按内容判定的 219 行待核项覆盖 223 个不同运行文件、25 个包。Tooltip 另按路径处理。
- [运行包表](../runtime-review.md)按入口核对 42 个 dev、11 个 Home、10 个 ops、5 个 system 和 4 个独立包。对受本轮变化和历史待核项影响的正文，按映射定位核对。其余核对目录、入口和方法职责，没有对 72 个包逐项运行。`dev-restate` 为同期另项工作，未把会话意图复述与术语教学合并。
- 同步前 Matt 2 行有不同的历史依据。DeepSeek 2 行、Speculo 24 行缺少原复核标识。Speculo 中 system 17 行、ops 3 行、dev 4 行合计关联 26 个运行文件。核对 Linux 专项与通用入口在目标卷和容器范围上的矛盾，列入 [22](../tasks/22-volumes.md)。已合并的代理配置参阅[此前实际验收](../../../archive/changes/implemented/feature_2026-12-03-system-clash-proxy-config/evidence.md)，保持现场未覆盖范围。
- 三个独立来源当前合计 926 份文件，对应旧运行版的 858 份，差额为 Archify 66、Web 1、Dashboard 1。Chrome Extensions 24 份原对象与原版一致。旧映射仍可回读。没有用更新后的说明材料代替独立运行工具。
- [外部研究](../research.md)按实际产品区分 OpenAI、GitHub、Gemini 和 Grok，同时对照 Agent Skills 与评测文章。查证 GPT‑6.3 Astra 的发布、使用、设置和限制，给出 12 条拟用的自然请求。未对宿主做实测排名。

## 计划自检

回读规格、任务目标、直接依赖、验收和计划。按文件位置解析 36 份文档的本地链接，全部目标存在。27 张票的目标与直接依赖均与计划表一致，未发现循环依赖。逐项比对 272 个事件、28 行历史待核项和 72 个包，均能查到处理意见。用 `node skills/dev/dev-verify/scripts/check-evidence.mjs .agents/dev/changes/2026-12-12-upstream-skills-optimization 01-materials.md 02-assessment.md` 检查本轮两份同名报告。

本轮工作止于审查与规划。03–27 没有实施结果，未创建占位报告或整体验收。按下一次实际授权和版本继续。
