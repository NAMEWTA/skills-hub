# 维护与分发验证

2026-12-19，关联[任务](../tasks/02-scripts.md)。Windows、Node 24.21.0。

- 原始 `ec2165e` 与新校验器检查同一组 82 个技能时，复用文件清单和跳过被排除的材料树后，调用 readdirSync 从 4858 次降至 1775 次。冷热缓存不同，不推算对应时间。
- 对基线中 scripts/persistence 的前 10 个对象交错测量 4 次。逐项耗时 387、447、421、409 ms，批量读取并验证耗时 41、36、39、43 ms。逐字节一致，每轮 Git 进程数 10 → 1。材料按 8 MiB 或 1024 项分批，超大对象单独处理。未同步实际远端材料。
- `npm ci --ignore-scripts --no-audit --no-fund` 后运行 `npm run check:full`，711 项中 682 通过、29 跳过、0 失败。复核中发现 doctor 模板首次同步到空目录时需要创建嵌套父目录，已修正，在隔离空项目两次同步 15 个文件，内容一致且重复执行不改 mtime。
- `npm run check:statechart`、`npm run check:package` 通过。真实 tarball 含 2008 个文件，安装 82 项并复验，交互预演使用包内 Worker，Windows 权限使 82 个链接跳过。`npm run check:upstream` 首次通过，并发复测时 Chrome 未及时退出，单独重跑真实 browser-check 和后续运行检查通过。
- 发布和分支清理失败路径使用模拟响应，未对真实分支执行删除。独立 SSH 实验未运行。跨平台和对外发布状态以发布工作流及发布记录为准。

## 0.1.74 复验

首次发布运行 [50434765918](https://github.com/NAMEWTA/skills-hub/actions/runs/50434765918) 和 [50434766063](https://github.com/NAMEWTA/skills-hub/actions/runs/50434766063) 的 Windows 权限模拟失败。原测试替换了主线程的 fs.symlinkSync，安装线程仍调用真实接口。本机本来就缺少符号链接权限，掩盖了这项差异。修正后在测试 Worker 预加载替身，先记录并断言实际目标，再核对 EPERM 警告、本体和链接。保留原标签，按用户决定改发 0.1.74。

本机重新运行完整检查、状态图回放、实际压缩包和上游运行检查，均通过。0.1.74 的包内交互预演、82 项全装与重复安装通过，当前 Windows 权限仍跳过 82 个 Claude 入口。
