---
name: skills-hub-prompts
description: 仅在 skills-hub 源仓维护 prompts/ 通用提示词库。收到“把这段提示词收进 prompts”“新增/整理/优化通用提示词”“检查 prompts 编号和规范”时使用。编写项目技能由 dev-skill-authoring 负责，临时改写单条提示词由 dev-sharpen 负责。
---

# 维护通用提示词库（prompts/）

只用于 `skills-hub` 源仓。动手前确认当前工作目录存在根目录的 `prompts/`、`install.mjs` 和 `scripts/validate.mjs`。不在目标用户项目中启用，也不把本技能复制到 `skills/` 对外分发。

`prompts/` 存放不属于 skill 的独立通用提示词。**每条提示词必须是一个独立的单层 `.md` 文件**，安装到目标项目的 `.agents/skills-hub/prompts/` 后由用户直接 `@文件名` 或提供路径调用，不建软链、不注册快捷指令。

## 新增或修订流程

1. **盘点与查重。** 扫描 `prompts/*.md`，核对已有编号和主题。若已有同主题提示词，先说明重叠点并确认是原地修订还是另编新号；仅查看现状或检查规范时只读执行。
2. **分配序号与命名。** 按[编写与校验规则](references/authoring-rules.md)选取下一个连续两位序号（`max + 1`，两位补零，如 `01`、`02`、`03`），搭配简洁的小写英文连字符 slug，组成 `prompts/<NN>-<slug>.md`（不含 `.md` 不超过 64 字符，禁止重复序号及 `AGENTS`/`README`/`SKILL` 保留名）。
3. **套用极简头部。** 按[标准提示词模板](assets/prompt-template.md)只写 `name` 和 `description` 两个标量字段：
   - `name` 与去掉 `.md` 的文件名完全一致；
   - `description` 必须是简洁中文，**严格控制在 20 个字以内**（按 Unicode 字符数计数，不含 `<`、`>`），写完逐字复核。
4. **整理自包含正文。** 保留用户原指令的完整意图、约束和执行流程，不套用 `SKILL.md` 的 500 行 / 12,000 字入口预算去删减正文。消除任何指向本仓其他文件的本地相对链接（保留文内 `#锚点`），确保单文件落盘到任意目标项目后独立可用。
5. **机检与抽检。** 落盘后运行：
   ```sh
   node scripts/validate.mjs
   npm run check
   ```
   确认序号唯一性、命名、20 字上限、UTF-8 与自包含链接全部通过。涉及安装行为或首次变更时，另在隔离临时目录用 `node install.mjs install --domain prompts --dry-run` 核对落盘计划。
6. **按授权收尾。** 交付新增或修改的提示词路径、编号、字数核对与检查结果。不擅自执行 `commit`、`push` 或发版；用户要求发布时交回 `skills-hub-release`。
