# 02 独立中文包验收

2026-12-03，从实际的四个安装入口和包内 CLI 核对 [02 票](../tasks/02-independent-zh.md)。858 份来源文件均有当前运行映射，101 份源文件的内容或路径集合在本轮发生变化。另保留 Archify 运行包既有的一份 OASIS SARIF 法律附件。[第三方归属](../../../../../../../../THIRD_PARTY_NOTICES.md)

| 运行包 | 固定来源与实际结果 |
| --- | --- |
| [zh-archify](../../../../../../../../upstream-skills/zh-archify/SKILL.md) | `3dccf8168`，3.3.4。605 个源文件中 67 改、4 新增。6 份发生变化的说明逐段补译。核对安装名、中文更新入口、讲解页模式、命令及法律文件 |
| [zh-modern-web-guidance](../../../../../../../../upstream-skills/zh-modern-web-guidance/SKILL.md) | `9eb7c2884`，共 215 份。27 改、3 新增。搜索参数为 `--skill-version 2026_11_26-0b45137d`，保留 `modern-web-guidance` CLI 的真实名称及本地指南 ID |
| [zh-chrome-extensions](../../../../../../../../upstream-skills/zh-chrome-extensions/SKILL.md) | 同一 Google 提交下，24 个源文件的模式与 blob 均与前版相同，中文运行映射相符 |
| [zh-dashboard-design](../../../../../../../../upstream-skills/zh-dashboard-design/SKILL.md) | `57f966888`。核对 1 份入口、13 份参考、运行身份及署名适配。固定来源的根 MIT 许可与集中副本相符 |

## 用户路径

- **Archify。** `npm run check:upstream` 在已安装中文包上通过 doctor、中文图表、完整 finalize 和真实浏览器检查，也通过代码分析、SARIF 导入、固定提交比较、架构漂移及本地 PR 图包构建。另建隔离仓库对同一任务先后两次重新 prepare，较早捕获仍可匹配，回执是 `comparable=true`、`not-detected`。将缺少归属的旧报告显式传给 `--unverified-baseline`，退出 0，但回执是 `comparable=false`、`legacy-owner-unverified`、`inconclusive`、`newCount=null`。无效基线退出 2，回执指出 `cli/input-invalid` 和对应参数。[中文命令说明](../../../../../../../../upstream-skills/zh-archify/modules/code-analysis/docs/USAGE.md)
- **Modern Web Guidance。** 使用本机已缓存的已发布 CLI 1.0.3，设置 `DISABLE_TELEMETRY=1`。按运行包参数搜索 `run parallel GPU computations`，首项为 `data-parallel-computation`。按返回的 ID 执行 `retrieve` 得到 339 行文件，去掉 CLI 附加的头部和末尾换行后，正文与固定版本的英文原件逐字相符。三份新指南的中文版本另核对了结构、代码块、API、数值与资源定位。这个测试覆盖检索链，GPU 和 AI 设备上的示例属于另行验证范围。[中文指南](../../../../../../../../upstream-skills/zh-modern-web-guidance/guides/performance/data-parallel-computation.md)
- **安装与分发。** `npm run check:package` 对原工作区的实际 tarball 通过。包版本 0.1.50，73 个技能、1584 个分发文件，安装、重装、命令入口、资源与法律文件均已对照。Windows EPERM 使安装器跳过了 73 个 Claude 兼容链接。本地真实包验证覆盖 `.agents/skills/` 正式安装路径。

## 运行条件与故障复核

打包初次遇到缺少 `dev-review/references/eval.md`。同宿主上核实，隔离材料验证复制出的硬链接触发了 npm 使用数值 inode 时的精度碰撞。解除本次验证创建的 288 个额外硬链接，各源文件摘要保持相同，直接从工作区重新打包通过。包内文件和安装器均未为该故障作改动。

`npm run check:full` 最终复跑 566 项，521 通过、23 失败、22 跳过。23 项均涉及本机 Windows 对符号链接创建或回滚的限制。在更新前的 `2516f9b2` 用同一 Node 对受影响的四个测试文件复核，135 项中 108 通过、相同的 23 项失败、4 跳过。首次全量运行另有一个 Home 并发预留测试失败，单项和第二次全量均通过。有限状态示例单独运行，完成故障注入与恢复。

原始日志放在项目的 `temp/dev/upstream-refresh-20261203/root/`。其中 `check-full-repeat.log`、`baseline-affected-tests.log` 分别对应最终工作区和旧基线，`archify-behavior/summary.json` 保存工作树历史、不可比及无效输入的回执。当前证据覆盖本机正式安装路径与浏览器，支持创建 Claude 符号链接的 Windows 宿主和其他操作系统尚待验证。
