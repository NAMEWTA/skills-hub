# 15 验证整套安装、升级与组合行为

[用户第 1–11 项](../source/request.md#本轮指令) · [规格](../spec.md#共同验收)

**交付**　验证真实安装、组合选择、升级保护和分发制品。

**直接依赖**　[04](04-video-acceptance.md) 的四类视频的验收结果、[05](05-dev-goal.md) 的现行目标入口与剧本、[06](06-personalize.md) 的个人偏好卡片、[07](07-history.md) 的历史问题分流、[08](08-authoring.md) 的统一编写方法、[09](09-issue-routing.md) 的事项写入边界、[10](10-issue-handoff.md) 的可信交接与最小配置、[11](11-delegation.md) 的通用委派与回执、[12](12-behavior-tests.md) 的测试判据与实践、[13](13-measurement.md) 的测量分工、[14](14-workflow-help.md) 的合并后的帮助入口。

## 实施边界与调用方

由本 Change 负责人核对本轮实际版本、单票报告和最终制品。各票已负责本项调用方和回归，本票对照全局清单复核组合故障与遗漏，维护合并后的用户可见变更说明。对照 `scripts/check-package.mjs`、`scripts/check-persistence-roots.mjs`、`skills/tools/tools-doctor/scripts/{doctor,history}.mjs` 及安装测试。核对已知官方版本指纹，不将定制版本误标为官方。

逐类审查活动入口、卡片、模板、剧本、文档、材料运行映射、测试目标中的三处旧名。保留历史发布说明、归档、退场映射、旧路径列和为验证升级而准备的反例。隔离目录实测，不直接更改本仓已激活的副本或其他使用者项目。

## 验收

- 核对基线集合差异，开发域移出三个名称、加入 dev-goal，办公域只增加 offices-status-video。当前基线下各为 43 和 8。压缩包内包含完整新资源，且不再分发三个旧入口。
- 验证新装、升级与合并。原版 `dev-program`、`dev-help` 和 `dev-status-video` 都能找到对应的新入口，已经有新包时只保留一个有效入口。自定义目录、Claude 链接冲突、历史批次和人工资料受保护。先预览再在隔离项目实装，验证备份及再次运行结果。
- 联测“只问上周进展 → 指定证据做汇报片”“需求简报 → 分诊 → 授权修复”“多个 Change → 目标编排 → 单项计划与验收”。确认无自动跨域读写、无重复回写、无未经授权的派发或外发。
- 检查所有票的正反例和四条成片，逐项记录未验证环境。实际结果与说明一致且必需验证通过后才可宣告完成。

## 验证入口

在仓库执行 `node install.mjs list --domain dev`、`node install.mjs list --domain offices`、`npm run check`、`npm run check:full`、`npm run check:package`。在临时项目用仓库安装器的绝对路径分别走 `install --skill dev-workflow dev-goal offices-status-video --dry-run`、真实安装和升级诊断。另验两域分开安装，防止开发域和办公域相互自动加装。核对 `.agents/skills/` 本体和 `.claude/skills/` 链接。受限平台单列链接验证缺口，不用目录存在替代宿主发现。

[实施结果与验证边界](../evidences/15-integration.md)
