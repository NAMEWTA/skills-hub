# 团队执行（Team Execution）

负责人（Lead）只做编排——**不亲自实现**。研究通过子代理完成，所有实施全部委派给团队成员（teammates）。

1. **负责人工作树**：如果当前已在工作树中则复用，否则执行 `noodle worktree create plan-<N>-lead`
2. **建队**：`TeamCreate`——所有任务都经由该团队的任务清单流转
3. **成员独立工作树**：`noodle worktree create plan-<N>-phase-<M>`
4. **启动成员**：调用 `Task`，传 `mode: "bypassPermissions"`、`team_name`、工作树路径、范围与领域技能名。始终启动全新代理以保持上下文干净。
5. **成员提交**：成员各自在自己的分支提交
6. **合入前审查**：合入前为每位成员的改动启动审查代理，对照计划逐项复核
7. **成员合入负责人工作树**（而非 `main`）：
   ```bash
   git -C .worktrees/plan-<N>-lead merge <teammate-branch>
   noodle worktree cleanup plan-<N>-phase-<M>
   ```
8. **验证集成结果**：在负责人工作树中验证组合结果（见下方验证步骤）
9. **负责人合入 `main`**：`noodle worktree merge plan-<N>-lead`

后续阶段依赖的基础阶段：先执行并在负责人工作树提交，再从该提交起点创建成员工作树。
