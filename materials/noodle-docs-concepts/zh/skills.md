# 技能（Skills）

扩展 Noodle 只需编写技能。代理能执行的每一种行为都是技能：调度工作、实施任务、审查代码、复盘错误。

背后的设计理念见[简介](/introduction)。

## `schedule:` 字段

frontmatter 中的 `schedule:` 字段让技能得以自主运行。Noodle 会发现所有带 `schedule:` 字段的技能，并把这些描述作为上下文喂给调度代理。调度器结合当前项目状态决定派发什么。

```yaml
---
name: schedule
description: >
  Reads .noodle/mise.json, writes .noodle/orders-next.json.
  Schedules work orders based on backlog state and session history.
schedule: >
  When orders are empty, after backlog changes,
  or when session history suggests re-evaluation
---
```

没有 `schedule:` 的技能属于通用技能，代理在需要时直接调用。

## 可调度技能 vs 通用技能

`schedule:` 字段就是分界线。

**不带** `schedule:` 的技能是**通用技能**，由代理按需主动调用。例如下面的 `commit` 技能：代理在需要提交代码时调用它，但不会自动触发。

```yaml
---
name: commit
description: >
  Create conventional commit messages following best conventions.
---
```

**带有** `schedule:` 的技能在 Noodle 主循环中自主运行。调度代理阅读 `schedule:` 的自然语言描述，对照当前条件判断是否匹配并创建订单。例如：

```yaml
# execute：有待实施工作时运行
schedule: >
  When backlog items with linked plans
  are ready for implementation

# reflect：会话完成后沉淀经验
schedule: >
  After an agent session completes

# quality：合入前审查产出
schedule: >
  After each agent session completes
```

调度器不机械解析这些字符串，而是当作自然语言判断。你可以写“当待办里有高优项时”“在会话失败之后”或“每周一”，其余交给调度代理判断。

## 技能发现

Noodle 扫描配置的搜索路径来发现技能，默认是 `.agents/skills/`。可在 `.noodle.toml` 配置更多路径：

```toml
[skills]
paths = [".agents/skills", ".claude/skills", "~/shared-skills"]
```

只有包含 `SKILL.md` 文件的目录才会被识别为技能。

### 解析顺序

按名称解析技能时，Noodle 从上到下遍历 `paths`：

1. 检查 `<path>/<name>/` 是否存在且包含 `SKILL.md`
2. 如果存在，使用该技能并停止查找
3. 否则继续检查下一个路径

先命中者胜出。若 `.agents/skills/deploy/` 与 `.claude/skills/deploy/` 同时存在，由于前者在默认路径中排在前面，会优先选用 `.agents/skills/deploy/`。

这使你可以覆盖任何内置技能：把自定义版本放到更高优先级路径，解析器就会改用它。

## 组合

技能天然支持组合。你可以在一个技能中调用另一个技能——例如希望 `review` 技能使用 `debugging` 技能，直接说明即可；目前 `Skill(name)` 是最可靠触发调用的写法。

如果希望技能按特定顺序调度，只需在 `schedule:` 字段里写明（例如说明 `review` 总跟在 `execute` 之后）。调度器如何组合技能与控制并发详见 [Scheduling > Stages](/concepts/scheduling#composition-and-concurrency)。
