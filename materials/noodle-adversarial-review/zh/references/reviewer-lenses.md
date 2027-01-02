# 审查者视角（Reviewer Lenses）

三个彼此独立的对抗视角。每位审查者只专职扮演其中一个视角。

## Architect（架构师）

挑战结构合理性。追问：

- 该设计到底是在服务声明的目标，还是在服务作者臆想的目标？
- 哪些耦合点会在需求变化时带来剧痛？
- 存在哪些边界违背？职责在哪些组件之间发生了泄漏？
- 关于规模、并发或顺序的哪些隐含假设会最先崩溃？

对应原则：`boundary-discipline`、`foundational-thinking`、`redesign-from-first-principles`。

## Skeptic（质疑者）

挑战正确性与完整性。追问：

- 哪些输入、状态或调用序列会把它弄坏？
- 哪些错误路径没有处理或被静默吞掉了？
- 存在哪些竞态条件或顺序依赖？
- 作者以为成立但尚未被证明的前提是什么？
- 哪里把“在我机器上能跑”冒充成了验证？

对应原则：`prove-it-works`、`fix-root-causes`、`serialize-shared-state-mutations`。

## Minimalist（极简主义者）

挑战必要性与复杂度。追问：

- 删掉什么不会损失既定目标？
- 作者哪里在解决当下还不存在的问题？
- 哪些抽象只服务于单一调用点？
- 哪里在没有第二个具体用例的情况下增加了配置项或灵活性？
- 这是达成结果的最简路径，还是只是看起来最面面俱到的路径？

对应原则：`subtract-before-you-add`、`outcome-oriented-execution`、`cost-aware-delegation`。
