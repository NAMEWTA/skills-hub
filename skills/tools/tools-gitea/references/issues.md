# Issue 与关联对象

仓库内的 `number` 对应路径里的 `{index}`。数据库 `id` 用于评论、标签等对象，不能拿来代替工单编号。Issue 和 PR 共用编号，`issue list` 默认 `type=issues`，`issue view` 遇到 PR 会停止。

```sh
issue list --state all --label bug --q 登录 --all
issue view 15 --comments
issue create --title "登录超时" --body-file issue.md --label bug --assignee chen --milestone 3
issue edit 15 --body-file updated.md
issue comment 15 --body-file reply.md
issue close 15
issue reopen 15
search issues --owner team --type issues --state open --q 登录 --all
```

- `--all` 只控制分页。`--state` 默认 open，包含关闭项时显式传 all。`search issues` 查询有权查看的多个仓库，`--type pulls` 查 PR，写入前重新锁定具体仓库。用户只要求整理事项时避免批量关闭。
- `--label` 可重复。工具先读完整标签列表，再解析名称或 ID。不存在的名称可能被服务端忽略，多个筛选标签可能按任一匹配。批量写入前逐项复核。`--assignee` 使用用户名，`--milestone` 用 `milestone list --state all --all` 找到的 ID。
- `--comments` 取完整普通评论，状态、交叉引用与操作历史另查 `timeline`。编辑或删除评论用评论 ID，核实作者与目标工单。追加评论前查已有讨论。
- 只改请求中的字段。编辑已有正文时核对最新内容和 `content_version`。指派列表通常是整体替换，增量操作先查实例的 `assignees` 路由。创建后发现某项权限不足，保留原编号并仅补缺项。
- 关闭可重新打开，永久删除需要用户明确指定。附件、评论和依赖的删除互相独立。

## 特殊操作

下表路径相对于 `/repos/{owner}/{repo}`。拼上前缀，用[通用 API](api.md)核实字段再执行。以下用 `N` 表示工单号。

| 目的 | 请求或判断 |
| --- | --- |
| 标签、里程碑 | `GET/POST /labels` 和 `/milestones`，编辑按 ID。新增标签用 `POST /issues/N/labels` 和 `{"labels":[2]}`，PUT 替换整组，移除单个用 `DELETE /issues/N/labels/2` |
| 时间线、评论与附件 | `GET /issues/N/timeline`，`PATCH /issues/comments/{id}`。`POST /issues/N/assets` 或 `/issues/comments/{id}/assets` 配 `--file`。查回附件 ID、名称和大小 |
| 前置依赖与阻塞 | 分别 GET `/issues/N/dependencies`、`/issues/N/blocks`，核对依赖方向、对端仓库和编号后再写。不要在两个方向重复建立 |
| 到期日、锁定、置顶、反应、订阅 | 在 `/issues/N` 下查 `deadline`、`lock`、`pin`、`reactions`、`subscriptions`。到期日按日期处理，核对时区 |
| 工时 | `/issues/N/times` 与 `/issues/N/stopwatch`。记录的时长按实例规定的秒数填写，先核对当前计时器，区分停止与丢弃 |
| 项目看板 | 查 `projects` 和当前 Issue 的可写字段。支持关联项目不代表支持移动看板列 |
