# 发布前分支核对

基线为 main 的 `be25976b6cfac80a0fe22cf56a1f0414f972dea4`。GitHub 返回三个非 main 分支，均未受保护。

| 分支和提交 | 与基线比较 | 处理依据 |
| --- | --- | --- |
| `dev-ui-refinement-20261204` · `b111075` | 独有 0，落后 3 | main 已包含该分支的全部提交。 |
| `issue-22-session-history` · `832c27c` | 独有 0，落后 42 | main 已包含该分支的全部提交。 |
| `materials/upstream-2026-11-26` · `43552f68` | 独有 1，落后 54 | 当时的材料已由 PR #23 集成。以原提交为第二父提交归并，保留 main 后续更新的文件。 |

资料候选相对共同祖先 `f23ba949` 改动 1,452 个路径，其中 1,418 个属于材料或第三方声明。比对 [PR #23](https://github.com/NAMEWTA/skills-hub/pull/23) 的集成提交 `63d72c303f`，其中 1,412 个相同，另外 6 个是 5 份清单和第三方声明。原件与中文对照已经纳入。其余 34 个项目记录可在主线归档中追踪。此前的[交付记录](https://github.com/NAMEWTA/skills-hub/blob/be25976b6cfac80a0fe22cf56a1f0414f972dea4/.agents/dev/archive/changes/implemented/process_2026-11-26-materials-upstream-dev-ops-review/evidences/03-github-delivery.md)也指明了该候选提交的归属。

历史归并提交为 `deddba1b6337569d2c098ec2e793170ace275d5b`。其 Git tree 与基线完全相同。清理使用仓库既有工作流，在删除每个分支前重新核对提交、保护状态及 main 的包含关系。

发布源码 `6dafc56f8068107ca0729933d2ce73020c34d152` 推送后，逐一用完整提交 SHA 从各分支比较到 main。GitHub 返回三个分支的 `behind_by` 均为 0，main 分别领先 6、45 和 56 个提交。三个分支仍指向表中原提交，均无保护，可交给清理工作流。
