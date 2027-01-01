# 09 分开需求简报、分诊和工单操作

[用户第 6 项](../source/request.md#本轮指令) · [规格](../spec.md#2-至-11-入口与方法归属)

**交付**　按请求输出简报、分诊结论或可认领 Issue。每项已授权操作只执行一次。

**直接依赖**　无。

## 实施边界与调用方

从 `skills/dev/dev-intake/references/requirement-triage.md` 中拆出第 5 步及后续涉及的分诊结论、角色含义、待补信息模板和外部动作。简报保留来源关系、已决定范围、尚缺证据与已有拒绝理由。对照 `scope-boundaries.md`，区分已经实现、拒绝缺陷和拒绝增强等情况。

`dev-issue-triage/references/triage-method.md` 负责分类、查重、转交、按既有配置建跟踪项与回写分诊结果。`dev-issue/references/authoring.md` 和 `github-operations.md` 负责完整 Issue、人工发布或更新、评论及用户明确指定的标签和关闭操作。补齐原有授权边界与回读规则。同步三包入口、卡片及 `dev-workflow` 路由。来源身份协议由另票维护。

## 验收

- 同一份截图、Issue 和讨论依次请求“整理需求”“是不是重复”“补成可认领工单”，分别得到带来源的简报、分类和依据、可独立接手的正文。只整理或只写草稿时没有远端写入。
- 只授权把 #42 调整为 ready-for-agent 时，在隔离目标只改指定角色并回读，不顺带评论或关闭。已实现与拒绝增强的范围记录区分正确。
- 已配置分诊若已建跟踪项，后续补充沿用其标识。一次回复不在两处重复发送，投递结果未知时先核对，不重发或贸然删除。

## 验证入口

用同一份本地报告和可记录动作的隔离追踪器回放。检查产物、目标身份、写入次数和原文留存。核对 `docs/development/{workflow,method-ownership}.md` 的选择示例，不向真实仓库发帖。

[实施结果与验证边界](../evidences/09-issue-routing.md)
