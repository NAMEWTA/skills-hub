# Task 02：重构 `learning-tutor` 技能文档、参考方法与样例模板

- 依赖：无
- 规格依据：[spec.md](../spec.md) 第 1、3、4、6 节

## 交付文件
- `skills/learning/learning-tutor/SKILL.md`
- `skills/learning/learning-tutor/agents/openai.yaml`
- `skills/learning/learning-tutor/references/network.md`（新增：顶层架构视角、纵横渐进织网、L0～L3 深度定义、防一次性倾倒、代码与非代码统一适配）
- `skills/learning/learning-tutor/references/evolution.md`（新增：节点基线绑定、`drift` 只读排查、改义/迁址/不变分流、增量修订与受影响能力重测、非 Git/跨仓降级）
- `skills/learning/learning-tutor/references/teaching.md`（升级：与纵横切片学习、插问回主线衔接）
- `skills/learning/learning-tutor/references/mastery.md`（升级：三轴分离、题号与提示证据、重测与历史保留）
- `skills/learning/learning-tutor/references/persistence.md`（升级：原件 + 活页 `nodes/` 契约、完整命令表与字段表、故障恢复）
- `skills/learning/learning-tutor/references/scenarios.md`（升级：补充代码项目纵横学习网、代码更新演进复核及学科系统建网示例）
- `skills/learning/learning-tutor/assets/node.md`（新增：节点稿标准样例）
- `skills/learning/learning-tutor/assets/review.md`（新增：演进复核标准样例）
- 核对原有 `assets/background.md`、`plan.md`、`question.md`、`record.md`

## 红线
- `SKILL.md` 保持精炼聚焦（远低于 500 行 / 12000 字符上限），description ≤ 1024 字符；
- 禁止出现外域技能名、外域路径、外部 URL、方法出处词；
- 所有新增 `.md` 从 `SKILL.md` 沿相对链接可达。
