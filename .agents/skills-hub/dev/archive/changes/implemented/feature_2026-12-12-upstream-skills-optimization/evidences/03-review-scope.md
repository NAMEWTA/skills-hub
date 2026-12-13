# 03 最终工作区与提交视图

[任务](../tasks/03-review-scope.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

2026-12-12，以 `0a62643` 后的 [dev-review](../../../../../../../../skills/dev/dev-review/references/two-axis-review.md) 及[报告模板](../../../../../../../../skills/dev/dev-review/references/review-report.md)为准。两轴固定同一个基准、HEAD、合并基点与文件版本。

执行 `node temp/dev/opt-main/practice.mjs`，取独立合成仓库的两次提交、暂存、未暂存、新文件与忽略规则。三点提交差异只含 `mode`。在工作区撤销该开关，`git diff --merge-base` 的净差异只含暂存的 `index` 和未暂存的 `working`。用 NUL 分隔读取未跟踪的 `new file` 和 `unrelated`，只纳入前者，忽略的 `scratch.tmp` 未出现。

按规格和规范分别回读同一集合。新文件含 `defaultSend = true`，规格轴发现默认发送与约定不符，规范轴发现缺少公开说明。再次写入 `working` 后快照摘要改变，基准换成 HEAD 时集合改变，旧结论均不能直接沿用。原件见 `temp/dev/opt-main/practice.log`。这是同一执行者的两轴演练。
