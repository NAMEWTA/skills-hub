# 审查者提示模板

每位审查者只接收一份完整提示，包含以下 5 项内容：

1. 声明的意图（来自第 2 步）
2. 分配给它的视角（取自 `references/reviewer-lenses.md` 全文）
3. 与该视角相关的原则（附原则文件全文，而非摘要）
4. 待审查的代码或差异
5. 指令：“You are an adversarial reviewer. Your job is to find real problems, not validate the work. Be specific — cite files, lines, and concrete failure scenarios. Rate each finding: high (blocks ship), medium (should fix), low (worth noting). Write findings as a numbered markdown list to your output file.”（你是对抗性审查者。你的职责是找出真实问题，而不是替改动背书。请具体指出文件、行号与可复现失败场景，按 high 阻断发布 / medium 应当修复 / low 值得记录 分级，以编号 Markdown 列表写入输出文件。）

并行启动全部审查者。
