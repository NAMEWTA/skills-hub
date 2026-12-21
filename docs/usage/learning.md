# 学习与长期复习

想换个领域，选[每日认知拓展](../../skills/learning/learning-daily-insight/SKILL.md)。想学会一件事，选[目标学习](../../skills/learning/learning-tutor/SKILL.md)。两项都能单装，各有自己的索引和资料，不依赖其他领域。

## 安装

需要 Node.js 22.14+。在准备长期存放学习资料的项目根执行。第一行安装两项，后两行用于单装，任选一条。

```sh
npx @namewta/skills-hub@latest install --domain learning
npx @namewta/skills-hub@latest install --skill learning-daily-insight
npx @namewta/skills-hub@latest install --skill learning-tutor
```

从源码使用时，将 `npx @namewta/skills-hub@latest` 换成 `node /path/to/skills-hub/install.mjs`。安装只准备方法和领域导航，首次使用才生成学习档案。学习资料可能随项目进入版本管理，个人学习建议使用私人项目。若明确说“只在对话中回答”，两项都不保存。

## 有目标时怎样开始

| 你可以这样说 | 从哪里开始 |
| --- | --- |
| `$learning-tutor 从零学公务员考试资料分析，每天 15 分钟。先教我增长率。` | 用一个例子讲清增量、比较基准与分母，留一道不同数字的题。会选分母后再练反推与混合表。 |
| `$learning-tutor 带我学 Java，目标是独立写出带测试的统计器。` | 核对 JDK 和已有作品。从预测输出、补写方法到自己处理边界情况。 |
| `$learning-tutor 我会 Python，想学大语言模型，最后自己做一个对照实验。` | 选择应用或实现路线，固定样本和变量，区分预期与实测结果。 |
| `$learning-tutor 按当前提交带我读懂这个开源项目，先追一条命令。` | 从一条可观察行为追到源码和测试，再独立分析另一条路径。 |
| “继续上次的资料分析，今天只有五分钟。” | 先接上次待答题，再从到期项挑最影响下一步的一项。 |
| “这周总是把分母选错，帮我复盘。” | 链接历次原答，辨别是概念混淆、读表失误还是时间压力，再调整下一轮。 |
| “只看 Java 进度和上次没做完的题。” | 只读能力表、复习日期与原文。 |

例如第一课问“上周借出 60 本书，本周 90 本，多出的 30 本跟谁比？”如果答 90，先弄清这是把增量当成本周总数的占比。下一问可以缩小为“哪一周代表原来的一整份？”提示后改对，会记下所需帮助。隔日换成下降情境，检验能否自己选择比较基准。

阶段随表现变化。可能同时在练阅读限时、补增长率公式、复核上周错题。默认的独立水平需要两次不同的独立检查，其中有跨日无提示回忆。要求精通还要能迁移并教给别人。逐项达标后另做混合题和综合任务。只读文章、看解析、问得多或花得久都不会直接升级。

## 更换会话与恢复资料

在同一个项目里说“继续学 Java”即可。目标不止一个时说出课程名。复习由下次调用触发，没有后台提醒。以下路径以 `.agents/skills-hub/learning/learning-tutor/` 为起点，举例中的 ID 为 `exam-data`。

| 文件 | 用途 |
| --- | --- |
| `AGENTS.md` | 查看全部目标，按标题进入各自档案 |
| `exam-data/AGENTS.md` | 找当前阶段、能力证据、复习日期、错题与提示记录、下一步和历次文档 |
| `exam-data/000001-2026-12-21-计划.md` | 找学习范围、时间预算、路线和验收任务 |
| `exam-data/000002-2026-12-21-课堂.md` | 回看讲义、已解例题、来源与待答题 |
| `exam-data/000003-2026-12-21-练习.md` | 回看自己的作答、提示情况、首个错误与下一道变式 |

需要迁移项目时，完整保留各项目标的原件和引用的作品。在新项目安装后，先确认目的目录没有同名记录，再复制档案。可以用下面的只读命令查看全部目标与具体课程。

```sh
node .agents/skills/learning-tutor/scripts/journal.mjs status
node .agents/skills/learning-tutor/scripts/journal.mjs status exam-data
```

索引缺失时确认原件齐全，再用 `node .agents/skills/learning-tutor/scripts/journal.mjs rebuild`。手写内容请保存在课次正文，两层索引由工具生成。详见[记录格式与异常处理](../../skills/learning/learning-tutor/references/persistence.md)、[四种场景](../../skills/learning/learning-tutor/references/scenarios.md)与[研究及取舍](../../THIRD_PARTY_NOTICES.md#目标学习与长期复习)。

## 自由探索怎样开始

| 你可以这样说 | 会得到什么 |
| --- | --- |
| `$learning-daily-insight 今天的认知拓展` | 跨领域随机选题并保存一篇中文文章，回复链接、摘要和一个思考题。当天已有文章时直接打开已有内容。 |
| “今天的认知拓展换个领域，再来一篇” | 同一天另选新领域主题，新建目录，保留前一篇。 |
| “今天认知文章里的降压药例子我没看懂，详细解释一下” | 结合原文与必要查证讲透问题，同时将追问和解答整理为独立文档保存到对应文章目录并挂入索引。 |
| “找回上次讨论抽样偏差的文章” | 从历史索引查找并回看原文及已有追问。 |
| “记录一下，刚才那篇我能算出结果，但还不会判断应该按谁来抽样” | 保存对应文章的反馈。下一篇结合最近发展区微调切入点。 |

按需调用即可，没有后台定时任务。助手以每日跨领域随机拓展新知识为核心，结合已有了解与往期反馈，按最近发展区控制难度，主动联网核实来源并写一篇 1500～2500 个汉字的中文文章。针对今日或往期认知文章的追问默认另存，更新对应索引。要求只在对话中回答时，不创建草稿、文章、追问文档或索引。

## 在哪里找到文章与追问

以下是一次调用、追问并补充反馈后的示例。安装时只建立统一导航和领域导航。

```text
.agents/skills-hub/
├── AGENTS.md
└── learning/
    ├── AGENTS.md
    └── learning-daily-insight/
        ├── AGENTS.md
        └── 2026-12-19-为什么等车总比预计久/
            ├── article.md
            ├── qa-01-为什么按时刻抽样会偏长.md
            └── feedback.md
```

专属 `AGENTS.md` 上方可以补充兴趣、困难和独立运用的实例。表格按日期列出文章链接、学科、核心概念、追问记录链接、反馈和后续方向。重装保留这些内容。正文和追问草稿按需存入 `temp/skills-hub/learning/learning-daily-insight/`。

文章或追问已保存但索引遗失时，按[资料维护](../../skills/learning/learning-daily-insight/references/persistence.md)核对原件后运行以下命令。

```sh
node .agents/skills/learning-daily-insight/scripts/articles.mjs rebuild
```

重建会从正文、追问文档和反馈恢复表格。手写笔记只保存在专属索引中，整份索引丢失时需另从备份找回。

## 从 personal 升级

从 0.1.79 起，领域改为 `learning`，原 `personal-daily-insight` 改为 `learning-daily-insight`。重新安装新名称即可，旧安装和历史不会被自动搬移或删除。若仍能看到旧入口，建议明确点名新技能，核实旧安装没有本地修改后再停用旧入口。

若想沿用旧历史，先备份 `.agents/skills-hub/personal/personal-daily-insight/`。在首次生成新文章前，确认 `.agents/skills-hub/learning/learning-daily-insight/` 尚不存在，将旧目录完整复制到这个新路径，保留索引和日期目录。运行上面的 `articles.mjs rebuild`，核对手写线索、正文、追问链接与反馈。工具先验证旧索引的摘要，再更新自动区。两边都已有记录时分别保留，先比对同日同名正文、追问编号和手写笔记，避免直接覆盖。
