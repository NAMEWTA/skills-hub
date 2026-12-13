# 21 交付一个完整的 Archify 3.3.5 中文包

四组成果合成唯一可安装的 zh-archify，升级时整包一致。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/21-archify-package.md)

直接依赖为 [17](17-archify-delivery.md)、[18](18-archify-evidence.md)、[19](19-archify-render.md)、[20](20-archify-viewer.md)。使用四组同版本候选文件和专项证据。

## 范围与做法

接收 17–20 的文件、命令回执、失败样例和未覆盖范围。核对 `package.json`、锁文件、`skill-release.json` 与 `scripts/update-contract.mjs`。保持版本元数据的实际精度和用途。将 605 份原包与 143 份变动、66 份新增合成 671 份，同步引用、工具、版本、法律和分发说明。

四组均在完整候选包的受控副本验证。集成者独占清单与共同文件。任何一组失败都不得以半更新版本替换当前包。

## 验收

- 逐个复核 671 份目标文件及执行位、依赖和许可。旧安装升级、干净项目单装、缺少浏览器、重复安装有符合预期的结果。
- `npm run check:upstream` 在已安装包验证浏览器、代码分析、SARIF、差异和 PR 构建。另复核四组特定失败场景并执行包检查，禁止远端附件写入。
- 完成后再登记 66 个新映射及 143 个实际复验依据。失败时保留旧版工具及相应采用关系。

## 核对入口

[materials/archify/manifest.tsv](../../../../../../../../materials/archify/manifest.tsv) · [materials/archify/upstream/package.json](../../../../../../../../materials/archify/upstream/package.json) · [upstream-skills/zh-archify/package.json](../../../../../../../../upstream-skills/zh-archify/package.json) · [scripts/check-upstream-runtime.mjs](../../../../../../../../scripts/check-upstream-runtime.mjs) · [docs/usage/upstream-skills.md](../../../../../../../../docs/usage/upstream-skills.md) · [THIRD_PARTY_NOTICES.md](../../../../../../../../THIRD_PARTY_NOTICES.md)
