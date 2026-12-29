# 通用提示词（prompts）

`prompts/` 是与 [skills/](../../skills) 和 [upstream-skills/](../../upstream-skills) 同层级的独立模块，用于存放不属于技能包的常用或精选通用提示词。每条提示词都是一个单文件、自包含的 Markdown 文档。

## 源码与安装位置

| 位置 | 职责 |
| --- | --- |
| 源仓 `prompts/<NN>-<slug>.md` | 独立通用提示词原件，单层扁平存放 |
| 目标项目 `.agents/skills-hub/prompts/<NN>-<slug>.md` | 安装后的纯 `.md` 文件，供用户直接 `@文件名` 或提供路径交给 AI 执行 |
| `temp/skills-hub/backups/<批次>/prompts/<NN>-<slug>.md` | 同名提示词内容有差异时自动保留的替换前备份 |

提示词不是技能：不进入 `.agents/skills/`，不建立 `.claude/skills/` 或 `.claude/commands/` 符号链接，也不注册斜杠快捷指令。目标项目的 `.agents/skills-hub/prompts/` 内不生成 `AGENTS.md`；仅安装提示词且未触发覆盖备份时，不创建 `temp/`，也不修改 `.gitignore`。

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

## 目录、命名与格式约束

以下规范由 [install.mjs](../../install.mjs) 与 [validate.mjs](../../scripts/validate.mjs) 自动校验：

1. **单层纯 `.md` 文件**：`prompts/` 必须为常规目录，只允许直接存放常规 UTF-8 编码的小写 `.md` 文件；禁止子目录、符号链接、脚本与其他文件类型。
2. **序号前缀与命名**：文件名必须采用两位起序号加小写英文连字符形式 `^(?:0[1-9]|[1-9]\d+)-[a-z0-9]+(?:-[a-z0-9]+)*\.md$`（如 `01-architecture-entropy-reduction.md`），不含 `.md` 不超过 64 字符。前缀序号全目录唯一，按数值升序排列；拒绝 `00-`、单数字 `1-`、`001-` 及保留名 `AGENTS.md`、`README.md`、`SKILL.md`。
3. **极简 YAML Frontmatter**：仅允许 `name` 和 `description` 两个标量字段：
   - `name` 必须与去 `.md` 的文件名完全一致；
   - `description` 必须为非空中文、不含 `<` / `>`，且**严格控制在 20 个字以内**（按 Unicode 字符数计数）。
4. **单文件自包含**：正文不能为空，且**禁止包含指向本仓或外部本地文件的相对 Markdown 链接**（允许文内 `#锚点`），确保复制到任意项目后独立可用。提示词不套用 `SKILL.md` 的 500 行 / 12,000 字入口预算。

在 `skills-hub` 源仓新增或修订提示词时，使用本仓专用技能 [skills-hub-prompts](../../.agents/skills/skills-hub-prompts/SKILL.md) 执行查重、顺延编号、字数核对与检查。
