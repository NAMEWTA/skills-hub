# 00 调研验证结果

[调研票据](../tasks/00-research.md)已完成。2026-12-02 在 Windows 上用两个本地 Git 仓库生成了三段正式格式的 Home 日志，并在缺少项目 checkout 的另一份 Home 资料上生成 VitePress 静态站。公开网站的业务实现、自动刷新和线上部署留在后续票据。

## 版本与材料

| 对象 | 实际依据 |
| --- | --- |
| skills-hub | `43440e5b2e485a1a2982272ba8bb4672091b1def`，`@namewta/skills-hub@0.1.47`。当前仓未建立真实业务 `.agents/home/`，使用隔离资料 |
| 参考工程 | `cde-agent@3fe49a3bfcd56d7d27bf6c785e64f3ecab9b49e5`。回读实际目录、配置、锁文件、构建及验证脚本，未运行该工程的构建。文件对应关系见[参考工程对照](../research.md#本机参考工程-cde-agentdocswebsite) |
| 运行环境 | Windows、Git `2.47.1.windows.2`、npm `12.0.2`。Node `24.21.0` 运行 Home 资料准备和结果断言。独立的 Windows Node `22.14.0` 执行 VitePress `1.6.4` 构建 |
| 调研来源 | 浏览器访问两个指定官网，检索静态目录、跨仓库 changelog 和多仓文档，使用 GitHub 仓库检索与提交 API、npm registry 元数据复核。实际源码链接和采用范围见[框架和案例](../research.md) |

## 样例与复验方法

1. 用 `home-setup` 的 `saveRegistry` 保存 v2 登记 `atlas`、`beacon` 和参考项目 `quiet`。三个项目共用一个别名。为前两个创建本地 Git 仓库，分别提交两次、一次。用实际 `routeRepo`、`freeze`、`snapshot`、`evidence`、`apply` 生成三段日志。`quiet` 保持无日志。同一天两次保存的 atlas 在正文有两段。
2. 将正式 Home 资料复制到隔离的另一处，原登记的相对 checkout 在那里都不存在。样例从登记集合和日志生成普通公开页面。资料中加入本机目录标记、绝对路径标记。取一个实际内部 OID 和状态字段名作产物检查。用示例用途中的花括号表达式验证普通字符串仍按原文展示。
3. 在隔离 npm 工程精确安装 `vitepress@1.6.4`。分别设置 `base` 为 `/` 和 `/portfolio/`，在全新目录运行 `vitepress build <公开页面源>`。用本机只提供静态文件的 HTTP 服务直读页面和资源，通过浏览器打开 VitePress 自带 `preview` 的子路径样例并实际使用搜索。
4. 在输入中解除登记 `beacon`，保留它的 Markdown，再从空目录构建。对新目录和全量可搜索产物检查旧路径、正文和索引。
5. 另用一个包含 `skills/` 的最小 npm 工程打真实 tarball，同时放置原名及模板名的忽略文件和嵌套锁文件，用 `tar -tf` 查看实际成员。

## 构建与访问结果

| 核验对象 | 观察结果 | 证明范围 |
| --- | --- | --- |
| 域名根、项目子路径 | 两次均成功，每次 **3 个项目、3 个区间、9 份 HTML、47 个静态文件**。样例无项目 checkout 也可构建 | 相同 Home 输入可支持两类挂载位置。无需托管商、GitHub API 或子项目构建服务参与渲染 |
| 直接 HTTP 阅读 | 在两种 base 下各直读 7 个目标，覆盖首页、目录、atlas 详情、两仓日志、quiet 详情与总时间线。都返回 200，HTML 含条目和表格，首页引用的 JS/CSS 可取，未知路径返回 404 | 核对了服务返回的原始 HTML 与链接。404 来自本机静态服务配置，云主机还须单独验收 |
| 同日多段与无日志 | 时间线上 atlas 出现两次、beacon 一次，各条均链接到对应项目日志。quiet 的详情显示“尚无已记录变更” | 能同时保留无日志项目和同日重复的区间标题 |
| 公开边界 | 每次遍历 47 份产物，核对文件名并扫描其中 33 个文本文件，包含 HTML、脚本、CSS 和搜索索引。选定的两个路径标记、内部提交 OID 与 `lastSuccessfulRangeId` 均未出现。用途中的 `{{ 4 + 7 }}` 以文字显示 | 通过了指定样例的字段检查。真实业务自由文本和附件在部署时按发布范围核对 |
| 撤项后重建 | 原始 `beacon.md` 仍在。新产物变成 **2 个项目、2 个区间、7 份 HTML、41 个文件**。新站没有原项目目录，文本产物未找到旧项目路由和其唯一变更句 | 以登记选择项目、从干净目录重建，可以清掉陈旧页面和索引。未测试线上 CDN 撤回 |
| npm 包内容 | npm 12.0.2 的样例 tarball 包含嵌套 `package-lock.json`、`.vitepress/config.mjs` 和 `gitignore.tmpl`，原名 `.gitignore` 未入包 | 正式模板可在初始化时将 `gitignore.tmpl` 写为 `.gitignore`。实际技能 tarball 的安装、升级与换机重建留给票据 01 |

## 两个会改变实施方式的观察

**中文搜索。** 浏览器在 `/portfolio/` 使用默认本地索引查找 `CatalogProbe`，命中 atlas 和项目目录。查询完整句“支持生成跨仓变更报告”命中 beacon 日志段。查询句中短词“跨仓变更”并等结果稳定，只返回总时间线和首页，漏掉 beacon。中文搜索验收要检查目标仓是否可达，不能只检查搜索框和结果条数。[日志票据](../tasks/02-timeline.md) · [稳定版搜索选项](https://github.com/vuejs/vitepress/blob/v1.6.4/docs/en/reference/default-theme-search.md)

**Windows 最低版本。** 第一次用 Node 22.14.0 运行既有日志写入者时，`apply` 返回 `UNSAFE_PATH` 并提示 `.state.lock 已被替换`。对同一未移动的样例锁文件，`lstatSync` 与 `fstatSync` 的 inode 相同，但前者的 `dev` 为 0、后者非 0。在本机 Node 24.21.0 两者一致，同一实验流程成功写出日志。VitePress 构建继续用 22.14.0 且通过。该观察仅覆盖此 Windows 文件系统与这两个版本。后续应由日志方法维护者复验写入兼容性。[锁文件读取代码](../../../../../../../../skills/home/home-project-changelog/scripts/storage.mjs)

过程原件保存在被 Git 忽略的 `temp/dev/2026-12-02-home-website/integration/research-01/`。其中 `probe.mjs` 是实验入口，`site/probe-9EPuKz/verification.json` 保存含撤项的构建结果，浏览器检索使用同一方法生成的 `site/probe-pAI950/out-1/`。本报告保留独立于这些临时文件的输入、步骤和结论。

交付前，`npm run check` 通过。单独检查本 Change 的 10 篇 Markdown，52 处本地引用均可解析，其中 6 处指向实际章节。33 个不同的外部资料链接均取得 HTTP 200。

## 仍需在实施中核实

研究样例覆盖固定格式的一小组区间。完整旧格式处理、自动触发、模板升级、并发及中断恢复、真实用户日志的公开审阅、较大规模下的索引体积和构建耗时，均须在实施票据下验证。托管账号、域名、DNS 和线上撤回未实际操作，未向外发布任何 Home 资料。
