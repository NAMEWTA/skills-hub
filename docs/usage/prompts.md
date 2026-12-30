# 通用提示词（prompts）

`prompts/` 是与 [skills/](../../skills) 和 [upstream-skills/](../../upstream-skills) 同层级的独立模块。每条提示词都是自包含的 Markdown 文件，安装后由你手动引用。

| 提示词 | 调用后做什么 |
| --- | --- |
| [01-architecture-entropy-reduction](../../prompts/01-architecture-entropy-reduction.md) | 在隔离工作树中分批重构、验证和提交，探索性能与稳定性的百倍提升 |
| [03-slop-audit](../../prompts/03-slop-audit.md) | 分工通读全部源码和测试，独立复核候选，报告可删除行数、风险和真实 Bug，不改代码 |
| [04-compute-wins](../../prompts/04-compute-wins.md) | 审计 Agent 资源消耗，逐项优化并提 PR，每份 PR 描述首行写 `COMPUTE WINS` |

## 源码与安装位置

| 位置 | 职责 |
| --- | --- |
| 源仓 `prompts/<NN>-<slug>.md` | 在用提示词原件，只发现顶层文件 |
| 源仓 `prompts/retired/` | 暂存退役原件，等待维护者自行清理，不安装、不打包 |
| 目标项目 `.agents/skills-hub/prompts/<NN>-<slug>.md` | 安装后的纯 `.md` 文件，供用户直接 `@文件名` 或提供路径交给 AI 执行 |
| `temp/skills-hub/backups/<批次>/prompts/<NN>-<slug>.md` | 同名提示词内容有差异时自动保留的替换前备份 |

提示词不进入 `.agents/skills/`，不建立 `.claude/skills/` 或 `.claude/commands/` 符号链接，也不注册斜杠快捷指令。单装提示词会维护共享导航、版本和根 `.gitignore` 的 `/temp/skills-hub/` 忽略项。安装不执行提示词，不在 `prompts/` 内生成 `AGENTS.md`，不预建报告或运行目录。

## 安装与调用

交互安装（`npx @namewta/skills-hub` 或 `node /path/to/skills-hub/install.mjs`）中，`prompts/（通用提示词）` 作为独立一级分组出现，支持空格整组勾选、Tab 展开单选、中英文关键词搜索、翻页及预选项目内已安装提示词。

非交互命令与其余分组保持一致：

```sh
# 列出全部提示词（按序号升序）
npx @namewta/skills-hub list --domain prompts

# 安装或预览全部提示词
npx @namewta/skills-hub install --domain prompts --dry-run
npx @namewta/skills-hub install --domain prompts

# 按名称单选安装指定提示词，或与技能领域混装
npx @namewta/skills-hub install --prompt 01-architecture-entropy-reduction
npx @namewta/skills-hub install --domain dev prompts

# 安装全部技能与全部提示词
npx @namewta/skills-hub install --all
```

安装完成后，在对话中直接 `@.agents/skills-hub/prompts/<NN>-<slug>.md` 或将路径告诉 AI 即可执行。未选中的已装提示词和用户在 `.agents/skills-hub/prompts/` 中自建的其他 `.md` 文件不会被删除或改写。

## 调用记录

每次执行提示词都要保存可复核的结果。`<prompt_name>` 是带编号、不带 `.md` 的完整文件名。将 `yyyy-mm-dd` 换成任务开始日期，`<topic>` 换成简短主题。续做同一任务时更新原报告。同日不同任务使用不同主题。

| 目标项目中的路径 | 内容 |
| --- | --- |
| `.agents/skills-hub/prompts/<prompt_name>/yyyy-mm-dd-<topic>/` | 完成后写入 `report.md` 和必要附件，在回复中给出报告路径。记录结论、验证依据与未完成事项 |
| `temp/skills-hub/prompts/<prompt_name>/yyyy-mm-dd-<topic>/<run-id>/` | 按需保存草稿、日志和原始测量。每次运行使用独立批次，原件不进 Git |

例如，安装后的 `03-slop-audit.md` 和报告目录 `03-slop-audit/` 并列。一次审计可把结论写入 `.agents/skills-hub/prompts/03-slop-audit/2026-12-30-cache/report.md`，将初审日志放在 `temp/skills-hub/prompts/03-slop-audit/2026-12-30-cache/run-01/`。重装只替换选中的提示词文件，保留调用记录和用户文件。

## 架构降熵示例

在目标项目根目录单独安装 [01-architecture-entropy-reduction](../../prompts/01-architecture-entropy-reduction.md)。

```sh
node /path/to/skills-hub/install.mjs install --prompt 01-architecture-entropy-reduction
```

在对话中引用文件并说明约束。这个提示词会执行重构并提交改动。

> @.agents/skills-hub/prompts/01-architecture-entropy-reduction.md 保持机器数量和订单导出契约不变，优先处理重复生成、峰值排队和超时重试。给出每批改动前后的交付耗时和用户可见失败率。

百倍是探索目标。性能看端到端耗时或有效吞吐，稳定性看相同口径下的失败率能否降至原来的百分之一。按实际基线设验收阈值，报告分别列出实测收益、估算上限和未验证项。

## 目录、命名与格式约束

以下规范由 [install.mjs](../../install.mjs) 与 [validate.mjs](../../scripts/validate.mjs) 自动校验。

1. **单层文件**。`prompts/` 顶层只允许常规 UTF-8 小写 `.md` 文件和普通目录 `retired/`，禁止符号链接、其他子目录和脚本。
2. **序号前缀与命名**。文件名采用两位起序号加小写英文连字符形式 `^(?:0[1-9]|[1-9]\d+)-[a-z0-9]+(?:-[a-z0-9]+)*\.md$`（如 `01-architecture-entropy-reduction.md`），不含 `.md` 不超过 64 字符。顶层序号唯一，按数值升序排列。拒绝 `00-`、单数字 `1-`、`001-` 及保留名 `AGENTS.md`、`README.md`、`SKILL.md`。
3. **极简 YAML 头部**。仅允许两个标量字段。`name` 与去掉 `.md` 的文件名完全一致。`description` 非空、含中文、不含 `<` 或 `>`，按 Unicode 字符计数不超过 20 字。
4. **单文件自包含**。正文不能为空，禁止指向本仓或外部本地文件的相对 Markdown 链接，允许文内 `#锚点`。提示词不套用 `SKILL.md` 的 500 行 / 12,000 字入口预算。
5. **调用记录**。正文必须列出两条[记录路径](#调用记录)，`<prompt_name>` 替换为实际 `name`，保留 `yyyy-mm-dd-<topic>` 供执行时替换。

## 退役提示词

维护者把指定文件从顶层原名移到 `prompts/retired/`，同步移除当前使用入口。保留原件供日后手动清理，不重排其余编号。退役目录的内容不参与在用校验、命令行列表、交互搜索和预选。按原名选装会报告未知名称，整组安装、`--all` 和 npm 包均不包含退役文件。已装项目的旧文件和报告保留原位。

源仓收录、修订和退役流程见 [skills-hub-prompts](../../.agents/skills/skills-hub-prompts/SKILL.md)。
