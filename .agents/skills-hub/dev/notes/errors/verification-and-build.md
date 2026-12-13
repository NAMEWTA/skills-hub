# Windows 验证与静态制品的常见误判

## 两个文件状态查询可能给出不同设备编号

Windows Node 22.14 上对同一日志锁文件，`lstatSync` 返回 0 设备编号而 `fstatSync` 返回非零，inode 一致。写入者因此将原文件误判为已替换。现行修正限定 Windows 一侧设备编号不可用的情况，继续检查同一 inode、正常文件及路径边界。用最低支持的真实 Node 从工具入口重跑应用和 pending 恢复场景。 [写入存储](../../../../../skills/home/home-project-changelog/scripts/storage.mjs) · [实际 Node 22.14 复验](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/03-refresh-deploy.md)

## Windows 符号链接权限有两种验证边界

真实安装的 EPERM 来自兼容链接创建路径，技能本体仍可用。异常回滚用例还需要测试夹具能实际创建链接，进而模拟路径被改指。遇到这组用例失败，在同主机、同 Node 执行未改动提交的同一用例，记录未经修改的基线结果。对外分别报告技能本体、软链和用例。2026-12-02 核对 `43440e5` 与 `7e26abf`，同两个回滚用例在当前 Windows 权限下失败。[安装指导](../../../../../docs/usage/installation.md) · [当前验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidence.md)

现行回滚测试可以用 Windows 目录联接模拟重定向。联接指向绝对位置，不能替代相对链接在项目整体移动后的可用性验证。生产安装仍只尝试相对目录符号链接。检查 `skipped` 对应的 EPERM 警告、本体文件和退出状态，其他写入出错仍须核对回滚。详见[安装用例](../../../../../tests/install.test.mjs)。

2026-12-03 将同一 tarball 送入本机 Ubuntu 虚拟机，单装、整域与从旧版升级都生成可解析的相对链接，Windows 当时受限的 23 个安装与回滚用例在 Ubuntu 逐项通过。这种核对保留了真实安装路径，也能实际检查 POSIX 子进程的信号与回收。[两端制品与信号](../../archive/changes/implemented/feature_2026-12-03-upstream-dev-methods/evidences/11-routing.md)

## 锁定包名和版本仍需核对实际制品

删除 `package-lock.json` 中的官方 tarball 地址后，空工程安装需要重新查询注册表的版本元数据。实测该路径出现 `ETARGET`，已有节点模块及原 tarball 路径可构建。现有结构检查允许精确包名、版本、官方 tarball 和 SHA-512 组合。实测以实际 npm 包安装新网站，执行 `npm ci` 后用 Node 22.14 构建。后续修改锁或模板时，旧工程重跑可作对照，重新验收应从空依赖目录开始。[锁文件门禁](../../../../../docs/maintenance/skill-quality.md#本地检查与构建) · [实际分发验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/01-catalog.md)

当时的原始运行输出在各轮项目 `temp/dev/`，已迁移项目从 `temp/skills-hub/dev/` 查找。时间与宿主会话指针见[反思记录](../reflection-2026-12-02.md)。
