# Git 与安装备份 · V9–V12

Windows 隔离项目使用真实 Git，旧 dev 根为同仓分支，统一 dev 根为已授权外仓 detached HEAD。两者均以 cde-branding-upstream 建立检出，锁定时拒绝，解锁后预览快照一致。移动后注入导航失败，原路径可继续运行 Git。随后成功迁移，比较 HEAD、分支、暂存差异、工作区差异、未跟踪文件和反向登记。再次预览不迁移。未授权外仓与嵌套检出保留原件。

旧备份两批自定义文件先验证同名冲突，再验证回滚与恢复。相对链接在允许创建的环境中逐字比较。Git 例外阻止不受保护的迁移，已跟踪文件只报告，比较索引字节不变。check-ignore -v --no-index 区分新运行根、temp 其他样本及两个 .agents 子树。旧宽泛规则保留并提示。未用实际 cde-agent 做迁移。

## 发布复验补充

[Windows CI](https://github.com/NAMEWTA/skills-hub/actions/runs/49207827864/job/151380323749) 暴露 Git 长名和 Node 短名不一致。仅在登记路径不同且设备、文件身份与原生解析路径一致时承认别名。以 C 盘实际短名 SKILLS~1 复跑同仓与外仓测试，2 项通过。Windows CI 也实测了相对链接创建与孤立链接恢复。
