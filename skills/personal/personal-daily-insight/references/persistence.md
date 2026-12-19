# 资料维护

在使用者的项目根用 Node.js 22.14+ 运行[文章工具](../scripts/articles.mjs)，只用标准库。脚本处理路径、保存、反馈和索引。选题、写作、查证和学习判断由当前调用的助手完成。

## 资料边界

| 项目内路径 | 维护规则 |
| --- | --- |
| `.agents/skills-hub/personal/AGENTS.md` | 安装器维护的固定导航。缺失时先核实项目与安装范围。 |
| `.agents/skills-hub/personal/personal-daily-insight/AGENTS.md` | 首次保存后创建。长期学习线索可编辑。标记之间的文章表由工具维护。 |
| 专属目录下的 `YYYY-MM-DD-中文主题/article.md` | 本地年月日和自动确定的主题。每篇保存可直接阅读的完整文章。 |
| 同篇目录的 `feedback.md` | 用户提供反馈时才建立，按本地日期追加，保留之前的记录。 |
| `temp/skills-hub/personal/personal-daily-insight/` | 按需建立。放草稿和核对原件。用独立文件名防止覆盖未完成的草稿。 |

## 读、写和反馈

在项目根执行以下命令。将示例草稿名和反馈参数换成本次实际值。

```sh
node .agents/skills/personal-daily-insight/scripts/articles.mjs today
```

`today` 只读，输出本地日期和当天所有正文路径。无历史时直接从当前对话开始。若有多篇，默认列出当天的链接，按请求概括相应正文。发现未入索引的文章时，生成前先核对并重建。只要求查阅时直接使用原文并说明缺项。

写好 UTF-8 Markdown 草稿，按[文章模板](../assets/article-template.md)保留首行标题、完整正文和文末三行。主题由标题提取，目录去除路径禁用字符，最多取 60 个字符，正文保留原题。

```sh
node .agents/skills/personal-daily-insight/scripts/articles.mjs save temp/skills-hub/personal/personal-daily-insight/draft.md
```

默认同日复用。仅在明确要求加写时把 `--extra` 加在命令末尾。加写前检查概念与切入点，避免改个标题重复一篇。目录冲突时保留原件，核对主题后再保存。成功时打开返回的正文，沿索引相对链接再核对一次。

```sh
node .agents/skills/personal-daily-insight/scripts/articles.mjs feedback "YYYY-MM-DD-实际主题" "用户反馈的一行摘要"
```

用实际目录名和忠实简短的反馈，保留不确定性，不把推断写成用户原话。索引展示最近一条并链接完整反馈。长期有用的证据按日期和对应文章更新到索引上方的笔记。根据用户的实际回答区分自述、提示后理解和独立迁移。后续方向是建议，可以随新反馈修订。只记录完成任务必要的内容，隐私细节不写进共享项目。

## 校验和恢复

```sh
node .agents/skills/personal-daily-insight/scripts/articles.mjs rebuild
```

命令成功退出 0，失败退出 1 并说明原因。发生中断时先检查实际正文、反馈与索引，不重复追加已经保存的反馈。若存在 `.articles.lock`，先核对所记进程和写入状态，确认是残留锁后才移走。缺失索引或正文写完未入表时，`rebuild` 从有效日期目录的正文与反馈重建表，保留表格外的笔记。整份索引遗失时，独有的手写笔记只能从已有备份恢复。

自动区有手改、标记损坏或正文格式不完整时先保留原件，核对具体差异。把有价值的备注移到手写区或对应反馈，修好正文与文末字段后重建。若必须重新生成整份索引，先另存原文件，重建后再合并手写区。路径为链接或存在冲突时停止写入该路径，报告具体位置和已完成范围。
