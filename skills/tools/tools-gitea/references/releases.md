# Release 与附件

先确定仓库、目标提交、Git 标签和发布可见性。`release view v1.2.0` 使用标签，修改和上传内部使用返回的 Release ID。不同账号的草稿可见范围不同。`latest` 的结果不能证明某个版本未创建。

```sh
release list --all
release list --draft --all
release create v1.2.0 --draft --target main --title "v1.2.0" --body-file notes.md
release upload v1.2.0 dist/app.zip
release assets v1.2.0
release publish v1.2.0
release download v1.2.0 app.zip --output verify.zip
```

1. 一般先查 `api GET '/repos/{owner}/{repo}/tags/v1.2.0'`。已有标签独立核实 `commit.sha`，不能用 `target_commitish` 移动已有标签。要求仅使用现有标签时，创建或发布传 `--verify-tag`。没有标签时明确 `--target`，需要固定内容时用已经核验的提交 SHA。
2. `--draft` 保存草稿，`--prerelease` 标为预发布。不带 `--draft` 的 create 会直接发布，可能创建缺失标签并触发工作流。创建草稿不保证生成标签，发布前再核对目标分支是否移动。`release edit v1.2.0 --body-file notes.md` 修改说明，发布现有草稿用 publish，不重复创建。
3. 附件上传用 `POST /repos/{owner}/{repo}/releases/{id}/assets`，multipart 字段 `attachment`，自定义名称用 `--name`。若同名或上次响应不明，先查附件 ID、名称和字节数，必要时下载核对摘要。元数据接口返回对象，文件内容用同实例的 `browser_download_url`。更名或删除单个附件按其 attachment ID 操作。
4. 回读发布和标签，核对 `draft`、`prerelease`、版本、目标提交、说明和预期附件。产物较多时逐项列出成功与缺失项，不能把部分上传当作完成。
5. 删除发布需提供 `release delete v1.2.0 --confirm-id <已核实的发布ID>`。该命令只请求删除 Release。Git 标签另查，删除标签需要单独授权。
