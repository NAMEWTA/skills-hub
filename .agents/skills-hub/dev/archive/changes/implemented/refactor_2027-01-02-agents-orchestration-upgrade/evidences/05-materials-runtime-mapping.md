# 05 回填 Noodle 材料运行映射并更新 materials/methods.md 验收报告

- 对应票据：[05-materials-runtime-mapping.md](../tasks/05-materials-runtime-mapping.md)
- 执行时间：2027-01-02

## 实际交付

1. 逐文件核实 6 个 `materials/noodle-*/manifest.tsv`（共 36 份文件），为真实采纳落地至 `skills/agents/` 的 21 份文件回填准确 `runtime_paths`、`runtime_reviewed_blob`（等于当前 `source_git_blob`）与本地适配理由；其余 15 份未采用或仅背景对照文件保持 `runtime_paths` 与 `runtime_reviewed_blob` 为空并写明拒绝/暂缓原因。
2. 更新 [materials/methods.md](../../../../../../../../materials/methods.md) 顶部跟踪表与“从技能选择到会话派遣”章节，改指 6 份正式子清单并记录本轮结合真实项目多波次实测后的采用与拒绝取舍（同时保留同日其他变更对 `materials/methods.md` 的编辑）。

## 验证结果

| 命令 / 检查 | 退出码 | 实际结果 |
| --- | --- | --- |
| `node scripts/validate-materials.mjs` | 0 | 33 projects、2762 source files 全部通过，运行路径与 `runtime_reviewed_blob` 合法 |
| `scripts/materials-manifest.mjs` 反向查询与未采用反例检查 | 0 | 8 个核心 `skills/agents/` 文件均准确反向定位到对应 `noodle-*` 条目；`brain.md`、`experience-first.md` 等未采用文件保持映射为空 |
| `node scripts/validate.mjs` | 0 | 3703 条本地链接全部通过，零死链 |
| `node --test tests/materials.test.mjs` | 0 | 63 passed, 0 failed, 5 skipped（Windows 符号链接权限跳过） |
