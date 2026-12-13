# 03 校验并交付完整静态制品

整合资格模型、浏览行为和各级统计。交付构建时可验证的候选制品和实际入口证据，覆盖 A3–A7。[01 资格](01-public-projects.md) · [02 体验](02-observation-windows.md) · [04 统计](04-public-statistics.md) · [验收](../spec.md#验收)

## 实施入口

[页面与索引生成](../../../../../../../../skills/home/home-website/assets/website/scripts/render.mjs) 实现 HTML、目录、分仓 JSON 和搜索索引的共同派生。[制品检查](../../../../../../../../skills/home/home-website/assets/website/scripts/artifact.mjs) 与 [整站切换](../../../../../../../../skills/home/home-website/assets/website/scripts/site.mjs) 已有路径校验、输入复读与候选切换，应在这些入口核对新的集合、内容和定位规则。

## 验收

- 隔离构建执行一次撤项和一次重新构建。首页统计、项目目录、公开路由和文件、全站搜索、JSON 的项目集合一致，撤项的详情和分仓 JSON 不留在输出中。核对全量重复段键、缺失目标与陈旧搜索索引。
- 手改一条已匹配 Markdown 的文字后重建，针对单仓、时间线、公开 JSON 与搜索核对一份来源的传播。刷新时输入被修改或存在 pending，候选不能切入。恢复后重试可完成且内容一致。
- 浏览最终 `dist` 的根路径、一个带前缀路径和解压直开的入口，核对导航、静态正文、缺页、浏览器历史和窄屏。使用真实 Home 的公开投影核对 5 仓、5 段和 641 条，模拟异常用隔离 Home。
- 执行 `node --test tests/home-website.test.mjs`。模板进入版本分发时，再执行 `npm run check:full` 与 `npm run check:package`，记录实际产物、环境、退出码和人工走查结果。
