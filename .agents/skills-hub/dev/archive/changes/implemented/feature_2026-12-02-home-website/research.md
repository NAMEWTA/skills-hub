# Home 静态站选型调研

建议首版锁定 **VitePress 1.6.4**，在一个站内完成首页、项目详情和跨仓库变更。它能把每个项目和日志生成可直接打开的 HTML，还能为后续 Markdown 文档提供导航和本地搜索。Home 已在本地汇总数据，首期内容以文字和链接为主，本仓维护工具可运行在 Node.js 22.14。隔离样例已用该最低版本完成两种部署路径的静态构建。[构建实测](evidences/00-research.md) · [仓库开发约束](../../../../../../../docs/maintenance/development-constraints.md)

## 先确定多仓库指什么

- 项目范围来自 `repos.json`，包括工作项目、参考项目、本地独有仓库、其他 Git 主机以及暂时无法检出的项目。一个项目有多个 remote 或 worktree，目录仍只有一项。名称、别名和分组都不能代替登记 ID。[登记契约](../../../../../../../skills/home/home-setup/references/registry.md)
- Git 取证已经在 `home-project-changelog` 内完成。写入者按每仓的跟踪引用和成功节点续写，可以首建基线、同日续写多段、保留旧正文。查看者可直接读 Markdown。时间线应呈现记录的区间和条目，GitHub Releases 则有自己基于 tag 的发布语义。[日志方法](../../../../../../../skills/home/home-project-changelog/SKILL.md) · [区间口径](../../../../../../../skills/home/home-project-changelog/references/git-ranges.md) · [GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
- 向外发布的是 Home 的项目组合。先以登记清单为左侧逐项匹配日志，才能保留无日志项目，也能识别解除登记后遗留的日志文件。网站构建机可以只持有 Home 资料，各业务仓库继续独立运行。

## 框架比较

下表按本需求评估静态 HTML、构建时数据、项目定制、文档扩展、部署成本和 Node 基线。上游支持的能力来自链接，适配成本和换选条件是对本项目的判断。版本信息核对于 2026-12-02。

| 候选 | 怎样承载这个 Home | 采用成本及适用时机 |
| --- | --- | --- |
| **VitePress 1.6.4** | Vue 主题可做项目卡片，文件路由和构建时数据可生成每仓详情。普通 Markdown 页可进入内建本地搜索。稳定版支持配置站点子路径 | 一套模板、一套锁文件、一个发布目录。归集逻辑由 Home 提供。首选。公开字段须在进入数据加载器前选好，加载器返回的数据会进浏览器包。[稳定版路由](https://github.com/vuejs/vitepress/blob/v1.6.4/docs/en/guide/routing.md) · [数据加载](https://github.com/vuejs/vitepress/blob/v1.6.4/docs/en/guide/data-loading.md) · [搜索](https://github.com/vuejs/vitepress/blob/v1.6.4/docs/en/reference/default-theme-search.md) |
| **VuePress 2** | 默认主题支持 Vue 和静态预渲染，插件可以扩展页面和构建器 | 需要已有 VuePress 专用主题或插件时值得选择。官网指南标注 v2 为 RC。查询时 npm 的 `latest` 为 v1 的 `1.9.10`，`next` 才是 `2.0.0-rc.33`，该 RC 声明 Node ≥22.22.0。v1 插件迁移有额外成本。[VuePress 2 入门](https://vuepress.vuejs.org/guide/getting-started.html) · [迁移指南](https://vuepress.vuejs.org/guide/migration) · [npm 标签](https://registry.npmjs.org/-/package/vuepress/dist-tags) · [RC 包元数据](https://registry.npmjs.org/vuepress/2.0.0-rc.33) |
| **Astro + Starlight** | Astro 内容集合接收结构化数据，自定义页面适合视觉主导的项目门户，Starlight 提供文档布局及 Pagefind 静态搜索 | 若首页演进为丰富作品集，这是首要备选。自定义页与文档集合要分别接入侧栏。本次查询的 Starlight 0.43.2 要求 Astro `^7.2.10`，当时 Astro 7.4.14 声明 Node ≥22.23.4。这对当前最低版本意味着要另锁兼容组合或升级站点构建环境。[内容集合](https://docs.astro.build/en/guides/content-collections/) · [自定义页面](https://starlight.astro.build/guides/pages/) · [搜索](https://starlight.astro.build/guides/site-search/) · [Starlight 元数据](https://registry.npmjs.org/@astrojs/starlight/0.43.2) · [Astro 元数据](https://registry.npmjs.org/astro/7.4.14) |
| **Docusaurus** | React/MDX 可定制首页，多个 docs 插件实例可分别配置路径、侧栏和版本 | 当多个产品各自长期维护多个版本的手册时有优势。首期的日期区间用一组普通内容页即可。若引入 docs 版本快照，需维护各版本文档副本。[多文档实例](https://docusaurus.io/docs/docs-multi-instance) · [版本管理](https://docusaurus.io/docs/versioning) · [源码仓库](https://github.com/meta/docusaurus) |
| **Antora** | playbook 按 Git URL、分支、tag、起始目录收集多个仓库，以组件和版本聚合 AsciiDoc | 当各仓能提供 `antora.yml`、模块目录和 AsciiDoc，并把跨仓版本引用当成主要需求时优先采用。现有 Home 输入是 JSON 和已汇总的 Markdown，引入 Antora 会增加内容适配。[内容来源](https://docs.antora.org/antora/latest/content-source-repositories/) · [playbook](https://docs.antora.org/antora/latest/playbook/configure-content-sources/) |
| **Hugo** | 可用本地 JSON/YAML/TOML 等数据生成静态项目页。Posit 已用 Hugo 搭建多项目目录 | 如果使用者已有 Hugo 模板和构建环境，可沿用。对本仓新模板需要额外分发或准备 Hugo 可执行文件，并维护 Go 模板层。[Hugo 数据源](https://gohugo.io/content-management/data-sources/) · [Posit 工程](https://github.com/posit-dev/open-source-website/blob/b50e319858a497dbdf37ad0c7839ed97b1b16eed/README.md) |
| **Next.js 静态导出** | React 自定义交互空间大，已知项目路径可在构建期生成 HTML。`output: 'export'` 可交普通静态主机 | 当产品首页需要独立设计系统或已有 React 团队时再考虑。项目日志的 Markdown 管道、导航和搜索要自行组合。若再叠加独立文档生成器，会有两套构建、路径和产物合并工作。[静态导出指南](https://nextjs.org/docs/app/guides/static-exports) |

VitePress 官网在调研时展示 `2.0.0-alpha.21`，npm 的 `latest` 是 `1.6.4`、`next` 是该 alpha。本方案以 1.6.4 标签内的文档和实际构建为准。官网在线示例适合探索，升级前重新检查 dist-tags、锁文件、最低 Node 和子路径构建。[官方入口](https://vitepress.dev/) · [npm 标签](https://registry.npmjs.org/-/package/vitepress/dist-tags) · [1.6.4 源码](https://github.com/vuejs/vitepress/tree/v1.6.4)

## GitHub 上有哪些做法可以复用

用公开网页搜索多仓库 changelog、静态项目目录和多仓库文档站，再用 GitHub Repositories Search 核实项目，以提交固定方案依据。以下项目分别回答一个设计问题。

| 项目与查阅内容 | 对 Home 的具体启发 |
| --- | --- |
| **Posit Open Source Website** 把软件编目、项目页和后续学习资料组织在同一门户。Hugo 读取项目元数据，独立脚本同步 GitHub 信息 | 首页和目录回答“我管理什么”，详情页承接日志和文档链接。项目集合沿用 Home 登记，其余数据源可以以后增加。[固定版本 README](https://github.com/posit-dev/open-source-website/blob/b50e319858a497dbdf37ad0c7839ed97b1b16eed/README.md) |
| **DSACMS SuperChangelog** 汇总一个 GitHub 组织内各仓的 CHANGELOG 和活动，分别生成详细周报和简报 | 跨仓时间线显示项目和区间，并链接回该仓全部记录。同日两仓的更新各占一项。Home 已有日志，接入其定时 GitHub 采集或按周改写正文会改变记录口径。[固定版本 README](https://raw.githubusercontent.com/DSACMS/super-changelog/53b7161ccb693bfe256840d59367479106fded08/README.md) |
| **CNCF Landscape2** 从数据文件和展示设置生成可筛选的静态目录，发布构建目录 | 展示策略放网站，项目事实留在登记处。项目分组可用于筛选，外部数据抓取和完整生态图谱超出 Home 首期所需。[固定版本 README](https://github.com/cncf/landscape2/blob/edd794cd679cea0b9d3b7ffa0b12bf8117d2175b/README.md) |
| **ToolHub** 从选择的 GitHub 项目和 gist 生成静态作品集，可由各仓声明公开网站及文档入口 | 项目页可以先链接原有 docs。Home 使用者可以单独提供公开网址，仓库无需先加一份专有配置才能登记或展示。[固定版本 README](https://github.com/svandragt/toolhub/blob/a45bd5350ad1c276e7c14bda5a9abce8c0ed1120/README.md) |

## 本机参考工程 cde-agent/docs/website

只读检查了 `D:/Document/code/cde-agent` 的 `main`，提交 `3fe49a3bfcd56d7d27bf6c785e64f3ecab9b49e5`。检查范围内 `docs/website/` 和 `scripts/website/` 的 Git 状态无改动。下列路径相对该仓库，足以在同一提交复查。

| 实际文件 | 观察到的做法 | Home 的取舍 |
| --- | --- | --- |
| `docs/website/package.json`、两份应用锁文件、`homepage/next.config.ts` | 文档用 VitePress 1.6.4，首页用独立 Next.js 静态导出。首页锁定的 Next 是 16.2.9。README 推荐以 Node 24 构建这个组合 | 沿用“站点依赖有自己的包和锁”。Home 目录、时间线、详情共享同一导航和数据，首期只维护一个应用 |
| `docs/website/.vitepress/config.mts`、`docs/website/shared/` | 文档使用 `base: '/docs/'`、显式排除非内容目录、启用本地搜索，并共享导航样式 | 站点前缀可配置，主题与业务数据分开。Home 明确构造公开源目录，避免在整个 `.agents/home/` 上跑 Markdown 发现 |
| `scripts/website/build-site.mjs` | 构建首页、检查文档、构建文档、移动 Next 资源，把两套产物合进 `static-site/`，检查后更新发布目录 | 继承“先检查再更新产物”。Home 的工具随网站初始化，单站无需这套资源搬运或对项目外脚本的依赖 |
| `scripts/website/check-site.mjs`、`scripts/website/test-integration.mjs` | 检查公开内容、导航、窄屏、深链接和未知路由 | Home 验收时增加跨仓归属、无日志状态、公开字段和项目子路径。两者分别在各自的产物上验收 |
| `docs/website/07-releases/` | 内容属于一个产品的版本说明 | Home 保留每仓独立的 Git 区间。可以链接项目已有发布页，时间线仍按 Home 的区间记录组织 |

## 选择在哪些条件下会改变

若首页主要是项目、日期和文档导航，优先投资在数据归属、公开边界和可复现的单站构建。若目标改成视觉内容占主导的作品集，先比较 Astro/Starlight 的自定义布局。若主要工作转成由各仓独立维护多个版本的手册，再用两份真实手册比较 Antora 的跨仓组件引用与 Docusaurus 的独立版本。日志规模增大时，先测各项目页和索引的大小、全站构建耗时，再决定是否给时间线分页或拆分索引。默认搜索在中文句中短词上出现的遗漏，已列入实施验收。[实施与验证](plan.md)
