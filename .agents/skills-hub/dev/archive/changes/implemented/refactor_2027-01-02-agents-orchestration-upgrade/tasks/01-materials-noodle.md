# 01 在 materials/ 规范收录并翻译跟踪 poteto/noodle

规格：[S1 `materials/` 规范跟踪 `poteto/noodle`](../spec.md#s1-materials-规范跟踪-potetonoodle)；范围与粒度决定见 [D4](../decisions.md#d4-potetonoodle-在-materials-的跟踪粒度)，6 单元清单见 [design.md 第 5 节](../design.md#5-materials-跟踪-potetonoodle-方案)。
共享上下文：[spec.md](../spec.md)、[design.md](../design.md) 与 [materials/README.md](../../../../../../../../materials/README.md)。
影响关系：为 `materials/` 新增 6 个固定提交来源单元（合计 36 份纯 Markdown 文件），同步维护 `licenses/noodle-MIT.txt`、`THIRD_PARTY_NOTICES.md`、`materials/README.md`；运行路径映射 `runtime_paths` 与 `runtime_reviewed_blob` 待 02–04 落地后在 [05](05-materials-runtime-mapping.md) 逐文件核实回填。
交付：6 个完整通过本地校验的 `materials/noodle-*/` 来源快照与忠实中文对照，附 MIT 许可原文与第三方声明登记。
直接依赖：无。
边界：仅写入 `materials/manifest.tsv`、`materials/noodle-*/`、`materials/README.md`、`licenses/noodle-MIT.txt`、`THIRD_PARTY_NOTICES.md`（以及如需将 `noodle-MIT.txt` 加入共享许可检查清单时同步 `install.mjs` 的 `licenseBundleFiles`）。不改动 `skills/agents/` 运行包正文，不执行任何上游脚本或依赖安装，不收录 `.claude/*` 符号链接或无关第三方技能。
可选导航：以 `ae22945e` 为基线，核对 [scripts/validate-materials.mjs](../../../../../../../../scripts/validate-materials.mjs)、[scripts/sync-materials.mjs](../../../../../../../../scripts/sync-materials.mjs) 与 [materials/manifest.tsv](../../../../../../../../materials/manifest.tsv)。

## 实施要点

1. 从 `https://github.com/poteto/noodle.git` 固定提交 `82d2921c52370f23f29086de81ccfb600939c037` 通过 Git 对象提取 6 个纯 MIT 子目录，保持原路径、原字节与 Git mode：
   - `noodle-schedule` ← `.agents/skills/schedule`（4 份）
   - `noodle-execute` ← `.agents/skills/execute`（3 份）
   - `noodle-quality` ← `.agents/skills/quality`（2 份）
   - `noodle-adversarial-review` ← `.agents/skills/adversarial-review`（4 份）
   - `noodle-docs-concepts` ← `docs/concepts`（7 份）
   - `noodle-principles` ← `brain/principles`（16 份）
2. 逐文件完成忠实中文对照存入各单元 `zh/<path>`：保留全部结构、步骤、表格、数值、代码、例子与反例；翻译只作对照，不混入本仓适配或裁剪。
3. 生成 6 份 `materials/noodle-*/manifest.tsv`：准确填写 `path`、`kind`（`document`）、`language`（`en`）、`source_git_mode`、`source_git_blob`、`upstream_sha256`、`zh_path`、`zh_sha256`；本票先将 `runtime_paths` 与 `runtime_reviewed_blob` 留空，在 `adaptation` 写清每份文件的原文核心要点及拟评估去向（后续由 05 核实回填实际运行路径）。
4. 将 `82d2921c:LICENSE` 按原字节写入 `licenses/noodle-MIT.txt`，更新 `THIRD_PARTY_NOTICES.md` 的“已收录来源”表与 `materials/README.md` 的“来源单元”表。
5. 核对 `materials/manifest.tsv` 6 行元数据与项目清单路径完全一致，并确认 `sync-materials.mjs --project noodle-schedule --dry-run` 等命令可正常解析所选单元。

## 验收

- [x] `node scripts/validate-materials.mjs` 退出 `0`，报告新增 6 个项目与 36 个文件，无缺失、摘要不符、blob 不符、未译副本或符号链接错误。
- [x] 使用隔离本地 bare Git 对象库调用 `checkSourceTree`（`scripts/validate-materials.mjs` 导出函数）逐一核验 6 个 `noodle-*` 单元，与提交 `82d2921c52370f23f29086de81ccfb600939c037` 的对应子树逐文件、逐字节、逐 mode 完全一致。
- [x] `node --test tests/materials.test.mjs tests/materials-sync.test.mjs` 退出 `0`。
- [x] 抽查 `licenses/noodle-MIT.txt` 字节与 `82d2921c:LICENSE` 完全相等，`THIRD_PARTY_NOTICES.md` 与 `materials/README.md` 全部新增链接通过 `node scripts/validate.mjs`。
- [x] 反例检查：确认 6 个单元中不含 `.claude/*` 符号链接，不含 `react-best-practices`/`skill-creator`/`frontend-design` 等无关第三方技能；临时把任一 `zh/` 文件替换成英文原件时 `validate-materials.mjs` 退出 `1`（复验后恢复）。

## 验证入口

- 仓库根运行：`node scripts/validate-materials.mjs`、`node scripts/validate.mjs`、`node --test tests/materials.test.mjs tests/materials-sync.test.mjs`。
- 联网可用时另运行：`node scripts/sync-materials.mjs --project noodle-schedule --dry-run` 核对同步链路无报错；离线环境则记录未运行远端 dry-run 的边界。
