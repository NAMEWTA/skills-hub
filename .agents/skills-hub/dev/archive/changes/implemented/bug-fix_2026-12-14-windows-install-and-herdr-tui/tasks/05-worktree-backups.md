# 05 迁移 Git 工作树和安装备份，统一忽略根

[执行报告](../evidences/05-worktree-backups.md) · [追加需求](../source/report.md) · [S5](../spec.md) · [V9–V12](../validation.md)

## 复现与诊断

在临时项目建立名为 cde-branding-upstream 的真实关联工作树。分别让它归属当前仓库和另一个仓库。旧版 scripts/init-persistence.mjs 会在整体移动 dev 前发现外部 Git 指针并停止。保留对不明检出的保护，给能核实归属的工作树增加独立迁移步骤。不要通过移除 .git 文件让预检通过。

## 实施顺序

1. 统一解析主检出下的路径。盘点两代工作树根、旧备份批次和目标占用。在任何写入前检查符号链接、嵌套仓库、Git 登记、未提交内容、已跟踪路径与忽略规则。预览列出每项来源、目标、归属及不能处理的原因。
2. 写入前保存原忽略文件字节，确保目标受保护。核对每个检出的 .git 指针、Git 公共目录、工作树清单和反向登记。从主仓或已核实且在授权范围内的所属仓执行 `git worktree move`，保留分支或 detached HEAD、索引、未暂存及未跟踪文件。外仓未获授权、锁定、含不支持的子模块、指针失效或目标冲突时，给出所属仓和下一步，保留原件。禁止直接改 Git 元数据。
3. 分离工作树后再迁移其余 dev 资料，避免嵌套重复搬迁。按批次迁移历史备份，保留目录名、文件字节、链接原文与恢复位置。区分历史批次与本轮事务备份。新建、列示、恢复和失败提示共用新路径。
4. 按操作顺序记账并逆序回滚。回滚工作树仍用所属仓 Git 命令。逐项验证登记和数据，未恢复项保留实际路径、保护规则和恢复说明。成功后只撤销已确定归属且不再使用的旧忽略规则。
5. 同步 install.mjs、scripts/init-persistence.mjs、CLI 帮助、根 .gitignore、导航模板、dev-worktree、dev-workflow、tools-doctor、安装与持久化指南。更新 tests/worktree-integration.test.mjs、tests/project-migration.test.mjs、tests/install.test.mjs 及相关初始化和打包断言。

## 完成条件

通过 V9–V12 并复验 V2、V4、V5 的备份与恢复路径。所有运行目录清理逻辑排除工作树和恢复备份，不能因放入 temp 而按普通缓存删除。
