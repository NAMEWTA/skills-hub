# 01 同步 15 棵材料树并保护已安装版本

15 棵选定树覆盖范围、提交、中文对照和逐文件影响均可追溯。

[规格 S1、S2](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · [本轮结果](../evidences/01-materials.md)

本项没有直接依赖。以本次请求和同步前工作树为准。

## 范围与做法

按父清单分别准备和应用相同选择。锁定同一 SHA。核对前后 Git 树、语言、翻译、许可和原运行文件。以新基线重新准备遇到并发改动的清单。没有变化的单元验证等价即可。

将最新 Dashboard 材料和已采用包分别核验，保留旧版逐文件及整体身份保护。更新受影响的来源说明。

## 验收

- 从 13 个远端取得 15 棵树，原件与 Git 对象逐一相同。新增、修改、删除、移动和执行位分别计数。
- 更新译文和清单后运行 `npm run check`、材料与仪表盘专项、`npm run check:full`、`npm run check:package`。比较同机未改动基线，分别记失败和跳过。
- 证明没有用新来源覆盖运行包或未审先记。

## 核对入口

[materials/manifest.tsv](../../../../../../../../materials/manifest.tsv) · [materials/README.md](../../../../../../../../materials/README.md) · [scripts/sync-materials.mjs](../../../../../../../../scripts/sync-materials.mjs) · [scripts/validate-materials.mjs](../../../../../../../../scripts/validate-materials.mjs) · [tests/dashboard-upstream.test.mjs](../../../../../../../../tests/dashboard-upstream.test.mjs) · [THIRD_PARTY_NOTICES.md](../../../../../../../../THIRD_PARTY_NOTICES.md)
