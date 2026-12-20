# 个人方法

`personal` 收录自己总结、反复使用的方法。每个技能按完整安装名维护独立资料。第一项是[每日认知拓展](../../skills/personal/personal-daily-insight/SKILL.md)。

## 在希望长期保存文章的项目安装

需要 Node.js 22.14+。在目标项目根从源码运行以下命令，任选一种。替换为实际源码路径。

```sh
node /path/to/skills-hub/install.mjs install --domain personal
node /path/to/skills-hub/install.mjs install --skill personal-daily-insight
```

技能使用当前项目的文章历史。希望连续学习时，在同一个项目调用即可。文章、追问和反馈可能随该项目进入版本管理，涉及私人经历时选择合适的项目并省去无关的敏感细节。

## 直接调用

| 你可以这样说 | 会得到什么 |
| --- | --- |
| `$personal-daily-insight 今天的认知拓展` | 跨领域随机选题并保存一篇中文文章，回复链接、摘要和一个思考题。当天已有文章时直接打开已有内容。 |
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
└── personal/
    ├── AGENTS.md
    └── personal-daily-insight/
        ├── AGENTS.md
        └── 2026-12-19-为什么等车总比预计久/
            ├── article.md
            ├── qa-01-为什么按时刻抽样会偏长.md
            └── feedback.md
```

专属 `AGENTS.md` 上方可以补充兴趣、困难和独立运用的实例。表格按日期列出文章链接、学科、核心概念、追问记录链接、反馈和后续方向。重装保留这些内容。正文和追问草稿按需存入 `temp/skills-hub/personal/personal-daily-insight/`。其他个人技能可在自己的目录内采用不同记录方式。

文章或追问已保存但索引遗失时，按[资料维护](../../skills/personal/personal-daily-insight/references/persistence.md)核对原件后运行以下命令。

```sh
node .agents/skills/personal-daily-insight/scripts/articles.mjs rebuild
```

重建会从正文、追问文档和反馈恢复表格。手写笔记只保存在专属索引中，整份索引丢失时需另从备份找回。
