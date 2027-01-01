# 按会话增量反思核对

[对应票据](../tasks/02-reflection-index.md) · Windows，Node.js 24.21.0，2026-12-31 本地工作树

按[简化决定](../history/spec_history.md#h002)复测。在隔离目录调用安装副本连续写入 1004 个不同的模拟会话，TSV 共 1005 行。默认查询 10 条，按 ID 仍能找回第 1 条，按主题限制为 3 条时只返回 3 条。原清单无待处理项，补入时间较早和时间相同的新会话后两条都能发现。

`node --test tests/dev-session-history.test.mjs` 覆盖按需重读、截断、过期版本、异机与异项目索引、写锁、损坏原表及重装。只验证合成数据。
