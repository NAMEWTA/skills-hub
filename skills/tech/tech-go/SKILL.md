---
name: tech-go
description: 开发和审查 Go 后端服务、goroutine 与 context 生命周期、database/sql 连接池死锁、内存/GC 与切片保留、缓存与日志增量解析、CGo/PureGo 原生信号栈安全及服务迁移。用于并发死锁、退出漏清状态、常驻内存不降、高分配 GC 抖动、Linux 加载原生库随机堆崩溃或从其他语言迁到 Go 后语义漂移。
---

# Go 服务并发、内存与系统互操作

在实际模块目录先核对 `go version`、`go env GOMOD GOWORK GOOS GOARCH CGO_ENABLED`、构建标签与模块替换。多模块仓库逐个确认调用边界。服务从其他语言渐进迁移而来时，优先沿原实现的失败路径、关闭清理和黑盒行为契约对照，而非仅对照主路径成功用例。

## 按症状读取专项参考

| 遇到的现象 | 读取参考 | 优先取得的证据 |
| --- | --- | --- |
| 并发一高整服卡死连 `/health` 都不通、退出丢进行中状态或关机卡 3 秒、取消后收尾广播丢失、启动期误触发降级回退、`go build` 过但测试坏了 | [并发、Context 与 SQL 连接池](references/concurrency-context-and-sql.md) | `kill -QUIT` goroutine 栈、`SetMaxOpenConns(1)` 与 `-race` 复现 |
| 常驻内存越用越大、短字符串钉死大缓冲、`s[:0]` 留住峰值对象、空闲轮询 CPU 高、60MB 日志读取分配 700MB、`sync.Pool` 膨胀、`image/jpeg` 竖图躺倒 | [内存、GC、缓存与解析](references/memory-gc-and-caching.md) | `pprof -inuse_space`/`-alloc_space`、retainer 路径与 `GODEBUG=inittrace=1` |
| Linux 加载 GTK/WebKit/C 库随机报不同 Go 运行时致命错、定时查进程/Git 吃满 CPU、Wasm SQLite OOM panic 崩整服、迁移后接口语义漂移 | [OS、原生库信号栈与迁移互操作](references/os-cgo-and-interop.md) | `SA_ONSTACK` 检查、压力对照、黑盒双实现比对 |

## 排查与改动原则

1. **每次堆栈不同的 Go 运行时致命错误（`found pointer to free object`、`unknown caller pc`），优先当原生库写坏堆查**，切忌盯着崩溃堆栈那行 Go 业务代码瞎改。
2. **串行改并发必按「单连接 / 最低资源上限」压测**：一次占两个 `database/sql` 连接或持锁等回调在串行与小规模测试下永远潜伏，并发一超池上限就全服死锁。
3. **性能优化同时看 `inuse_space`、`alloc_space` 与完整堆引用链**：`alloc_space` 抓短命拷贝风暴，完整堆 retainer 图才能抓出 `s[:0]` 尾指针和长寿缓存钉死。

## 验证与交接

在受影响模块运行：

```sh
go vet ./...
go test -count=1 ./...
go test -race -count=10 ./<pkg>
```

分别报告交叉编译、竞态检测、单连接池测试与目标平台实跑结果，不以 `go build ./...` 代替测试编译与运行。本技能不新建独立技术资料目录。
