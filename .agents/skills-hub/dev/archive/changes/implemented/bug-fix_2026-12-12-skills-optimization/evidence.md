# 第一、二批联合验收

2026-12-12，按 [S4](source/request.md#s4-实施与发布授权) 完成[计划](plan.md)的前两批。基线为 `b522880dba7906721871826dab79e62859d56fce`。发布候选为 `0.1.59`。本报告核验本地结果，远端发布以工作流及精确版本的制品回读为准。

## 实际改动

[第一批](proposals/01-corrections.md) 15 个文件，[第二批](proposals/02-routing.md) 8 个文件。两批共用范围决定和双轴审查文档，合计 21 个文件，涉及 10 个技能、4 份指南和根 AGENTS。合并后的文件从 140,263 字节变为 141,527 字节。逐文件内容与批准的两份差异重放结果一致。

按[原清单](inventory.md)统计，596 项保持原样，19 项改写，2 项同时改写与精简。按 23 个编号追踪，其中 A04 修复两个锚点，B02、B03 精简两项无条件操作，其他 20 项用来纠正或补足判断。保留原有权限、确认、验证和降级要求。独立规则净删除 0 条，整份文件删除 0 份。包版本、锁文件、CHANGELOG 和本 Change 记录单列，不计为技能优化文件。

| 实施项 | 验收结果 |
| --- | --- |
| [01 Dev](evidences/01-dev-contracts.md) | 对照有限授权、PR 合并、环境部署、双轴汇总与目录锚点 |
| [02 Home](evidences/02-home-website.md) | 两版各跑一次实际网站构建、查询、私有映射、重算与覆盖恢复 |
| [03 Ops](evidences/03-ops-routing.md) | 对照制品与配置是否改变，保留恢复和诊断入口 |
| [04 System](evidences/04-system-routing.md) | 对照地区只读与变更、跨平台清理与资源观察 |
| [05 安装](evidences/05-installation-docs.md) | 六次预览零写入，既有 Home 入口、自定义忽略项和重复安装已核对 |
| [06 技能发现](evidences/06-discovery.md) | 核对四条分流与已安装工作流，技能名清单不变 |
| [07 上下文](evidences/07-context.md) | 决定别名与基线传递样例、两个 Home 同名项目的实际路由均通过 |
| [11 联验](evidences/11-integration.md) | 临时副本回退、补丁重放、10 个包升级与二次安装均通过 |

## 运行环境与限制

使用 Linux、Node.js 24.22.1 和 npm 11.19.1。初次专项回归的临时目录上层已有无法确认的 `.git`，Home 的路径保护按预期阻止初始化。保留原目录，改用全新隔离临时目录复跑，95 项中 94 项通过、Windows 专用项跳过。

- 在干净副本执行 `npm ci --ignore-scripts --no-audit --no-fund`、`npm run check`、`npm run check:full`。69 个自有技能入口符合预算，73 个技能包校验通过。613 项测试中 609 项通过、0 失败，3 项 Mihomo 集成和 1 项 Windows EPERM 在本机跳过。
- `npm run check:statechart` 的固定样本回放通过。`npm run check:package` 核实 1,695 个分发文件、73 个技能与 73 个同仓链接。`npm run check:upstream` 在真实浏览器中完成已安装 Archify 的交付检查。
- [场景](validation.md) V01–V04、V08–V10、V13–V15 中关于自然请求选择的判断按规则逐项对读，辅以安装、确定性样例与实际路由。没有进行独立模型命中率或延迟评测，未执行真实环境部署、系统配置或清理。V16、V17 对应未选择的风格实验及真实副本核查。

## 备份与恢复

本机 `temp/dev/2026-12-12-skills-optimization/_backup/` 的 `A-01`、`B-01`、`planning`、`release` 分别保留两批原文、规划原件和版本文件。各自的 `manifest.json` 记录路径、文件模式、大小与 SHA-256。V18 模拟中断后恢复 B 批，保留 A 批 15 个改动，再恢复 A 批核对全部 21 个文件。重新应用两批差异后逐字节匹配。私有备份和 `integration/local/` 的原始日志不入库。

第三、四批和[待决选项](decisions.md)仍未执行。项目与管理 Home 的已安装技能、未跟踪的 system-herdr 和现有业务资料未改动。使用者可按需更新受影响的包并重载宿主。

## 归档记录

2026-12-13 在 `ae29961` 复核。核对提交 `7a097cb` 和 01–07、11 号报告，确认已按 [S4 授权](source/request.md#s4-实施与发布授权)完成前两批及发布。08–10 号票据未获选，保留原计划，未执行。见 [v0.1.59 发布核验](../../../../deploy/npm/releases/0.1.59.md)。

按 `bug-fix` 从 `.agents/dev/changes/2026-12-12-skills-optimization/` 归入 `.agents/dev/archive/changes/implemented/bug-fix_2026-12-12-skills-optimization/`。
