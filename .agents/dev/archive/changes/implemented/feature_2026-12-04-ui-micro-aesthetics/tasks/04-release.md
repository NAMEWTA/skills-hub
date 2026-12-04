# 04 GitHub 与发布

依赖03。用户已授权 main 提交、push、核对关闭已完成 Issue 和 patch Release。通过连接器创建保持远端父提交的 Git commit，以 expected_sha 和非force更新 main；回读确认。#24、#26按照当前源码与历史实际证据关闭，#25保留；#27待完整实施验收后关闭。0.1.52→0.1.53，沿用 main 版本变化触发发布，核验 tag、精确 SHA、公开 npm 完整性与 Release 的 tgz/SHA256SUMS。首次远端实际结果后写同名证据；发布收据按仓库约定存 deploy/npm/releases。
