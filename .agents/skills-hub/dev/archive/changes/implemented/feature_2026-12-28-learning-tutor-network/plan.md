# 实施计划：`learning-tutor` 纵横渐进学习网与演进跟进

依据 [spec.md](spec.md) 拆分为 5 张垂直切片票据。全部改动限定在当前工作区，按序实现并在每张票据取得真实证据后写入 `evidences/` 同名报告。

## 任务依赖图（DAG）

```text
01-scripts-core ──┐
                  ├──► 03-repo-docs-materials ──► 04-tests-and-dogfood ──► 05-review-and-gate
02-skill-docs ────┘
```

## 票据清单

| 票据 | 职责范围 | 依赖 |
| --- | --- | --- |
| [01-scripts-core.md](tasks/01-scripts-core.md) | 实现 `progress.mjs`、`network.mjs`、`drift.mjs`、`journal.mjs` 确定性引擎、拓扑/封装/掌握度防重与只读 Git 漂移检测 | 无 |
| [02-skill-docs-assets.md](tasks/02-skill-docs-assets.md) | 重构 `learning-tutor/SKILL.md`、完整 `references/`（新增 `network.md`、`evolution.md`）、`assets/`（新增 `node.md`、`review.md`）与 `agents/openai.yaml` | 无 |
| [03-repo-docs-materials.md](tasks/03-repo-docs-materials.md) | 同步 `scripts/persistence/learning.md`、doctor 历史摘要与导航副本、`docs/`、`README.md`、`materials/methods.md` 及清单映射 | `01`, `02` |
| [04-tests-and-dogfood.md](tasks/04-tests-and-dogfood.md) | 全面扩展 `tests/learning-tutor.test.mjs`、核对初始化/doctor 测试，并在隔离临时项目完成代码项目 + 学科主题 + Git 漂移端到端实测 | `03` |
| [05-review-and-gate.md](tasks/05-review-and-gate.md) | 委托 Codex (`gpt-6.3-astra`, max) 顾问只读对抗审查、修复发现项、跑通 `check` / `check:full` / `check:package`、回收顾问终端并完成验收报告 | `04` |

## 整体验收条件

1. 短问与随问随学原行为完整保留（无范围项时不建 `nodes/`、不调 Git、不强制计划或测验）。
2. 系统纵横学习网（L0～L3、父子/横向反链、原件封装、确定性重建、覆盖度/版本适用性/掌握度三轴分离）全部由单测与真实隔离演练证实。
3. `drift` 在真实隔离 Git 仓库中准确检出改名、修改、删除、新增及依赖传播候选，并在无 Git/缺仓库/非 Git 来源场景返回码 2 优雅降级。
4. 掌握度防重（同题号不可重复独立、提示/泄题不可冒充独立）与单目标写入隔离（坏目标不阻塞其他目标）均有正反例测试证实。
5. 全仓门禁 `npm run check`、`npm run check:full`、`npm run check:package` 全绿，顾问审查无未解缺陷且临时终端已回收。
