# 13 错误协议的边界

[任务](../tasks/13-errors.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

[诊断循环](../../../../../../../../skills/dev/dev-debug/references/diagnostic-loop.md)沿消费者追查构造器、别名与间接失败。上游的注释标记只作为有相应规则时的例子。

`temp/dev/opt-main/practice.mjs` 运行四例。直接构造和别名构造都抛出带同一 cause 的错误，按构造器字面名扫描只能发现前者。取消分支保留原 AbortError 身份。有效输入经过限定分支，兜底没有执行。此例只证明所测输入，例外还要核实全部可达输入，不能扩展成项目级豁免。
