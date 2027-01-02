# 裁决格式（Verdict Format）

```
## Intent
<作者试图达成的意图>

## Verdict: PASS | CONTESTED | REJECT
<一句话结论>

## Findings
<编号列表，按严重度排序（high -> medium -> low）>

每条发现包含：
- **[severity]** 附 file:line 引用的问题描述
- Lens: 哪位审查者提出
- Principle: 对应哪条 brain 原则
- Recommendation: 可落地动作，而非空泛建议

## What Went Well
<1–3 项审查者未提出异议的亮点——肯定做得好的部分>

## Lead Judgment
<逐条说明采纳或驳回，并附一句话理由>
```

## 裁决逻辑

- **PASS** — 无高严重度（high）发现
- **CONTESTED** — 存在高严重度发现，但审查者之间存在分歧
- **REJECT** — 存在审查者达成共识的高严重度发现
