# 03 让两轴审查看到同一份最终差异

规格审查与规范审查共用工作区的最终文件和提交历史，避免错把被撤销的代码当作仍在运行。

[规格 R1](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/03-review-scope.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

保留仅审提交时的 `git diff <基准>...HEAD`。包含工作树时，用 `git diff --merge-base <基准>` 获取最终已跟踪差异，用 `git ls-files --others --exclude-standard` 取得未跟踪候选，读取属于请求范围的内容。脚本消费路径时使用 NUL 分隔。附 `git log <基准>..HEAD --oneline` 与实际比较点。

规格、规范共用范围和版本。并发写入后刷新受影响对象。无 Git 时明确采用的输入和无法回溯的部分。

## 验收

- 在隔离仓库同时放入已提交、已暂存、未暂存、含空格新文件、忽略项与无关项。两轴均能找到只存在于新文件的缺陷，未纳入无关内容。
- 已提交修改在工作区撤销后，仅提交视图仍显示，最终视图不误报。更换基线后旧结论明确失效。

## 核对入口

[materials/mattpocock-skills/zh/engineering/code-review/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/engineering/code-review/SKILL.md) · [skills/dev/dev-review/references/two-axis-review.md](../../../../../../../../skills/dev/dev-review/references/two-axis-review.md) · [skills/dev/dev-review/references/review-report.md](../../../../../../../../skills/dev/dev-review/references/review-report.md)
