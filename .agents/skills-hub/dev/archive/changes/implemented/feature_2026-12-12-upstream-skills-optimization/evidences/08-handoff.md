# 08 据当前事实恢复交接

[原票](../tasks/08-handoff.md) · 以 main 的 `0a62643` 为起点，在当前工作树核对。Windows、Node.js v24.21.0。运行原件位于本机 `temp/dev/opt-domain/`。

[模板](../../../../../../../../skills/dev/dev-handoff/assets/handoff.md)开头保留撰写时间的原始精度，单列资源采样和当时停点。[接续方法](../../../../../../../../skills/dev/dev-handoff/references/session-resume.md)要求保留历史理由，按最新可核实的分支、PR、工单、负责人、回执及授权修订受影响动作。

## 接续演练

输入为 10 月 3 日仅知日期、时区未知的旧交接，分支 `feature` 停在 `1100abc`，PR 8 待合并，Issue 7，负责人甲，切换回执未核。按新方法逐项演练，没有外部动作。

| 新观察 | 处理 |
| --- | --- |
| PR 已合并，分支前移 | 取消再次合并，按合并结果及后续差异复核受影响证据，保留仍有效结论。 |
| Issue 读取失败，甲未回传切换结果 | 工单状态待核，保留原占用并向原任务入口查证。既不重派甲也不推断切换失败。可继续已授权的独立文档核查。 |

`node temp/dev/opt-domain/cases.mjs 08` 在临时工作根使用实际 Home 历史与知识工具。现行主题从红组更新为蓝组后，按旧日期查询仍返回原红组事件、`reported-unverified` 状态及日期精度，未补虚构时分秒。见 `08.log`。回读 [Home 协调](../../../../../../../../skills/home/home-workflow/references/coordination.md)、[历史](../../../../../../../../skills/home/home-history/references/history-method.md)、[现行知识](../../../../../../../../skills/home/home-knowledge/references/knowledge-method.md)，已区分发生、整理、核验和修订时间，并保留证据指针、互链和原负责人，未新增日程、派遣或写入机制。

## 隔离回归

逐套运行 `node --test --test-concurrency=1 tests/<名称>.test.mjs`。home-history 19 过、1 跳，home-knowledge 16 过、1 跳，home-tasks 8 过，包含失联保持占用、陈旧观察和并发争用。两项符号链接用例受 Windows 权限限制。见 `home-history.log`、`home-knowledge-final.log`、`home-tasks.log`。

首次组合运行遇到索引替换 EPERM，且一次并发预留结果为 0 个成功；换临时位置后另有 topic 文件替换 EPERM，知识排除单跑曾返回 partial。初始日志为 `home.log`、`home-next.log`、`home-proto-default.log`、`home-knowledge.log`。同版独立复验上述场景通过，未定位全部间歇失败的原因，未修改锁或重试机制。未对真实 PR、Issue 或派遣后端执行恢复。

组合复验也出现过历史索引更新、协调视图和预留断言失败，见 `recovery-verification.log`。使用只记错、原样抛出的本机诊断模块观察到 `index.md` 和 `status.tsv` 原子替换时出现 EPERM。8 组独立新目录中各启动两个实际预留进程，每组均只有一个 reserved，另一方 BUSY。独立文件替换对照 240 次未复现，不据此给 0 次预留或 partial 推定根因。见 `home-trace.log`、`rename-failures.log`、`contention.log` 和 `io.log`。

最终将进程的 `TEMP` 和 `TMP` 指向本机 `temp/dev/opt-domain/`，不加载诊断模块，运行 `node --test --test-concurrency=1 tests/home-history.test.mjs tests/home-knowledge.test.mjs tests/home-tasks.test.mjs`，45 项中 43 过、2 跳、0 失败，见 `isolated-final.log`。此轮通过不排除 Windows 文件替换仍有间歇风险。

## 集成复查

`temp/dev/opt-main/merge-full.log` 中 Home 任务回执用例在替换 topic.md 时返回 EPERM。另一次专项执行中该例通过，又有两例在替换 status.tsv 或 topic.md 时失败。隔离试验比较了只重试替换的办法，每次重读两侧内容。模拟短暂失败能恢复，但三轮实际观测中 25 组受阻替换在三次等待后仍无一恢复。另对普通创建和硬链接创建各做 180 次直接替换，均未复现，未确定占用原因。撤回无效的等待试验，没有引入延迟、覆盖写、自动重派或新依赖。试验副本及注入日志不用于成品验收。

最终运行包复原后，在 `temp/dev/opt-domain/` 隔离 TEMP 和 TMP，串行重跑原有三套 Home 用例，43 通过、2 项链接跳过、0 失败。见 `temp/dev/opt-main/final-homes.log`。此结果和此前的失败都保留，间歇问题仍是现场限制。
