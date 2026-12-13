# 2026-12-02 开发会话反思

本轮检查了 41 个已交付 Change 的范围和最近提交，并读取本机宿主中 **11 个 Codex、9 个 Pi** 会话的身份及相关消息。先按原生 `cwd` 核实归属，再查关键用户消息和相邻结果。已核对当前网站从选型到实现的对话，以及验收时机、发布、Windows 安装和方法边界的历史反馈。当前检索范围内未发现可核实的本仓 Claude transcript 或存档 Codex transcript。会话原件留在宿主。[归档索引](../archive/index.md)

## 证据位置

| 主题 | 原生会话与事件 | 对照产物 |
| --- | --- | --- |
| 确认后的页面、数据和实现 | Codex `01a23537-ef2d-7e43-a2b4-47ff78a44d6a` 的 JSONL 第 625、1118、1578 行为原型请求、密度批注和实施授权。第 2119–2157、2335–2349、2499–2524 行包含手机与桌面验收、依赖锁错误和 Windows 包检查 | [原型记录](../archive/changes/implemented/feature_2026-12-02-home-website/prototype-review.md) · [正式验收](../archive/changes/implemented/feature_2026-12-02-home-website/evidence.md) |
| 避免预建验收文件 | Pi `01a22b65-6444-71f7-b8fd-fd2ee93366cc` 第 7、19 行。Pi `01a20706-62eb-779f-b0f2-20e5cc203476` 第 110、305 行说明同名 Markdown 与运行原件的归属 | [原协作证据规范](../archive/changes/implemented/process_2026-11-23-dev-collaboration-evidence/evidence.md) · [现行开发工作流](../../../../docs/development/workflow.md) |
| 规格和保存的 Home 入口 | Codex `01a21b57-82e3-73e0-8654-4e3024c52786` 第 12、117 行要求独立 `spec.md`、`plan.md` 与票据。第 1195 行要求已有 Home AGENTS 保持原样 | [规格与计划交付](../archive/changes/implemented/feature_2026-11-27-dev-grill-spec-plan/evidence.md) · [安装约定](../../../../docs/usage/installation.md) |
| Windows 安装和发布授权 | Codex `01a211d6-071d-7562-9ae7-f061ba7fde31` 第 66、78 行明确 EPERM 的处理体验。2026-12-02 只请求提交、推送。Pi `01a20690-ec6b-7556-9780-411f52c8323d` 第 120、134 行另有明确发布和标签授权 | [验证错误经验](errors/verification-and-build.md) · [仓库发布技能](../../../skills/skills-hub-release/SKILL.md) |
| 后续真实关闭决定 | Issue #21 原验收写明 M06 缺口，次日维护者按用户指示免除该项，再以 completed 关闭 | [关闭依据](../archive/changes/implemented/feature_2026-11-26-home-entry-knowledge/source/github-issue-21-closure.md) |

## 采纳并已落实

- **收尾依据。** 把后来明确的验收范围写进归档记录，并保留当时的运行结果。给 `dev-archive` 补上回读工单状态与决定正文的动作，尤其适用于本地仍写 open 的情况。[Change 收尾方法](../../../../skills/dev/dev-archive/references/change-closure.md)
- **历史资料迁移。** 移动前解析原路径，移动后核对目标。将 11 处已删除的文件引用和 1 处已改名的标题引用改指经 Git 确认存在的固定提交。原型两版的资产、源附件、票据和原验收均随 Change 移动。归档索引与寿命更长的项目知识各有入口。[归档索引](../archive/index.md) · [知识索引](index.md)
- **推送与发布。** 本仓发布技能入口明确区分 Git 交付和版本发布。本轮推送网站提交 `7e26abf`，包版本保留在现有版本，用户可见改动列在未发布段。[发布契约](../../../../docs/maintenance/release.md)
- **维护入口与错误经验。** 提炼网站公开投影、MPA 与刷新切换边界。保存最低 Node 文件身份、Windows 测试夹具权限和依赖锁的真实诊断方式，并将相关源码、测试和原型放在具体条目末尾。[维护脉络](context/home-website.md) · [错误经验](errors/verification-and-build.md)

## 不采纳

- 为验收再建预填报告、全局状态表或用归档目录表示测试晋级。现行规则已能表达开发中、验证过、免除和上线状态。同名执行报告按实际结果保存，整体验收达到约定交付点后才建立。
- 从原生 Agent 协作、SDK 文件发现或成功的公开版本推定独立 CLI 实测通过。各项观测继续留在自己的证据边界内。
- 将一次真实 Windows EPERM 扩大为“Windows 一定失败”或写全局管理员前提。同版本基线与本次环境的对照足以定位这次验证限制。
- 把其他项目的配置、整个宿主会话内容或临时探测命令写进稳定规则。脱敏的事件指针与可重放产物已经足以复核本次结论。

## 待办

- Home 网站的对外托管需要实际目标、域名及公开验收。当前归档范围是已交付的技能、本机网站和静态制品。[部署边界](../archive/changes/implemented/feature_2026-12-02-home-website/evidences/03-refresh-deploy.md)
- 完整的 Windows 兼容链接回滚验证需可创建文件和目录链接的 Windows 环境。现有目标受本机权限限制，对应两个回滚用例在旧版基线重现。[复现条件](errors/verification-and-build.md)
