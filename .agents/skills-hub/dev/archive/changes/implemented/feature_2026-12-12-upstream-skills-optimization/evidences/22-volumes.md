# 22 目标卷、容器和只读盘点

[原票](../tasks/22-volumes.md) · 以 main 的 `0a62643` 为起点，在当前工作树核对。Windows、Node.js v24.21.0。运行原件位于本机 `temp/dev/opt-domain/`。

[Linux 策略](../../../../../../../../skills/system/system-cleanup/references/linux-cleanup-policy.md)与[工作流](../../../../../../../../skills/system/system-cleanup/references/linux-cleanup-workflow.md)统一按实际挂载点做基线和验收。保留根分区实例，补多视图去重、已删仍打开的文件、快照、保留空间与挂载遮蔽的调查条件。Windows 的只读查询不创建清单。[健康审计](../../../../../../../../skills/system/system-inspect/references/health-audit.md)分开链接判断依据和可执行命令。只读脚本在非 Windows 且计数有效时报告 inode。

## 实测和演练

- `node --test --test-concurrency=1 --test-name-pattern="只读主机快照" tests/runtime.test.mjs` 通过 1 项。真实目录成功且输出不泄露路径，缺失目录返回 2。见 `inspect.log`。
- `node temp/dev/opt-domain/cases.mjs 22` 从隔离副本调用实际 `inspect.mjs`，用模拟平台与文件系统计数替代 Linux 挂载。根卷剩 90 GiB 和 900 个 inode。开发卷剩 0 GiB 和 200 个 inode。小文件卷剩 50 GiB 和 0 个 inode。未报告 inode 总量的卷不输出虚构数字。调用前后文件集合及标记内容不变。实际 Windows junction 解析到所选目录之外，按工作流保留目标。见 `22.log`。
- 依[容器方法](../../../../../../../../skills/system/system-cleanup/references/development-caches.md)逐项推演。运行容器甲挂载卷 A，已停容器乙唯一引用 B，C 无引用但要求保留。保护清单含 A、B、C，健康基线仅含甲。若只许检查构建缓存，则只读检查缓存，无 prune。即使另获移除乙授权，也不据此删除 B。Windows 逐项检查活动 VHDX、工具链正在使用或锁定、servicing 未完成，均停在对应项。WSL 注销、回收站和重启均未获授权。

未操作真实 Linux 挂载、Docker、虚拟磁盘、服务或用户文件，未验证现场回收量。回读 Speculo 的两条 Linux、两条 Windows 和两条审计映射，保留本地 Node、按对象授权和项目资料位置。
