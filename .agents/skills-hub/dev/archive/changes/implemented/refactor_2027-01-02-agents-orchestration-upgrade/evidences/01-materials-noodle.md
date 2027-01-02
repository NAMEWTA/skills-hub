# 01 在 materials/ 规范收录并翻译跟踪 poteto/noodle 验收报告

- 对应票据：[01-materials-noodle.md](../tasks/01-materials-noodle.md)
- 执行时间：2027-01-02
- 固定来源：`https://github.com/poteto/noodle.git`，`ref: main`，`revision: 82d2921c52370f23f29086de81ccfb600939c037`（MIT, Copyright (c) 2026 Lauren Tan）

## 实际交付

1. 通过 Git 对象提取并落地 6 个纯 MIT 核心编排来源单元（共 36 份纯 Markdown 文件，零符号链接、零无关第三方技能）至 `materials/noodle-{schedule,execute,quality,adversarial-review,docs-concepts,principles}/upstream/`。
2. 逐文件完成全部 36 份忠实中文对照，落盘至各单元 `zh/`，并生成 6 份 `manifest.tsv`（本票按约定将 `runtime_paths` 与 `runtime_reviewed_blob` 留空，待 02–04 落地后由 05 核实回填）。
3. 在 `materials/manifest.tsv` 登记 6 行来源单元；原字节保存 `82d2921c:LICENSE` 至 `licenses/noodle-MIT.txt`（1,067 字节，SHA-256 `bc957ca6bee02792566a1a028d105e02e247c6e77cf057061674273da77b200e`）；同步更新 `materials/README.md` 与 `THIRD_PARTY_NOTICES.md`。

## 验证结果

| 命令 / 检查 | 退出码 | 实际结果 |
| --- | --- | --- |
| `node scripts/validate-materials.mjs` | 0 | `Checked 33 projects, 2762 source files` 全部通过（较基线新增 6 项目、36 文件） |
| 离线本地 Git 对象树 `checkSourceTree` + `licenses/noodle-MIT.txt` 逐字节校验 | 0 | 6 棵 `noodle-*` 树全部 36 个 blob/mode/字节及 `LICENSE` 与提交 `82d2921c` 完全一致 |
| `node --test tests/materials.test.mjs tests/materials-sync.test.mjs` | 0 | 81 passed, 0 failed, 5 skipped（Windows 符号链接创建权限跳过） |
| `node scripts/sync-materials.mjs --project noodle-schedule --dry-run` | 0 | 无差异，`## Outstanding work` 为 `None.` |
| `node scripts/validate.mjs` | 0 | `Checked 95 skills, 3 prompts, 1202 Markdown files, 3681 local links` 全通过，无出处泄露或死链 |

## 遗留与边界

- 6 个 `noodle-*` 子清单的 `runtime_paths` 与 `runtime_reviewed_blob` 将在 02–04 完成运行包升级后，由 [05](../tasks/05-materials-runtime-mapping.md) 逐文件核实回填。
