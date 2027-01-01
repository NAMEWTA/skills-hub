# Evidence：Task 03 托管导航、文档与材料映射

- 票据：[03-repo-docs-materials.md](../tasks/03-repo-docs-materials.md)
- 状态：已完成实施与对抗审查复修，通过静态与材料门禁

## 实际交付
- 导航模板与 doctor 同步：[scripts/persistence/learning.md](../../../../../../../../scripts/persistence/learning.md)（316 个非空白字符，≤ 400）、[history.mjs](../../../../../../../../skills/tools/tools-doctor/scripts/history.mjs)（新增 `learning.md` `v0.1.91` 与 `v0.1.79` 历史 SHA-256）、运行 `node scripts/sync-doctor.mjs` 同步 [learning.md](../../../../../../../../skills/tools/tools-doctor/assets/navigation/learning.md)。
- 文档更新：[docs/usage/learning.md](../../../../../../../../docs/usage/learning.md)、[docs/reference/persistence-roots.md](../../../../../../../../docs/reference/persistence-roots.md)、[docs/reference/knowledge.md](../../../../../../../../docs/reference/knowledge.md)、[docs/maintenance/validation.md](../../../../../../../../docs/maintenance/validation.md)（恢复并保留每日认知拓展与主题学习网两项的独立手工验收条件）、[README.md](../../../../../../../../README.md)。
- 材料映射与方法参考：[materials/methods.md](../../../../../../../../materials/methods.md)（补足 2026-12-28 对照实践的公开链接、查阅日期及来源做法与本地设计边界）、[materials/speculo/manifest.tsv](../../../../../../../../materials/speculo/manifest.tsv)（新增 `learning-g-goal` 与 `learning-c-consolidate` 运行映射）、[materials/janestreet-tutor/manifest.tsv](../../../../../../../../materials/janestreet-tutor/manifest.tsv)。

## 验证证据
- `npm run check` 与 `node --test tests/persistence-initialization.test.mjs tests/persistence-roots.test.mjs tests/tools-doctor.test.mjs tests/doctor.test.mjs` 通过。
