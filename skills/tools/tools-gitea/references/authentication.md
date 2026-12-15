# 连接与权限

## 选对实例

- `--repo team/demo` 指定仓库，`--remote <名称>` 选择明确的 Git 远端。两者互斥，均优先于 `GITEA_REPO`。都缺失时读取当前 Git 远端，按已指定实例过滤，同一目标去重。fork 场景分别核实 head 和 base。
- 明确的仓库或对象链接可以直接传给 `--repo`。例如 `pr view 17 --repo https://git.example/team/demo/pulls/17`。对象必须与命令和编号一致。传给 `api` 时只用仓库地址。
- `--host` 或 `GITEA_HOST` 是 Web 根地址，保留协议、端口和子路径，例如 `https://git.example:3000/git`，省略 `/api/v1`。HTTP(S) 远端可用于定位。SSH 端口与 Web 端口独立，需指定 Web 根。SSH 别名与实际域名不同时显式给出 Web 根和 `--repo team/demo`。
- 用可信的项目配置、明确的用户目标或实例接口说明核实平台。公开 HTTPS 查询可用 `--anonymous`。发送凭据和连接明文 HTTP 都需要显式绑定实例。明文连接会暴露传输内容，只在用户指定的可信网络使用。自签证书通过 `NODE_EXTRA_CA_CERTS` 提供受信 CA。

## 按实例复用令牌

使用 Gitea 个人设置中的应用页面生成所需范围的访问令牌（PAT）。环境令牌必须成对注入 `GITEA_HOST` 和 `GITEA_TOKEN`，单独传 `--host` 不能绑定环境令牌。也可选用 Git 凭据管理器。不要把令牌写进命令参数、URL、Git 配置、项目文件或输出。

使用凭据管理器时，先在受信的系统凭据库中为 API 单独登记用户名与 PAT。匹配键为协议、含端口的 host、含子路径的 `api/v1` 路径和用户名。例如上面的地址使用 `protocol=https`、`host=git.example:3000`、`path=git/api/v1`。通过 `GITEA_CREDENTIAL_USER` 或 `--credential-user` 指明专用用户名。脚本以 `credential.useHttpPath=true` 非交互读取，不写入凭据库。助手无法区分路径或拒绝 HTTP 时改用环境注入，不放宽全局设置。

`--anonymous` 禁用认证。显式 `--credential-user` 优先于环境令牌，环境令牌优先于环境用户名。切换实例时一同切换绑定与凭据。`--host` 与现有 `GITEA_HOST` 不符时拒发凭据。SSH 推送权限不能证明 API 权限。

## 权限判断

脚本以 `Authorization: token <PAT>` 请求，Git 凭据库中的密码槽也须保存 PAT。其他连接方式按真实类型区分 OAuth2 Bearer 和 Basic。管理 PAT 本身的接口通常要求登录密码及适用的二次验证，不能拿 PAT 自管。专用脚本不代填密码、OTP 或管理员代用身份。

| 请求 | 常见权限类别 |
| --- | --- |
| Issue、标签、里程碑、PR 普通评论 | `issue` |
| PR、正式审查、Release、仓库内容与设置 | `repository` |
| 当前用户、关注和星标 | `user` |
| 组织、团队及成员 | `organization` |
| 通知、包、站点管理 | 分别为 `notification`、`package`、`admin` |
| 版本、其他公共能力 | 按实例检查 `misc` 等要求 |

`read:issue` 仅查，`write:issue` 包含同类读取。令牌还受账号、选定仓库、功能开关和组织角色限制。`whoami` 或 `version` 返回 403 时，直接测试本次目标的只读接口，避免为无关探测申请全部权限。
