# 通用 API 与完整性

## 先查当前实例

```sh
api search workflow
api describe repoMergePullRequest
api GET '/repos/{owner}/{repo}/issues/7/timeline' --paginate
api GET '/orgs/{org}/teams' --param org=team --paginate
api POST '/repos/{owner}/{repo}/issues/7/comments' --input comment.json
```

`api search` 用关键词匹配路径、方法、分类、摘要和 operationId。`api describe` 用原大小写的 operationId 展开参数、请求字段与响应。优先读取实例根下的 `/swagger.v1.json`，再查 `/openapi.v1.json`。接口说明被关闭、需要额外权限或没有某操作时，核实该版本对应的接口资料。不要猜测 GitHub 同名端点或将需登录的响应判断为版本过旧。

方法显式指定 `GET`、`POST`、`PATCH`、`PUT` 或 `DELETE`。路径相对 `/api/v1`，以单个斜线开头。仓库模板 `{owner}/{repo}` 来自选定仓库，其他占位符用可重复的 `--param 键=值`。路径型文件名按段编码后直接写入路径。查询串用可重复的 `--query 键=值`，值按原文传递。

- JSON 写入传 `--input 文件` 或 `--input -` 从标准输入读取。专用命令用 `--body-file` 传 UTF-8 正文，保留多行 Markdown。`--file 文件` 按 multipart 的 `attachment` 字段上传。输入方式互斥。
- 默认输出 JSON，纯文本原样输出，加 `--json` 可将文本也编码为 JSON。`--include-headers` 给出状态码和选定响应头。二进制用 `--output 新路径`，拒绝覆盖已有文件。收到重定向先核实出处，禁止向外部存储转发 PAT。
- 退出码 0 表示命令成功，1 表示请求、参数或回读有误。通用写入只报告响应。用对象 ID 和当前值复查，204 空体和排队响应都要结合具体操作判断。不要把敏感响应或日志全文交回对话。

## 列表与错误

专用列表以 `--page 1 --limit 50` 分页，`--all` 取余下所有页。通用 GET 用 `--paginate`，不能同时保存文件或取响应头。`/settings/api` 给出实例默认页长与上限。只有支持分页的端点才开启自动翻页。

从第一页开始才能声明全量。跟随同实例、同路径的连续下一页，保留原筛选。核对 `X-Total-Count` 或包装对象的 `total_count`。没有分页元数据时查到空页，不能按短页判断结束。支持数组及 `data`、`workflow_runs`、`jobs` 等包装字段，其他格式用 `--items 字段名`。重复页、页号异常、中途失败或总数不符时报告失败页与已读条数，避免拿不完整结果批量写入。

| 信号 | 核对 |
| --- | --- |
| 401、403 | 凭据失效、实例要求登录、令牌范围与对象角色，见[连接与权限](authentication.md) |
| 404、405 | 实例子路径、仓库可见性、对象类型、方法、版本及功能是否启用 |
| 409、412、422、423 | 重读当前提交、内容版本、字段约束、保护与归档状态 |
| 429、5xx、超时 | 遵守服务端退避要求。创建或发布前按对象、时间、提交和正文核实是否已生效 |
| HTML、跳转 | 核实反向代理、登录页与 Web 根地址。不能把登录页保存为制品 |
