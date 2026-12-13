# 09 探索选择和同版证据交接

[原票](../tasks/09-prototype.md) · 以 main 的 `0a62643` 为起点，在当前工作树核对。Windows、Node.js v24.21.0。运行原件位于本机 `temp/dev/opt-domain/`。

[探索路由](../../../../../../../../skills/dev/dev-prototype/references/prototype-method.md)按未决问题选择已有的两份制作参考。[地图](../../../../../../../../skills/dev/dev-plan/references/uncertainty-map.md)保留问题、资产版本、真人反馈和未决项。对照 Speculo 的 tickets 旧映射，核实[票据](../../../../../../../../skills/dev/dev-plan/references/plan-template.md)、[计划复查](../../../../../../../../skills/dev/dev-plan/references/plan-review.md)和[中断接续](../../../../../../../../skills/dev/dev-plan/references/local-work-records.md)，保留同名报告、直接依赖与整体集成要求。

## 路径和验收

- 手工按入口选路。“失败后再次点击重试会重复提交吗”进入逻辑演练，关注失败、重试和结果状态。“详情页并栏还是上下排列”进入 UI 变体比较。讨论偏好 B 不足以确认最终体验，影响该选择的实施仍待确认。
- `node temp/dev/opt-domain/cases.mjs 09` 在隔离目录调用指纹工具及其 CLI。替换详情页的 `detail.css` 后，目录指纹从 `fca65077` 开头变成 `826d8ce8` 开头，旧版本核对返回 0，新版本对旧指纹返回 1。逐文件对照定位到该样式，夹具仅详情页引用它，需复核详情失败态。总览页及其依赖没有变化。真实项目有共享样式时还须沿引用检查其他状态。
- 接手副本从第 2 张票沿链接读到共 6 个文件，包括前置票、设计章节、反馈、HTML 和 CSS。重新计算旧版指纹一致，未生成空报告。见 `09.log`。
- `node --test --test-concurrency=1 tests/prototype-fingerprint.test.mjs` 7 过、1 跳。目录联接已验证，Windows 文件符号链接不可创建，特殊文件测试跳过。见 `prototype-fingerprint.log`。

本票验证选择与交接，不包含产品浏览器验收或真实用户确认。
