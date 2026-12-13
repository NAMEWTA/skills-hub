# HomeRepo 交互样站

用户在[会话](source/request.md)中确认了项目门户、区间日志、贡献榜与个人热力图的方案并授权实施。这里记录实施后的可运行版本和本地走查。最终视觉稿尚未由用户另行验收。

## 构建样站

原型基于仓库的实际模板，无独立展示实现。以下命令在仓库根执行。`sample.mjs` 每次创建新的隔离 Home、六个示例 Git 仓库和已保存日志，输出网站工程的绝对路径。它只使用虚构账号和示例数据。

~~~sh
change=.agents/dev/archive/changes/implemented/feature_2026-12-12-home-portal
site=$(node "$change/prototype/sample.mjs")
npm --prefix "$site" ci --ignore-scripts --no-fund --no-audit
node "$site/scripts/site.mjs" refresh
node "$site/scripts/site.mjs" preview --port 47139
~~~

另一个终端可用 `node .agents/dev/archive/changes/implemented/feature_2026-12-12-home-portal/prototype/verify.mjs "$site" http://127.0.0.1:47139/portfolio/` 验证。`site` 使用生成器输出的路径。需要另备 Playwright 和 Chromium。可用 `PLAYWRIGHT_MODULE`、`CHROME_BIN` 指定模块入口和浏览器的绝对路径。静态页面不依赖这两项。

## 实际走查

- 首页用统一的矢量插图、实用指标和产品卡片承接介绍，较长文案平衡换行。项目页区分逐笔贡献和区间统计。
- 390 像素下重新排列筛选器，修复热力图星期列遮挡和版本标签换行。键盘可操作日期、搜索结果及截图预览，清除日期或关闭大图会恢复焦点。
- 保留前缀路由和离线浏览。检查证据见[页面验收](evidences/02-portal.md)。本机截图与离线包保存在 `temp/dev/home-portal/`。
