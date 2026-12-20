# 剧本按阶段预检与接续

2026-12-20 从 [NAMEWTA/skills-hub](https://github.com/NAMEWTA/skills-hub) 拉取全部开放 Issue，连接器和 GitHub CLI 均只有 [#30](source/github-com-namewta-skills-hub-30.md)。它是 [#29](https://github.com/NAMEWTA/skills-hub/issues/29) 之后的增量，沿用[原接续验收](../../archive/changes/implemented/feature_2026-12-14-tools-playbooks/validation.md) D1–D8。未发现同一来源的另一份记录。

## 分诊

在 Windows、Node.js 24.21.0、`e10df6e` 上用中文路径的隔离项目重建样例。工具目录树为 `c5a8a72b8d9b96303978c16925457a91486f131d`。原 6 项测试全过，各次预检前后文件清单和内容相同。

| 试验 | 旧版实测 | 判断 |
| --- | --- | --- |
| D | 第 3 行仅使用命令 `git-lfs`，退出 2 | 确认误报。匹配器凭连字符猜技能 |
| E | 普通围栏退出 0，引用块误报第 6 行 `illustration-only`，退出 2 | 确认误报。围栏识别遗漏容器前缀 |
| A | 仅改规则，正文未变，规则摘要已变 | 增强。旧版已输出文档摘要，缺自动比较 |
| B | 只改技能内容，输出与 A 完全相同 | 增强。入口缺版本依据 |
| C | 标题改名后旧锚点仍退出 0 | 增强。此前锚点需手查 |
| F | 已安装时两种声明返回相同技能记录 | 增强。缺失时已分流，解析成功后丢失条件 |
| G | 仅链接调查，仍报交付第 9 行缺 `ship-release` | 增强。旧版按整份规则递归 |

七项均可复现，无失实项。未取得 Huhu 私有项目，引用计数只保留为报告者观察。已有执行说明涵盖授权和回执核对，补足可执行检查、案例与接续走查。分诊类别为缺陷并含关联增强，沿用原单。

[行为规格](spec.md) · [方案取舍](decisions.md) · [计划](plan.md)
