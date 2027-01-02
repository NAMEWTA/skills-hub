# 决策前穷尽设计空间（Exhaust the Design Space Before Committing）

面对没有先例的新交互或架构决策时，在敲定实现之前先探索多种具体替代方案。把错东西做出来的代价，远远高于先比较三个方案的代价。

## 规则

当正确答案并不显然时，先做 2–3 个互相竞争的原型或草图并排比较，再做最终承诺。

## 适用时机

- 新颖的 UI 交互（代码库尚无先例）
- 存在多种可行路径的架构选择
- 依赖实际手感而非纯逻辑推演的产品设计决策

## 不适用时机

- 模式已确定的机械性实现
- 目标状态清晰的缺陷修复或重构
- 约束条件已经唯一限定可行路径的改动

选定方向后，按 [[principles/subtract-before-you-add]] 控制实施纪律。

## 与已有原则的区别

[[principles/redesign-from-first-principles]] 管的是*如何整合*一项变更；本原则管的是当答案不显然时*如何发现该做哪项变更*。[[principles/experience-first]] 把原型作为策略之一，本原则将设计空间探索提升为独立的决策原则。

另见 [[principles/experience-first]]、[[principles/redesign-from-first-principles]]
