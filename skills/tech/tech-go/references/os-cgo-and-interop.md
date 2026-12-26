# Go 系统互操作、原生信号栈与服务迁移

## Linux 加载原生库触发信号栈写坏 Go 堆

- **现象**：纯 Go 进程（即使不用 CGo，通过 `purego` 动态加载 GTK、WebKitGTK、JavaScriptCore 等原生库）在 Linux（x64/arm64）上随机报互不相同的 Go 运行时致命错误：`unknown caller pc`、`unknown ABI part kind`、`found pointer to free object`、`marked free object in span` 或 `non-Go code set up signal handler without SA_ONSTACK flag`。
- **根因**：JavaScriptCore 等原生运行时会在首次脚本交互时懒加载并安装 `SIGUSR1`（GC 停线程扫栈）以及 `SIGSEGV`/`SIGBUS` 处理器，且未带 `SA_ONSTACK`。内核将 1–3KB 信号帧直接压到当前被中断的栈上——若主线程正在跑 Go 代码，那只是 Go 堆上极小的 goroutine 栈，溢出瞬间写坏相邻 Go 对象。
- **正确做法**：
  - 为所有非 Go 信号处理器补上 `SA_ONSTACK`；对 `SIGUSR1` 这类原生 GC 扫描信号，仅加 `SA_ONSTACK` 会让 JSC 发现不在原始系统栈而无限重试，须用一小段汇编跳板：先在独立信号栈接住信号，判断被中断时在 OS 系统栈则切回原栈调用 JSC 处理器，在 goroutine 栈上则留在信号栈调用让其安全重试且不破坏 Go 堆。
  - 因为原生引擎常在首次交互时才懒加载并重装信号处理器，须在库初始化后、页面加载时和首次脚本回调后重复检查。
  - **验证**：在目标 Linux 架构上以 `JSC_collectContinuously=1` 对比未修复（数秒必崩）与修复后持续压测无崩且结果正确，补纯库级无显示压力单测。

## 系统调用、文件状态与 Wasm SQLite 驱动

- **用内核表取代高频 `pgrep`/`ps` 派生**：在 macOS/Linux 上每轮派生 `pgrep` 或 `ps -axo` 单次消耗 24–69ms CPU；直接读内核进程表（如 macOS `sysctl` / Linux `/proc`）仅需 ~0.3–0.5ms（快 ~90×），手写字节解析比通用正则快 ~15×。检查文件占用前先用 `fcntl(F_GETLK)` 预筛可把 macOS `lsof` 从 ~280ms 压到 4ms；判断子进程空闲时注意过滤 `git fsmonitor--daemon` 等常驻辅助进程。
- **跨平台文件 stat 细微差**：
  - Windows 上正在被另一进程打开写入的文件，`os.Stat().Size()` 可能滞后于已写入字节。
  - Windows 枚举目录别漏掉 UNC 两段根（`\\server\share\`）与 `\\wsl.localhost\<distro>\`。
  - 缓存只读 SQLite 查询结果必须同时以 `.db` 和 `-wal` 两个文件的 `(mtime, size)` 为键，并**拒绝缓存修改时间落在当前文件系统时钟刻度内的结果**（防同一刻度内第二次写入漏失效）。
- **Wasm SQLite 驱动固定内存帽与 `panic`**：无 CGo 的 Wasm SQLite 驱动对单连接有固定内存上限（如 256MB，与宿主机内存无关），且 OOM 时直接抛 Go `panic` 而非返回 `error`，在后台 goroutine 中未经拦截会直接打崩整个服务。
  - **做法**：在统一的数据库访问包装层将驱动 OOM `panic` 转为普通 `ErrOutOfMemory` 并丢弃该膨胀连接（仅关闭连接才能归还 Wasm 内存），同时不把超大行（如 >8MB）放进 SQLite 的 JSON 展开 + `ORDER BY` 排序，先查 ID 再单行取回由 Go 解析；后台批处理每项单独推进游标，防止一条毒丸数据每次重启反复打崩服务。

## 从其他语言向 Go 渐进迁移的契约守门

- **双实现黑盒对照**：先用同一组黑盒请求（含正常、缺字段与 `null`/三态 `false`、分页边界、失败副作用、取消终态、事件广播顺序）同时跑旧服务与 Go 候选服务，单列获准修正的旧缺陷与必须兼容的既有契约。
- **双进程并存期的唯一写入与联合查询**：按资源明确唯一写入者防止双写；当部分旧任务仍由原语言进程（如 Node）承接而新任务走 Go 时，列出所有活跃运行任务的聚合路由必须同时查询两进程（对慢进程设短超时防拖死），并把旧进程在**关机/退出清理路径**做过的全部动作一并迁清，不要只迁入口主路径。
- **共享测试向量**：压缩、状态对账、Origin 安全守卫等跨语言不变量用仓库共享的 JSON 测试向量锁定，确保 Node/Go/移动端逐字等价。
