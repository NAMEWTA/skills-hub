# 资料维护

在使用者项目根用 Node.js 22.14+ 运行[文章工具](../scripts/articles.mjs)（仅标准库）。脚本检查新稿格式，管理路径、正文、追问、反馈与索引。助手负责选题、查证、写作、出题和核对作答。只查阅时不写入。只在对话中回答时也不创建草稿。

## 资料边界

| 项目内路径 | 维护规则 |
| --- | --- |
| `.agents/skills-hub/learning/AGENTS.md` | 安装器维护的固定导航。缺失时先核实项目与安装范围。 |
| `.agents/skills-hub/learning/learning-daily-insight/AGENTS.md` | 首次保存后创建。表格外学习线索可编辑；标记之间的自动表格由脚本维护。 |
| `YYYY-MM-DD-中文主题/article.md` | 本地年月日与标题提取的主题目录，保存完整正文。 |
| `YYYY-MM-DD-中文主题/qa-01-追问主题.md` | 用户追问文章内容并形成解释文档时建立，按 `qa-01`、`qa-02` 顺序编号，不覆盖旧追问；索引“追问记录”列直接链接每篇追问。 |
| `YYYY-MM-DD-中文主题/feedback.md` | 有读后反馈或实际自测作答时建立，按本地日期追加。索引显示最新一条并链接完整历史。 |
| `temp/skills-hub/learning/learning-daily-insight/` | 按需建立，存放正文与追问草稿，使用独立文件名避免覆盖。 |

## 读、写、追问与反馈

在项目根执行以下命令，将示例路径与参数换为实际值。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs today
```

`today` 只读，输出本地日期和当天全部正文路径。发现未入索引的正文或追问时提示重建；只要求查阅时先用原文并说明缺项。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs save temp/skills-hub/learning/learning-daily-insight/draft.md
```

按[文章模板](../assets/article-template.md)保留首行一级标题、完整正文、理解自测和文末三行学习线索。默认同日复用，明确加写时在命令末尾加 `--extra`。主题目录清理禁用字符并截断至 60 字符，正文保留原题。

新稿在写入前检查自测前的正文是否有行内 Markdown 来源链接（HTTP 或 HTTPS），以及 `## 理解自测` 下是否恰好有 `1. `、`2. `、`3. ` 开头的三个非空题面，每题一行。脚本不联网，也不能判断来源是否支持主张、题目是否有唯一答案。保存前按[文章写法](article-writing.md)逐项核对。格式不符先修草稿。回看、同日复用、追问、反馈和索引重建不要求给旧文补题或改写来源。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs qa "YYYY-MM-DD-实际主题" temp/skills-hub/learning/learning-daily-insight/qa-draft.md
```

用户针对今日或往期某篇文章提出追问时，将问题与完整解释写成可独立阅读的 UTF-8 Markdown 草稿：首行保留 `# 追问主题`，建议首段附对应原文链接 `./article.md`，下方写清晰解答与例子。运行 `qa` 自动生成 `qa-01-<追问主题>.md`（依次递增编号，主题截断至 50 字符，正文保留原题）并刷新索引表的“追问记录”列。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs feedback "YYYY-MM-DD-实际主题" "用户反馈的一行摘要"
```

将反馈写到题目所在的文章目录，即使作答时已经跨日。每次只追加一行，忠实保留用户的意思。自测记录题号、实际回答、已知提示情况和能确认的判断，例如“第 2 题答 80%，把按记录抽样当成按时刻抽样，提示后改为 50%”。只有读者写明推理时才记具体错因。单纯要提示、索取解答或没有作答，不生成作答记录。另有内容追问时用 `qa` 保存讲解，不把助手的解答算作读者的表现。

没有反馈时保留“已生成，待反馈”。有长期价值的证据按日期和对应文章写到索引上方手写区，区分读过、经提示完成与独立运用。不要手改自动表格，也不要把隐私细节写入共享项目。

## 校验和恢复

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs rebuild
```

成功退出 0，失败退出 1 并说明原因。若残留 `.articles.lock`，先核对所记进程与写入状态确认后再清理。索引遗失或有正文、追问未入表时，`rebuild` 从有效日期目录的正文、追问与反馈重建表格并保留表格外手写笔记。自动区有手改、标记损坏或存在符号链接时停止写入并报告位置。
