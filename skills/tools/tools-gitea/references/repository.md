# 仓库、代码与设置

先用 `repo view` 检查 `id`、`full_name`、`default_branch`、归档状态和可见性。以下示例使用[通用 API](api.md)。账号操作和组织操作可以只指定实例。

```sh
api GET /repos/search --query q=demo --paginate
api GET '/repos/{owner}/{repo}/branches' --paginate
api GET '/repos/{owner}/{repo}/commits' --query sha=main --query limit=1
api POST '/repos/{owner}/{repo}/branches' --input branch.json
api GET '/repos/{owner}/{repo}/contents/src/app.js' --query ref=main
```

`branch.json` 示例为 `{"new_branch_name":"fix-login","old_ref_name":"main"}`。先确认来源 ref 或提交。带斜线的分支名作为单个参数编码，文件路径保留分隔斜线。先在目标版本查看 `api describe repoCreateBranch`。

| 目标 | 路径与判断 |
| --- | --- |
| 新建、派生、迁移 | 个人仓库 `POST /user/repos`，组织仓库 `POST /orgs/{org}/repos`，派生 `POST /repos/{owner}/{repo}/forks`。显式给出可见性，需首个提交时设置 `auto_init` 和默认分支。迁移查 `repoMigrate`，不要将源凭据嵌入地址 |
| 提交与比较 | 以下相对于 `/repos/{owner}/{repo}`。查 `/commits`、`/commits/{sha}`、`/compare/{basehead}` 或 `/git/trees/{sha}`，区分分支头、树和文件 blob |
| 文件 | `/contents/{filepath}`。读取检查编码与 `sha`，创建用 POST，更新用 PUT，删除用 DELETE。内容使用 Base64，修改或删除带原文件 SHA，指定目标分支和提交信息。冲突后重新读取并比较，不能用分支 SHA 替代文件 SHA |
| 标签 | `/tags` 与 `/tags/{tag}`。查指向的提交。创建前确认目标和保护规则，发布记录另见 [Release](releases.md) |
| 协作者和保护 | `/collaborators`、`/teams`、`/branch_protections`、`/tag_protections`。核对直接权限与组织继承，写入前保存原规则并确认影响分支或标签。仓库配置用 PATCH，只传目标字段 |
| Wiki | `/wiki/pages`、`/wiki/page/{pageName}`、`/wiki/new` 和 `/wiki/revisions/{pageName}`。读写核对 `content_base64` 和页面名，改名后按新名称回读 |
| Webhook | `/hooks` 与 `/hooks/{id}`。区分仓库、组织和用户作用域。不要回显 secret 或目标里的敏感参数。`POST /hooks/{id}/tests` 会真实发送请求，需已授权的接收目标 |

转移、归档、永久删除分别核对仓库 ID、完整名称和用户授权的动作。查不到旧路径也可能是改名、转移或权限变化，不能直接判定已删除。
