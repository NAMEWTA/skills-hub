# Evidence：Task 05 独立对抗审查、全量质量门禁与终端回收

- 票据：[05-review-and-gate.md](../tasks/05-review-and-gate.md)
- 环境：Windows、Node.js `v24.21.0`、Git `2.47.1.windows.2`
- 状态：全部通过

## 1. Codex (`gpt-6.3-astra`, max) 独立只读对抗审查与复修
- 通过 `tools-herdr-core` 在终端 `t1j5`（`codex-learning-advisor`）分两轮开展顾问合作：
  - 首轮方案评审（`temp/skills-hub/tools/herdr-core/2026-12-28-learning-advisor/a1.md`）：从入口边界、单装隔离、原件与活页权威关系、Git 漂移筛选及本仓门禁五个维度提出架构取舍，确认为“统一重构 `learning-tutor`”。
  - 次轮实施后对抗审查（`temp/skills-hub/tools/herdr-core/2026-12-28-learning-advisor/a2.md`）：在隔离临时目录独立实测，找出 18 项必须修复项与 8 项改进建议（含未登记托管页被静默删除、根索引缺失时写出残缺总览、`drift` 刷新源仓 `.git/index`、重测保留旧 `lastDay` 导致同日逆序升级、同标准失误清空已用题号、待答结束省略题号漏拦泄题、非改义可触发重测及混入到期复习、多来源更新抹掉另一来源待复核、链式迁址依赖字段顺序、Git 浮动基线与错别名静默回退、目录外移重命名误报目录新增、`map` 缺反链锚点及代码跨度下划线实体化、跨会话 `- 引用` 结业缺口、原件落盘后中断恢复说明、样例前置条件、演练脚本源码一致性及 `scenarios.md`/`validation.md` 边界恢复）。
- 上述 18 项必须修复项及多项核心改进项已逐一修复，并补齐自动化回归测试与全链路演练验证。

## 2. 全套仓库质量门禁结果
- `node temp/skills-hub/dev/2026-12-28-learning-tutor-network/dogfood.mjs`：退出码 `0`，全链路断言通过。
- `node --test tests/learning-tutor.test.mjs`：19/19 通过，0 失败。
- `npm run check:full`：退出码 `0`（耗时 342 秒）：
  - 入口预算：92 项通过（`skills/learning/learning-tutor/SKILL.md` 为 27/500 行、1679/12000 字符）；
  - 独立包、元数据与本地链接：96 个技能、1175 份 Markdown、3367 条本地链接全部通过；
  - 领域持久化路径：通过；
  - 材料清单校验：27 个项目、2726 个源文件通过；
  - 隔离回归测试：804 项中 775 通过、0 失败、29 项按平台/外部二进制条件跳过；
  - 有限状态示例与故障注入：通过。
- `npm run check:package`：退出码 `0`（`@namewta/skills-hub@0.1.91`，96 个技能、2681 个分发文件，逐包实装、命令入口、完整资源、许可与重复安装全部通过；Windows EPERM 跳过 96 个 Claude 兼容软链）。

## 3. 临时顾问终端回收与验证边界
- 回收记录：对 `t1j5` 依次执行 `hc kill t1j5` → `hc get t1j5`（确认 `state: finished`）→ `hc rm t1j5` → `hc get t1j5`（确认 `not_found`），未触及用户原有终端。
- 未覆盖范围：本轮在 Windows + Node.js `v24.21.0` 完成全量验证，未在 Linux/macOS、Node.js `22.14` 最低版本或无 Git 可执行文件的环境中实跑；Windows 普通文件符号链接创建受 `EPERM` 限制，已实测目录联接与多硬链接拦截。
