# 拉取请求

```sh
pr list --base main --state open --all
pr create --head fix-login --base main --title "修复登录" --body-file pr.md
pr view 32 --comments
pr diff 32 --output review.diff
pr files 32 --all
pr commits 32 --all
pr reviews 32 --all
```

对照目标仓库、来源仓库、head 和 base。跨 fork 时在目标仓库创建，`--head 用户名:分支` 指明已存在的源分支。不要把本地分支自动推上去。`pr edit` 支持修改标题、正文、base 和指派。`pr close` 和 `pr reopen` 只改开放状态。

## 讨论与正式审查

`pr comment 32 --body-file reply.md` 写普通讨论，对应 `/issues/32/comments`。`pr reviews` 查看正式审查。以下路径相对 `/repos/{owner}/{repo}/pulls/32`，用[通用 API](api.md)操作。

- 用 `GET /reviews/{id}/comments` 查行评。`POST /comments/{id}/replies` 中用评论 ID。请求指定人员或团队审查用 `/requested_reviewers`。
- 审查绑定实际读取的 `head.sha`。先确认当前用户是否已有待提交审查和行评，避免一并提交其他草稿。正式结论用 `pr review 32 --approve --match-head <SHA>`、`--request-changes --body-file review.md` 或 `--comment --body-file review.md`。核对结论、提交和是否过期。不能用自己的赞同代替独立审查。
- 行评用 `POST /reviews`，按实例填写 `event`、`commit_id` 和 `comments`。例如 `{"event":"PENDING","comments":[{"path":"src/app.js","new_position":12,"body":"此处可能为空。"}]}`。行号取对应版本文件的行号，删除行用 `old_position`，不要同时给两侧。提交已有草稿用其 review ID 和 `APPROVED`、`REQUEST_CHANGES` 或 `COMMENT`。

## 更新与合并

`POST /update` 会把基线更新进源分支。先确认用户授权、更新方式和源仓库权限，更新后重查 head。核对冲突、草稿、保护规则、有效审查、[检查结果](actions.md)和允许的合并方式。

```sh
pr merge 32 --squash --match-head <SHA>
pr merge 32 --style rebase --auto --match-head <SHA>
pr cancel-auto 32
```

把示例中的 `<SHA>` 换成已核验的完整提交。默认 merge，可选 squash、rebase、rebase-merge、fast-forward-only，取实例和仓库实际允许的交集。脚本从实例描述选择 `do` 或 `Do`，即时合并传 `head_commit_id`。只有另获授权才传 `--delete-branch`，省略该字段可能触发仓库默认删分支行为。

409 或头已改变时重读并重验。`--auto` 可能立即合并，也可能以 201 排队。排队期间头仍可能变化，要求严格锁定提交时只用即时合并。取消排队用 `DELETE /merge`，不撤销已完成的合并。关闭、请求成功与检查通过都不足以证明合并，回读 `merged` 和 `merge_commit_sha`。
