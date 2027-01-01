# 从一句需求到可实施的 Change · 整体验收

2026-12-31，按[继续实施的请求](source/implementation.md)核对 [S1 至 S5](spec.md) 和[三张票](plan.md#本仓怎样实施)。根据[持久化要求](source/persistence.md)复验了讨论、规格和只读规划。基线为 `9923e853`，验证对象为同一工作区的本次改动。使用 Windows、Node.js v24.21.0 和 Git。

## 交付与接手

- [访谈](evidences/01-interview.md)先查入口和事实，按依赖提问。确认信息给全时零问，只缺一个标识时只问该值。未答和更正可从原记录接续。
- [规格与计划](evidences/02-ready-change.md)用同一输入的相反结果核对验收。普通请求和明确选节都得到月结整批拒绝、可重传和保留补录的单票规划。未见原对话的接手者从项目和记录找到了首个动作、预期数量、合法对照与验证方法。预约场景另行覆盖多票、确认前提、缺失契约与依赖环。
- [开发循环](evidences/03-planning-section.md)能独立选到[规划终点](../../../../../../../skills/tools/tools-playbook/assets/examples/development.md#从需求到可实施的-change)。整份剧本继续覆盖实施、审查与验证、交付。预检不执行步骤。旧执行仍按原文接续。

独立规范和规格审查后，修正了报告来源留存、旧地图转正式规划时的体验确认条件，以及反例检查的触发时机。预检回归改为逐次比较项目文件路径和内容。复核覆盖了这些改动。

## 规划持久化复验

- [只讨论](evidences/01-interview.md#讨论默认写入的复验)在回复前写下问题与接续点。只要规格时在原题追加用户答复，保存规格后结束。
- [只读规划](evidences/02-ready-change.md#只读规划的复验)接续原目录生成单票与计划。[单独选节](evidences/03-planning-section.md#只读预检与实际规划)得到同一业务规则。两条路径共核对 51 处链接，Change 之外的文件均未变动。
- 独立审查发现独立访谈、复杂决策地图仍有旧指令。两处已改为逐轮写回原问题。[跨中心报表演练](evidences/02-ready-change.md#决策地图的边界)只建立本地地图和三份问题记录，未执行旧笔记中的开户与搬运操作。单纯预检文件继续保持无写入。

## 最终检查

从仓库根执行下列检查。本机输出在 `temp/skills-hub/dev/2026-12-31-requirement-to-change/integration/`。`persistence/` 保存本轮全量回归和试用。最后修订了独立访谈、地图、计划审阅和规格回读文字，复查结构与本地分发包的结果保存在 `persistence-recheck/`。最后将仅绘图的停止点放在派发研究前，另在 `map-check/` 复查入口和引用。运行原件不随 Git 分发。

| 命令 | 结果 |
| --- | --- |
| `npm run check` | 通过。95 个技能、3 条提示词、1191 份 Markdown、3572 个本地链接。入口预算、领域路径及 27 个材料项目的快照校验通过 |
| `node --test --test-reporter=spec tests/playbook.test.mjs tests/persistence-roots.test.mjs` | 26 项通过，无跳过。日志位置见[专项报告](evidences/03-planning-section.md) |
| `npm run check:full` | 通过。841 项中 812 项通过，29 项跳过，失败与取消均为 0。有限状态示例和故障注入通过 |
| `npm run check:package` | 通过。用本地构建的 0.1.100 包在隔离项目实装并复装，核对 95 个技能、3 条提示词、2713 个分发文件 |
| `node .agents/skills/dev-archive/scripts/check-knowledge.mjs --root . --scope subsystems/AGENTS.md --scope subsystems/tools.md` | 两份现役导航、56 条链接，错误与待复核均为 0 |
| `node .agents/skills/dev-verify/scripts/check-evidence.mjs .agents/skills-hub/dev/changes/2026-12-31-requirement-to-change --all` | 三张票对应三份同名报告。另对照原请求、实际行为及可访问的链接核对内容 |

## 适用范围

源码和本仓已启用的副本都能选到同一规划节。仅同步相关改动，保留旧版单独的帮助包、无关差异与版本记录。正式使用见[工作流](../../../../../../../docs/development/workflow.md#从一句需求到可实施的-change)和[选节示例](../../../../../../../docs/usage/tools.md#只把需求整理到能开工)。未改写其他项目，未发布新版本。

全量检查的跳过项涉及系统或可选运行环境。Windows 创建符号链接返回 `EPERM`，包检查跳过 95 个 Claude 兼容链接，已验证主安装目录。自然语言验收结合实际试用和人工走查，未推断所有宿主都能自动选中正确技能。演练中的财务及预约功能只用于规划验证。
