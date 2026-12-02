# 多仓时间线批注与数据方案请求

2026-12-02，用户在同一 Codex 会话中对 Home Atlas V1 的“变更时间线”提出修订。原始图片保留了两处空间标注及对应文字。[批注原图](timeline-feedback.png)

> 也请你以一个全面的视角 针对 D:/Document/code/skills-hub/skills/home/home-project-changelog 这个changelog的要求或者这个配置的要求，进行一个完整的统一化梳理，例如方便 这个静态读取，是json的方式存储每个项目的changelog，或者依然是md等，或者干脆就是 tsv csv 等相关的去维护changelog 然后不同的展现方式。反正整体的规划。针对目前的这个原型，完整的changelog时间线挺不错的，但是我希望的是数据密集，而不是类似现在这样的展示，每一行太空了。[Image #1] 变更时间线，的展现形式你考虑一下如何显示，可以前面有一个项目的字段，方便展示。反正这个是对外展示的，changelog 日志内容很多，所以需要密集一些。具体的你可以参考 D:\Document\code\.agents\home\changelogs 这里面的数据作为示例。

第一处批注要求以两次运行之间的完整区间作为时间范围，举例为 2026.11.30–2026.12.05。具体 changelog 本身没有逐条时间。第二处要求直接列出具体 changelog。此反馈认可跨仓时间线的方向，并要求调整区间含义和每行密度。[现行规格](../spec.md) · [数据方案](../changelog-data.md)
