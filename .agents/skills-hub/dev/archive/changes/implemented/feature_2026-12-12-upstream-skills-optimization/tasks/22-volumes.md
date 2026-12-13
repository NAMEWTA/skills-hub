# 22 统一目标卷、容器引用与只读检查

检查或清理开发卷时不会把根分区的余量当成目标卷结果，也不会误判停用容器仍引用的数据。

[规格 R5](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/22-volumes.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

按 Speculo 的 Linux、Windows 和健康检查共 6 条旧映射复核。统一基线、候选、执行和验收用的真实卷与 inode。保留根分区案例，删除“只报根分区”这一通用限制。对多视图去重。用量与目录合计不符时检查删除后仍打开的文件、快照、保留空间和挂载遮蔽。

先核实容器 context、daemon 和存储位置。保护集合按全部容器与卷引用计算，运行中集合只做健康回归。health-audit 直达平台判据和取证方式。Windows 保留精确授权、工具链保护与 WSL 独立选择。

## 验收

- 隔离样例中根卷正常但开发卷空间或 inode 告急。只读报告识别实际故障卷，不产生清理、副本或主机修改。
- 已停止容器唯一引用、无引用但有保留要求、只许检查构建缓存分别验证。不得因释放量不足扩大范围。
- Windows 检查目录联接越界、活动虚拟磁盘、锁定文件与服务维护中情形。结果与平台前提分开记，不在用户真实主机试删。

## 核对入口

[skills/system/system-cleanup/references/linux-cleanup-policy.md](../../../../../../../../skills/system/system-cleanup/references/linux-cleanup-policy.md) · [skills/system/system-cleanup/references/linux-cleanup-workflow.md](../../../../../../../../skills/system/system-cleanup/references/linux-cleanup-workflow.md) · [skills/system/system-cleanup/references/development-caches.md](../../../../../../../../skills/system/system-cleanup/references/development-caches.md) · [skills/system/system-cleanup/references/platforms.md](../../../../../../../../skills/system/system-cleanup/references/platforms.md) · [skills/system/system-inspect/references/health-audit.md](../../../../../../../../skills/system/system-inspect/references/health-audit.md) · [skills/system/system-inspect/references/platform-audit.md](../../../../../../../../skills/system/system-inspect/references/platform-audit.md)
