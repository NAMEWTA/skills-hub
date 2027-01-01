# 现状与证据边界

2027-01-01 核对工作区 `main@6f52ff6a`。相关技能和测试与 [v0.1.105 发布提交](https://github.com/NAMEWTA/skills-hub/commit/b2cc8c6e09fe731aace5ffd22627e46c69217c64) 内容一致。以下技能与源码链接固定到实施前的版本。当前结果见[实施计划](plan.md)中各项验收。

## 教学案例仍会进入执行指令

上一版[明确保留了部分历史教学内容](../../archive/changes/implemented/refactor_2027-01-01-skills-generalize-refine/spec.md#范围之外)。当时的[核查口径](../../archive/changes/implemented/refactor_2027-01-01-skills-generalize-refine/evidences/01-generalize-methods.md)侧重当轮引入的订单、组织切换和混版回执。扩大到实际阅读路径后，出现三类差异。

| 观察 | 会改变什么判断 | 本轮要保留的能力 |
| --- | --- | --- |
| [行为验证](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-guardrails/references/behavior-tests.md#让检查区分失败和合法行为)仍引用结账练习，正文包含购物车和扣款。[测试先行](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-tdd/references/tdd-method.md#什么是好测试)继续引向[教学代码](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-tdd/references/behavior-tests.md)和[替身教程](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-tdd/references/test-doubles.md) | 模型可能照搬支付客户端、用户表或特定断言库，误把调用过一次当作效果只发生一次 | 区分调用意图和实际副作用，从独立依据推导期望，通过公开边界取证 |
| [规格方法](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-spec/references/specification-method.md#用反例核对验收)和[开发剧本](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/tools/tools-playbook/assets/examples/development.md)用固定行号和财务流程讲取舍，[接手示范](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-plan/references/task-examples.md)含假想项目的路径和命令 | 用户没有指定的写入策略、命令和目录可能变成默认要求 | 让验收能区分两个结果，保留部分成功、整批拒绝与实际已授权操作的差别 |
| [检查方法](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/ops/ops-inspect/references/inspection-method.md)开头仍有具体项目、依赖和时间窗。部署核验段已经通用化 | 收到局部核验请求却扩大目标或时间 | 按目标、环境、版本、路径和时间判定已证、未知与不可外推的范围 |

关键词只能发现候选。例如 `git checkout` 是实际 Git 操作。[外部依赖约束](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-architecture/references/dependency-design.md)中的禁止真实扣款或发出通知是安全限制。两者都不能因词表命中而丢失。

## 触发条件存在差异

[完整复核方法](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-review/references/plan-cross-review.md)包含难回退操作。[审查入口](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-review/SKILL.md)、[规划](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-plan/SKILL.md)、[实施](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-build/SKILL.md)、[测试先行](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-tdd/SKILL.md)与[工作流](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-workflow/SKILL.md)的主要触发句没有同样明确地列出这一条件。审查入口还把“跨模块迁移”简写为“迁移”。这可能漏掉单模块难回退任务，也可能让单模块可逆迁移多走审核。现已证实文字有差异，尚未测出模型实际漏审或过度升级的频率。

[图示方法](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-architecture/references/reviewable-design.md)单列写入归属和异步冲突，部分调用者只写“跨边界”。[测试选择方法](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-guardrails/references/behavior-tests.md#先选择能看见错误的边界)与 TDD、构建及验证入口仍有相似说明。单装时仍需必要提醒。要消除的是多处各自定义条件、例外和通过标准，不能把必要的导航一起删掉。

### 怎样复算文字基线

取 `git diff --name-only v0.1.104 v0.1.105 -- skills` 中的 Markdown，排除动效组件使用指南，得到 26 份，共 71,916 个非空白字符。其中 8 个入口共 31,270 个字符。沿直接教学链接补入计划任务示范、TDD 主方法和替身教程，固定得到 29 份共 77,168 个字符。该口径含元数据，按 Unicode 码点排除空白，区别于[入口预算](../../../../../docs/maintenance/skill-quality.md)。拆分或合并后跟踪相同职责的承接内容，不能靠改名或转移章节制造下降。

这些数字只描述文档体量。实施时对比同一任务实际要求读取的不同正文及重复读取次数。实际上下文用量还受宿主和模型影响。未采集真实用量时，不承诺 Token 降幅。

## 同一版画廊的四次运行

已只读核对四份已上传制品中的 `ui-motion/browser/summary.json`。四次均为 Linux、Node.js 22.14.0、Playwright 1.57.0、浏览器 159.0.8154.112。四份摘要中外部请求、错误响应、控制台和页面错误均为空。失败记录的错误均为 `net::ERR_ABORTED`。

| 入口与运行 | 制品编号 | 记录到的检查数 | 失败的本地脚本 |
| --- | --- | --- | --- |
| [main 独立验证](https://github.com/NAMEWTA/skills-hub/actions/runs/53081938387) | 18378327872 | 56 | like-burst、claim-burst |
| [标签发布验证](https://github.com/NAMEWTA/skills-hub/actions/runs/53081938382) | 18378767529 | 56 | 以上两项及 sunrise-time-picker |
| [main 发布验证](https://github.com/NAMEWTA/skills-hub/actions/runs/53081938401) | 18377583905 | 57 | 无 |
| [标签独立验证](https://github.com/NAMEWTA/skills-hub/actions/runs/53081938286) | 18378976900 | 57 | 无 |

四次都跑完了进度胶囊的四组检查。失败发生在[整套网络断言](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/tests/browser/ui-motion.mjs#L1509)处，不能据此把请求取消归因给最后一个用例。这四次也不足以估计日常失败概率。[既往故障记录](../../notes/errors/ui-validation.md#浏览器断言通过后仍有请求中止)显示旧版也有相同信号。

### 首个可证伪的假设

三个被取消的脚本恰好属于[画廊默认排序的前三个组件](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-ui-motion/assets/gallery/gallery.js#L245)。搜索会重建列表并清除旧 iframe，滚动和缩放也能触发卸载。[画廊首次渲染](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/skills/dev/dev-ui-motion/assets/gallery/gallery.js#L319)同步检查可见范围并挂载预览。[公共加载方法](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/tests/browser/ui-motion.mjs#L54)在离开画廊时检查现存 iframe，进入时先等 `page.goto()` 返回，再等字体。[一条旅程](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/tests/browser/half-second-actions.mjs#L11)进入后直接搜索，[另一条](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/tests/browser/agent-progress-pill.mjs#L50)先检查预览就绪。只检查“没有未就绪帧”在零帧时也可能成立。

[公共观测入口](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/tests/browser/visual-refinement.mjs#L60)记录失败请求的地址和错误，缺少触发动作、页面、帧代次及卸载顺序。先核对导航返回、脚本完成与操作顺序。如果对应请求在第一次搜索前已经完成，就排除首次搜索对该请求的影响。继续查后续重绘、视口卸载、页面导航、组件初始化或资源缺失。现有证据无法判定是哪一种，也不能证明用户实际看到故障。

另有一处可独立核对的风险。[整套断言](https://github.com/NAMEWTA/skills-hub/blob/6f52ff6ac237c7779e89f9957243c0e318b08395/tests/browser/ui-motion.mjs#L1509)在关闭浏览器前执行，摘要在关闭后写入。迟到错误可能使进程结果和摘要不一致，关闭抛错还可能阻止保存。本轮两次观察到的失败在断言时已存在，需与收尾阶段的风险分别验证。
