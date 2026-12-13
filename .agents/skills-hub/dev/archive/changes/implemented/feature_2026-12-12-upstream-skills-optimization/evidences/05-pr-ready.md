# 05 草稿与提交绑定

[任务](../tasks/05-pr-ready.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

[实施收尾](../../../../../../../../skills/dev/dev-build/references/implement-task-graph.md)交接最终差异与审查版本，[PR 方法](../../../../../../../../skills/dev/dev-pr/references/pull-request-procedure.md)统一处理模板、关闭引用和写入前后核对。

以 [04 的公开影响](04-public-content.md)作为正文输入，在 `temp/dev/opt-main/practice.mjs` 运行本地 PR 替身。草稿旧正文被替换并保留 `Closes #42`。审查后 head 改变时零写入。只准改正文时只发生一次正文更新。评论已落地但回执超时时回读命中，计一次评论，再进入可审。无 PR 时零写入。在正文过时的样本中再测只准转状态、仅准评论和转状态两例，前者零写入，后者只评论，两例均保留草稿。七例均通过，未关闭工单。

原件见 `temp/dev/opt-main/practice.log`。替身验证动作顺序和去重，未向真实 PR 发送数据。当前任务按用户要求直接推送 main。
