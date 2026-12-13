# 项目卡片与贡献者

在已启用的网站中，`.agents/skills-hub/home/website/` 是下文的工程目录。命令从 Home 根执行。先用 [网站操作](website.md) 确认展示范围和已保存的项目日志。

## 配置首页和项目卡片

把下列字段合入工程的 `site.config.json`。保留已有的 `projectIds`、隐藏设置和站点前缀。示例中只有 `atlas`，使用其他项目时替换为登记时的稳定 ID。

~~~json
{
  "title": "HomeRepo",
  "base": "/",
  "headline": "探索我们的项目",
  "intro": "了解产品的用途和最新进展，认识维护这些产品的团队。",
  "timezone": "Asia/Taipei",
  "publicGroups": ["开发工具"],
  "overrides": {
    "atlas": {
      "featured": true,
      "version": "v2.4.0",
      "summary": "可复用的界面组件与交互示例。",
      "description": "产品团队可以在这里查找组件、查看用法并跟踪每次更新。",
      "accent": "#6053E9",
      "logo": "assets/projects/atlas/mark.png",
      "cover": "assets/projects/atlas/cover.webp",
      "screenshots": ["assets/projects/atlas/workspace.png"]
    }
  }
}
~~~

- `featured: true` 选择首页精选项目。无显式精选时，首页依登记顺序展示最多六张卡片。完整目录保留全部可见项目，支持按公开分组和名称筛选。版本号由展示配置提供。
- `logo`、`cover`、`screenshots` 和 `avatar` 都可省略。缺少素材时使用内置矢量封面、标记和姓名首字符。`accent` 可改变内置封面的主色。建议封面按 16∶9 准备。点开产品截图可放大浏览，左右键换图，Esc 返回项目。
- 使用工程内 `assets/projects/` 和 `assets/contributors/` 下的 PNG、JPEG、WebP 或 AVIF。文件名用英文字母、数字、短横线、下划线和点，子目录名不含点。只复制可见项目和已出现在榜单的作者用到的图片。构建按内容命名，保留原始字节。上传前检查截图中的私密文字和图片元数据。

## 采集与归并

1. 运行 `node .agents/skills/home-website/scripts/activate.mjs --home .`。需要分析时先完成项目日志，再次激活。已同节点的旧项目可直接补采贡献。查看各仓 `contributions` 的 `count` 与本次新增采集量 `collected`。
2. 运行 `node .agents/skills-hub/home/website/scripts/site.mjs identities` 查看本机待归并的作者、邮箱、项目和提交次数。该结果含私有身份。核实账号归属后更新 `contributors.json`，不要把身份表或命令结果发到公开站点。
3. 运行 `node .agents/skills-hub/home/website/scripts/site.mjs audit` 核对各仓覆盖、提交量、行数缺失和待归并数量。运行 `node .agents/skills-hub/home/website/scripts/site.mjs refresh`。修改映射、名称、展示时区或图片只需离线刷新。

下面的 `contributors.json` 将两个经过确认的账号归到同一人。示例邮箱是占位值。用实际核实的邮箱替换，或仅保留准确的项目与作者名组合。

~~~json
{
  "contributors": [
    {
      "id": "wta",
      "displayName": "WTA",
      "identities": [
        {"email": "wta@example.invalid"},
        {"repoId": "atlas", "name": "admin"}
      ]
    }
  ]
}
~~~

- 用小写字母、数字和短横线组成稳定的 `id`。更改公开名时保留 ID，个人链接 `contributors/wta/` 仍然有效。可为个人添加 `"avatar": "assets/contributors/wta.png"`。
- 精确匹配 Git 作者邮箱，忽略邮箱大小写。可以加 `name` 和 `repoId` 限定范围，多个条件需同时命中。无邮箱时必须同时有项目和作者名。项目内规则优先，作者名区分大小写。共享名如 `admin` 不跨仓推断。相同范围的重叠规则和重复 ID 会中止构建。
- 无匹配的作者按项目、姓名与邮箱区分，公开页使用匿名代号。`guest-` 为系统保留前缀。确认身份后补入映射，刷新会重算历史，不会改写原日志。身份表可随私有 Home 做版本管理，先确认仓库的可见范围。
- `contributions/<repo-id>.json` 是含 Git 姓名、邮箱、节点和逐笔统计的本机文件。默认忽略该目录。新机器恢复项目 checkout 后，重新激活即可补采。只保留项目日志、无法访问原仓库时，日志仍可读，贡献区提示缺少明细。

## 指标和热力图

榜单在所选项目和时间范围内按 **提交次数** 排序，可切换为 **新增行数**。同一提交被多条任务引用仍只计一次。每仓单独去重，跨仓合计按作者 ID 汇总。提交归于 Git 作者，日期按 Git 提交者时间换算到 `timezone`。省略时采用首个可用项目区间时区，再退到 UTC。全站和单仓榜分别以相应范围的最新记录日或更晚的提交日为截止日，最近 7 天和 30 天均含截止日。

个人页顶部显示所选项目的累计值。热力图、项目分布和提交列表使用最近 12 个月或选定自然年。每格的颜色对应 0、1～2、3～5、6～9、10 次及以上提交。选中日期可查看当日提交，清除日期恢复所选期间。键盘上下移动一天，左右移动一周，Enter 确认。

每笔普通提交累计 Git 统计的新增文本行。合并提交计一次，新增行按零处理。跳过二进制文件和子模块指针。默认排除仓库根的 `materials`、`node_modules`、`vendor`、`third_party`、`dist`、`build` 和 `coverage`。`overrides.atlas.excludePaths` 可以用仓库相对路径数组**替换**默认清单，空数组表示全部纳入。指定统计起点只计后续历史。缺少可核实行数时显示“未核实”。变更日志仍展示区间首尾差异和五类任务。

提交列表默认使用关联任务标题、日期和站内锚点。只有完成公开审查后才设置 `overrides.atlas.publishCommits: true`，以展示经过文字过滤的 Git 标题和前 12 位提交标识。有公开的 GitHub 或 GitLab `repoUrl` 时同时提供提交链接。过滤不能识别所有业务敏感信息。改变此开关或 `excludePaths` 后要重新激活。与新设置或日志节点不一致的明细暂停计入榜单。

## 验收

从首页卡片进入项目，检查简介、封面、变更、提交和项目榜单。由任务打开关联提交，再回到相应任务。检查全站榜和个人页的项目合计，选择活跃日期，核实列表条数与当日格子相符。受众只能取得 `dist/`，其中 `data/contributors.json` 提供公开姓名、稳定 ID、贡献总量、分项目统计和覆盖范围。身份规则、原始邮箱、私有明细、隐藏项目与本机路径留在 Home。
