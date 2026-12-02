# 02 项目日志与跨仓时间线

2026-12-02 对照用户确认的 V2 检查实际站。真实 Home 的五份有日志登记项目构成五个起止区间、641 条变更。各组仅在标题显示日期，每行显示项目、类别和具体内容。1440 × 960 的 Chromium 桌面测得首行 29.5 像素。默认可见 40 行，展开全部后为 641 行。390 像素深色与 320 像素宽均无横向滚动。禁用站点脚本后全部 641 行与单仓深链接仍可用。

在 `cde-openapi` 同时使用项目、类别“优化”和关键词“游标”，结果唯一，点击定位至单仓 `#entry-2026-10-23_2026-12-01-1-47`。返回恢复筛选，Ctrl+K 和方向键可打开同一条，Escape 关闭搜索并恢复焦点。未知路由返回 HTTP 404 并显示返回首页链接。

隔离 Home 中两仓分别提交两次，使用日志技能的 `freeze`、`snapshot`、`apply` 生成四段和四条真实记录。同日重复区间有独立 ID，按正文保留顺序。分仓 JSON 检查类别、正文与无独立日期字段。另一组小样本核对分类计数、千位分隔、影响标记、关闭某仓日志和同日期重复区间。对已构建目录的 HTML、JSON、脚本及索引检查本机绝对路径、内部链接、未登记项目和私有分组标记。模拟原始 HTML 与 Vue 表达式进入单仓文本时只展示字面内容。

VitePress 首轮浏览器核验发现客户端重挂载替换了已绑定交互的 DOM。正式使用 VitePress MPA 构建，静态 HTML 仍由主题渲染，筛选、搜索和主题由页面脚本增强。复验上述旅程通过。原件见 `temp/dev/2026-12-02-home-website/integration/implementation/` 的 `browser-results.json`、`production-timeline.png`、`production-mobile.png` 和 `fixture-result.json`。[V2 依据](../prototype-review.md) · [时间线票据](../tasks/02-timeline.md)
