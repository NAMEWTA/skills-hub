# Task 03：同步托管导航、文档与材料映射

- 依赖：`01-scripts-core`, `02-skill-docs-assets`
- 规格依据：[spec.md](../spec.md) 第 6 节

## 交付文件
- `scripts/persistence/learning.md`（≤ 400 非空白字符，反映 `learning-tutor` 支持随问随学与纵横学习网）
- `skills/tools/tools-doctor/scripts/history.mjs`（补充 `learning.md` 历史版本 SHA-256）
- `skills/tools/tools-doctor/assets/navigation/learning.md`（通过 `node scripts/sync-doctor.mjs` 同步）
- `docs/usage/learning.md`
- `docs/reference/persistence-roots.md`
- `docs/reference/knowledge.md`
- `docs/maintenance/validation.md`
- `README.md`
- `materials/methods.md`（记录本轮吸收的前沿实践、研究来源、取舍与限制）
- `materials/speculo/manifest.tsv`（为 `learning-g-goal/SKILL.md` 与 `learning-c-consolidate/SKILL.md` 补充 `runtime_paths`、`runtime_reviewed_blob` 与 `adaptation`，并核对原有行）
- `materials/janestreet-tutor/manifest.tsv`（更新 `adaptation` 反映当前核对后的掌握度防重与学习网协作）

## 验证
- 运行 `node scripts/check.mjs` 与 `node --test tests/tools-doctor.test.mjs tests/persistence-initialization.test.mjs tests/doctor.test.mjs`。
