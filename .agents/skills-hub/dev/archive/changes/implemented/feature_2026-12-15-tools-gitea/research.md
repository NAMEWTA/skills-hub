# Gitea 接入调研 · 2026-12-15

- 本仓 Speculo 固定提交 `994a64427a6784053dd092a86713870062cfde2f` 的 `skills-hub/coding/gitea-repo` 提供目标、认证、分页与仓库命令的基础。按现行运行约定移植为 Node，舍弃命令行令牌和关闭 TLS 校验，限定 Gitea。
- 匿名读取授权实例的 `swagger.v1.json`，版本 1.27.3，308 个路径，482 个 operationId。匿名版本接口返回 403。官方 [gt](https://blog.gitea.com/release-of-gitea-cli-1.0.0/) 要求服务端 28 以上，避免依赖。比较 [tea-skills](https://github.com/deevus/tea-skills)、[gitea-skill](https://github.com/pkulik0/gitea-skill)、[gitea-skills](https://github.com/d0zingcat/gitea-skills) 和 [MCP](https://pkg.go.dev/gitea.com/gitea/gitea-mcp@v1.13.0)，只作覆盖面对照。
- 合并参数以[表单](https://github.com/go-gitea/gitea/blob/v1.27.3/services/forms/repo_form.go)为准。1.27.3 接受 do 和 Do。合并时显式保留源分支。按[发布实现](https://github.com/go-gitea/gitea/blob/v1.27.3/services/release/release.go)分别查标签与 Release，附件用 multipart。
