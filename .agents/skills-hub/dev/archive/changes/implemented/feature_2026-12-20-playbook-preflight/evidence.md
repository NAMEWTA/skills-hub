# 阶段预检与接续验收

2026-12-20 对照[规格](spec.md)和[来源](source/github-com-namewta-skills-hub-30.md)完成三项工作。[分诊](brief.md)确认 D、E 两处误报和其余五项增强。对照记录如下。

- [引用与范围](evidences/01-references.md)复现旧版两项失败，核实新版本的作用域、行号、条件与既有边界。
- [依赖比较](evidences/02-compare.md)按采用的规则、普通文档和技能入口定位变化，验证跨检出和基线异常。
- [示例与接续](evidences/03-resume.md)按原任务在独立进程两次查证，新增外部写入均为 0。实际完成临时 Git 冲突、权限组合和主线推进后的复验。未用私有项目、生产环境或另一个自主模型验证。

## 发布前检查

Windows、Node.js 24.21.0。包、锁文件与本仓安装标记均为 0.1.76。安装源码与本仓已激活副本一致，三张任务票据与同名报告逐一对应。

| 检查 | 结果 |
| --- | --- |
| `node --test --test-concurrency=1 tests/playbook.test.mjs` | 13 通过，0 失败，0 跳过 |
| `npm run check` | 通过，覆盖入口、引用、持久化、26 个来源和 2607 个文件 |
| `npm run check:full` | 731 项，702 通过、0 失败、29 项按环境和运行条件跳过 |
| `npm run check:statechart`、`npm run check:upstream` | 通过，含固定语料回放和实际 Chrome 运行 |
| `npm run check:package` | 通过，实际包 84 个技能、2054 个分发文件，隔离安装与复装通过。Windows 因 EPERM 跳过 84 个 Claude 链接 |

前两轮完整回归各有 1 项失败。第一次 Home 路由读取 Git 分支超时，第二次 Home 知识索引重命名临时文件遇到 EPERM。单独重跑对应文件分别为 14 通过、2 跳过和 16 通过、1 跳过。最终仅限制本次测试进程可用的处理器数，沿用原命令和全部断言，不修改 Home 代码或系统配置。

## 归档记录

2026-12-20 按 `implemented` 和主类型 `feature` 归档。完善剧本分阶段引用预检、依赖比较与接续判断。交付范围、验证结果和未验证事项以上述验收及同名报告为准。

原路径为 `.agents/skills-hub/dev/changes/2026-12-20-playbook-preflight/`。归档路径为 `.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-20-playbook-preflight/`。
