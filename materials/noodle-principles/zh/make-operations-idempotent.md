# 让操作幂等（Make Operations Idempotent）

**原则：** 设计操作时使其无论运行多少次、从何种起点开始，都能收敛到正确状态。每一个修改状态的操作都应回答：“连续跑两次会怎样？如果上次跑到一半崩溃了会怎样？”

## 为什么

CLI 命令、生命周期操作与调度循环运行在崩溃、重启与重试司空见惯的环境中。如果某操作遗留的半成品状态会导致重跑结果不同，每一次重启都会变成一场调试事故。

## 模式

- **收敛式启动**：`noodle start` 扫描 tmux、清理过期状态、接管存活会话——无论上次运行留下了什么，都能收敛到正确状态。
- **基于内容的清理**：`noodle worktree prune` 用补丁等价性（`git cherry`）而非提交祖先关系判断是否安全，重跑收敛到同一状态。
- **自愈锁**：合并锁文件通过基于 PID 的过期锁检测，确保崩溃进程遗留的孤立锁能被自动回收。
- **幂等调度**：失败执行者以 `task-1-recover-1`（受最大重试次数限制）重启；每次执行完成后重新生成 mise，保证输入新鲜、防止过期状态累积。

## 检验问题

发布任何修改状态的操作前，先问：
1. 连续运行两次会发生什么？
2. 上一次在任意可能的中断点崩溃会发生什么？
3. 重新执行是否收敛到同一个终态？

只要任一回答是“取决于上次留下了什么状态”，该操作就缺少对账（reconciliation）步骤。

## 与其他原则的关系

- 在设计期预防一类根因（半途而废），延伸了 [[principles/fix-root-causes]]
- 通过让状态自愈而非依赖事后排错，与 [[principles/fix-root-causes]] 互补
- 不同于 [[principles/encode-lessons-in-structure]]（后者关注如何把规则编码，而非操作收敛设计）
- 不同于 [[principles/boundary-discipline]]（后者关注校验边界放在何处，而非收敛行为）

另见 [[codebase/adopted-session-reconciliation]]、[[codebase/worktree-prune-patch-equivalence]]、[[codebase/worktree-gotchas]]
