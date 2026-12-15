# 账号、组织与实例

只需绑定实例。以下命令使用[通用 API](api.md)。先查目标接口的可用字段、分页与当前账号权限。列表默认由服务端限制，汇总时按支持情况分页。

| 任务 | 入口与核对 |
| --- | --- |
| 账号与关系 | `whoami`，`GET /user/settings`、`/user/repos`、`/user/orgs`、`/user/teams`，他人的公开资料用 `/users/{username}`。修改个人设置与修改站点账号是不同授权 |
| 收藏、关注与订阅 | `/user/starred`、`/user/following`、`/user/subscriptions` 分别对应收藏仓库、关注用户、订阅仓库。项目的 Git 远端不等于这些列表。先查当前关系，变更后读回 |
| 组织与团队 | `GET /orgs/{org}/members`、`/orgs/{org}/teams`。用团队 ID 操作 `/teams/{id}/members/{username}` 和 `/teams/{id}/repos/{org}/{repo}`。团队路径分别传 `--param org=team --param repo=demo`。核对权限单元、所属组织与全部仓库选项，移出单个团队不一定撤销所有访问 |
| 通知 | `GET /notifications`、`/notifications/new` 或 `/repos/{owner}/{repo}/notifications`。按 `/notifications/threads/{id}` 读单条，用 PATCH 标记单条。PUT 列表会批量修改，先限定仓库、状态和时间 |
| 实例管理 | `api search admin` 查 `/admin/users`、`/admin/orgs`、`/admin/hooks`、`/admin/cron` 与 Runner。区分凭据权限和实例角色。运行任务会触发实际作业。写入前按具体账号、组织或任务核对作用域，不以管理员身份自动代替普通账号 |
| 其他 | SSH/GPG 公钥、OAuth 应用、模板与公开设置按 `api search` 查找。密钥只接收可公开的部分。需要 Basic、一次性秘密或特殊协议时改用对应受信客户端 |

## 包和版本

```sh
api GET '/packages/{owner}' --param owner=team --paginate
api GET '/packages/{owner}/{type}/{name}' --param owner=team --param type=generic --param name=demo --paginate
api describe linkPackage
```

包归属个人或组织。`/packages/{owner}/{type}/{name}/{version}/files` 查文件，关联仓库的操作作用于整个包。删除单一版本和删除整个包影响范围不同。先核实包类型、owner、名称、版本和消费者。

发布使用对应仓库协议。Generic 文件通过实例根下 `PUT /api/packages/{owner}/generic/{name}/{version}/{file}` 传原始字节，下载用 GET。此路径不属于 `/api/v1`。使用已绑定该实例的受信 HTTP 客户端，校验目标后传递认证头。npm、NuGet、Maven、容器等使用项目原生客户端和相应 registry 地址，核对 scope、命名空间、版本与摘要。通过版本文件列表复查结果。不要把发布包与上传 Release 附件混用。
