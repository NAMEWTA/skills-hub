# 01 统一项目发布资格验收

2026-12-02 在 `main` 的 `02a203a8bb08578f7c399b40992b00b13ef7126b` 工作树验证。真实 Home 只读输入有 11 个登记、7 个已保存状态，合格集合 5 个。其 5 段及 641 条照原文生成。6 个无状态项目没有公开实体。撤登的 `cde-base` 与 `cde-monorepo` 有历史状态和 Markdown，未生成路由、分仓 JSON 或搜索条目。真实 Home 的 48 个输入与既有制品按 SHA-256 前后核对一致。[票据](../tasks/01-public-projects.md)

`node --test tests/home-website.test.mjs` 的 5 项通过，覆盖登记与状态交集、仅 Markdown、显示开关、旧段、重复标题、歧义和损坏。隔离制品另验证首次或已有成功状态下的 pending、正文缺失、只有部分成功段、损坏状态与整份状态文件缺失。六例刷新失败并保留上一份制品。恢复同样输入后回到 `unchanged`，隔离撤登可同时移除项目页面、JSON 及搜索入口。

可重跑 `node temp/dev/2026-12-02-home-atlas-timeline/integration/implementation/verify-sites.mjs`，证据见同目录 `fixture-results.json` 和 `real-statistics.json`。原 writer 的 `node --test tests/home-project-changelog.test.mjs` 18 个用例通过，覆盖写入中断和恢复。宿主拒绝其中的文件符号链接分支。
