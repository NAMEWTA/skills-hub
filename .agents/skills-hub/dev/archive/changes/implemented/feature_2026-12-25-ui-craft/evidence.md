# UI 设计与动效重构交付

2026-12-25，接续[初稿](brief.md)和[实施请求](source/implementation-request.md)。基线 `f6ec922da084c396eb26df88f2c56abb0f989e4b`。两个运行包、触发说明、用法、归属、来源、现有安装副本和回归已同步。[规格](spec.md)中的六项行为有对应结果。

| 范围 | 交付与证据 |
| --- | --- |
| D1 | [首屏与审计](evidences/01-layout.md)按实际决定分配空间，保留已有品牌、图标、低频入口和例外。 |
| M1、M3 | [检索](evidences/02-search.md)统一整件与片段的查询语义，格号冲突不再预选，真实别名可追到指南。 |
| D2 | [像素](evidences/03-pixels.md)分开量几何、字面、热区和采样。保留截图无法确定的条件。 |
| D3、M2、M3 | [联验](evidences/04-interaction.md)校验同屏反馈、取消和减少动效，真实提取片段接入两实例与宿主对话框。 |

## 可复查结果

Windows，Node.js 24.21.0，Chrome 159.0.8154.108。原始日志、测量和截图在本机 `temp/skills-hub/dev/2026-12-25-ui-craft/`。相同工作区的复核，没有声称独立评审。

- `node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs` 通过。按[复跑命令](prototype-review.md)逐个调用 CLI，38 件组件共 106 个片段均可提取。提取成功与每个片段在所有框架中可用分开看。
- [设计专项](../../../../../../../tests/browser/visual-refinement.mjs)34 项通过，[动效专项](../../../../../../../tests/browser/ui-motion.mjs)37 项通过，含改写组件测试。另跑 [P1 与选型页](review.mjs)，38 个预览均加载，未观察到 HTTP 请求或未捕获脚本错误。
- `npm run check` 通过。`npm run check:full` 共 776 项，748 通过、28 跳过、0 失败。`npm run check:package` 在本地生成并安装实际压缩包，85 个技能、2345 个分发文件通过。安装、命令、许可和重复安装已核对。没有发布。
- 用安装器刷新本仓两个副本，记录的安装器版本由 0.1.85 变为 0.1.86。隔离单装、联装与源文件对齐。Windows EPERM 跳过两个本仓 Claude 目录链接，分发检查同样跳过 85 个链接。保留安装器与权限边界，没有用目录联接替代。

[评审原型](prototype-review.md)演示方法。没有新增外部代码、全局默认主题、在线写入或其他宿主自动触发结论。浏览器模拟不覆盖真实移动设备、读屏或其他引擎。项目知识取舍见[复盘](retrospective.md)。

## 归档

2026-12-25 按上述交付归为 `feature`，结果为 `implemented`。原路径 `.agents/skills-hub/dev/changes/2026-12-25-ui-craft`，归档路径 `.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft`。本轮扩展了可执行的检索与设计能力，包含部分缺陷修复及去重。批量收尾的历史对应关系见[索引](../../../index.md)。

- 8 个 Change 共 78 个文件。6 个设有任务目录的 Change 共 15 份同名报告。另两项按原有规格、回执和结果核对。移动前后已用 `check-closure.mjs` 与 `check-evidence.mjs` 逐项检查，现役 changes 目录只留导航。
- 逐份核对原 47 个受版本控制的文件，保留原文，修正链接并在收尾处追加结果。原位置记录的 645 个本地引用迁移后仍命中相应目标。五份已下架指南另经 `git cat-file` 核实原提交。复查 158 份相关文档的 1269 个本地引用，其中 166 个含锚点，无断链。没有逐一重验外站。
- 归档后重跑 14 项收尾、验收存储与组件回归，以及 `npm run check`、`npm run check:package`。全部通过，Windows 链接限制同前。P1 指纹一致。L1a 只调整两条路径，逆向还原可得到原 L1 指纹。在归档位置重跑两页，观潮台正常与减少动效下均能失败重试，选型页载入全部 38 件。
