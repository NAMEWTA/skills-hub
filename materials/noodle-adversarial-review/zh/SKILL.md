---
name: adversarial-review
description: >-
  采用跨模型方式的对抗性代码审查。在相反模型的客户端上启动审查者（Claude 调用 Codex，Codex 调用 Claude），从不同批判视角质疑改动，交付包含发现清单与负责人裁决的综合结论。触发词：“adversarial review”。
schedule: "当执行会话产出较大差异（200+ 行）、完成计划阶段或完成规划会话之后"
---

# Adversarial Review

在**相反模型**上启动审查者挑战当前工作。审查者依据 `brain` 原则从不同视角发起质询。交付物是一份综合裁决——**切勿**直接改动代码。

**硬性约束**：审查者必须经由相反模型的 CLI（`codex exec` 或 `claude -p`）运行。**切勿**使用子代理（subagents）、Agent 工具或任何内部委派机制充当审查者——它们运行在*你自己同一个模型*上，会违背对抗审查的目的。

## 第 1 步——加载原则

读取 `brain/principles.md`。跟随其中的每一条 `[[wikilink]]` 并阅读每个链接的原则文件。这些原则决定审查者的判断标准。

## 第 2 步——确定范围与意图

从上下文（近期差异、引用的计划、用户消息）识别审查对象。

明确**意图**——作者到底想实现什么。这一点至关重要：审查者挑战的是这项工作*是否很好地达成了该意图*，而不是推翻意图本身。在继续之前先显式写明意图。

评估变更规模：

| 规模 | 阈值 | 审查者 |
|------|-----------|-----------|
| Small | < 50 行，1–2 个文件 | 1（Skeptic） |
| Medium | 50–200 行，3–5 个文件 | 2（Skeptic + Architect） |
| Large | 200+ 行或 5+ 个文件 | 3（Skeptic + Architect + Minimalist） |

各视角定义见 `references/reviewer-lenses.md`。

## 第 3 步——识别自身模型并启动审查者

创建临时目录存放审查者输出：

```sh
REVIEW_DIR=$(mktemp -d /tmp/adversarial-review.XXXXXX)
```

判断你当前所用的模型，然后在相反模型上启动审查者：

**如果你是 Claude**——通过 `codex exec` 启动 Codex 审查者：

```sh
codex exec --skip-git-repo-check -o "$REVIEW_DIR/skeptic.md" "prompt" 2>/dev/null
```

仅当审查者确实需要运行测试时才加 `--profile edit`，默认只读。
使用 `run_in_background: true` 启动，并通过 `TaskOutput`（`block: true, timeout: 600000`）等待完成。

**如果你是 Codex**——通过 `claude` CLI 启动 Claude 审查者：

```sh
claude -p "prompt" > "$REVIEW_DIR/skeptic.md" 2>/dev/null
```

使用 `run_in_background: true` 启动。

以视角命名每个输出文件：`skeptic.md`、`architect.md`、`minimalist.md`。

使用 `references/reviewer-prompt.md` 中的模板为每位审查者构造提示。

## 第 4 步——核实并汇总裁决

读取审查输出前，先记录所使用的 CLI 并确认输出文件存在：

```sh
echo "reviewer_cli=codex|claude"
ls "$REVIEW_DIR"/*.md
```

若任一输出文件缺失或为空，必须在裁决中标明该失败——切勿悄悄跳过某位审查者。

从 `$REVIEW_DIR/` 读取每位审查者的输出文件，对重叠发现去重。
按 `references/verdict-format.md` 中的格式产出单一综合裁决。

## 第 5 步——给出负责人裁决

汇总审查者意见后，运用你自己的判断。以既定意图与 `brain` 原则为框架，逐条说明哪些发现应采纳、哪些应驳回，以及原因。对抗审查者天生偏严苛，并非每条意见都值得行动；应明确指出误报、越界建议以及把风格偏好当实质问题的条款。

在裁决末尾附上 Lead Judgment 节（见 `references/verdict-format.md`）。
