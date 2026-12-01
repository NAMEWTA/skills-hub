# Git 来源与冻结证据验证

对应 [02 从实际跟踪引用采集冻结证据](../tasks/02-tracked-sources.md)。以真实临时仓库执行 `tests/home-project-changelog.test.mjs`。

- 主远端 `board` 的默认分支 `development` 覆盖首次无偏好的情景。实际 checkout 为 linked worktree 的 `local-review`，另有 `origin` 镜像。远端在冻结后推进时，当前取证仍停在所观察的 OID。源项目当前分支、HEAD、索引及未提交内容沿原状态。
- 远端移走后联网冻结返回 `REMOTE_UNAVAILABLE`。明确使用相同跟踪引用的缓存时继续保存，并在 Markdown 说明远端新鲜度。替换主 fetch URL 后旧路由被拒绝。
- 包含早日期支线、相同标题及冲突解决的 SHA-256 仓库产出完整提交集合。对 merge 的各父节点取证可见解决文件。独立 squash 与 cherry-pick 测试仅计入实际进入跟踪分支的提交。
- 统计测试包含中文和空格路径、重命名、二进制数据、文本增删、同区间加入再撤回和跨区间回退。换行文件名由可创建该文件的非 Windows 主机测试。
- 深度为 1 的克隆阻止不完整全历史。以浅边界为既有游标时，完整增量可写入，累计提交报告未取得。明确补全后从根节点计数。主远端回退时阻止普通续写，按明确理由重建才保存新基线。

本次执行使用标准 Git。
