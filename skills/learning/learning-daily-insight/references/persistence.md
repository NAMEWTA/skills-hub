# 资料维护

在使用者项目根用 Node.js 22.14+ 运行[文章工具](../scripts/articles.mjs)（仅标准库）。脚本负责路径、正文保存、追问落盘、反馈追加与索引重建；选题、查证、写作与解答由助手完成。

## 资料边界

| 项目内路径 | 维护规则 |
| --- | --- |
| `.agents/skills-hub/learning/AGENTS.md` | 安装器维护的固定导航。缺失时先核实项目与安装范围。 |
| `.agents/skills-hub/learning/learning-daily-insight/AGENTS.md` | 首次保存后创建。表格外学习线索可编辑；标记之间的自动表格由脚本维护。 |
| `YYYY-MM-DD-中文主题/article.md` | 本地年月日与标题提取的主题目录，保存完整正文。 |
| `YYYY-MM-DD-中文主题/qa-01-追问主题.md` | 用户追问文章内容并形成解释文档时建立，按 `qa-01`、`qa-02` 顺序编号，不覆盖旧追问；索引“追问记录”列直接链接每篇追问。 |
| `YYYY-MM-DD-中文主题/feedback.md` | 用户提供读后反馈时建立，按本地日期追加，保留历史记录。 |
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

按[文章模板](../assets/article-template.md)保留首行一级标题、完整正文与文末三行。默认同日复用，明确加写时在末尾加 `--extra`；主题目录清理禁用字符并截断至 60 字符，正文保留原题。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs qa "YYYY-MM-DD-实际主题" temp/skills-hub/learning/learning-daily-insight/qa-draft.md
```

用户针对今日或往期某篇文章提出追问时，将问题与完整解释写成可独立阅读的 UTF-8 Markdown 草稿：首行保留 `# 追问主题`，建议首段附对应原文链接 `./article.md`，下方写清晰解答与例子。运行 `qa` 自动生成 `qa-01-<追问主题>.md`（依次递增编号，主题截断至 50 字符，正文保留原题）并刷新索引表的“追问记录”列。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs feedback "YYYY-MM-DD-实际主题" "用户反馈的一行摘要"
```

忠实记录简短反馈，保留不确定性；有长期价值的证据按日期和对应文章更新到索引上方手写区，隐私细节不写入共享项目。

## 校验和恢复

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs rebuild
```

成功退出 0，失败退出 1 并说明原因。若残留 `.articles.lock`，先核对所记进程与写入状态确认后再清理。索引遗失或有正文、追问未入表时，`rebuild` 从有效日期目录的正文、追问与反馈重建表格并保留表格外手写笔记。自动区有手改、标记损坏或存在符号链接时停止写入并报告位置。
