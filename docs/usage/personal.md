# 个人方法

`personal` 收录自己总结、反复使用的方法。每个技能按完整安装名维护独立资料。第一项是[每日认知拓展](../../skills/personal/personal-daily-insight/SKILL.md)。

## 在希望长期保存文章的项目安装

需要 Node.js 22.14+。在目标项目根从源码运行以下命令，任选一种。替换为实际源码路径。

```sh
node /path/to/skills-hub/install.mjs install --domain personal
node /path/to/skills-hub/install.mjs install --skill personal-daily-insight
```

技能使用当前项目的文章历史。希望连续学习时，在同一个项目调用即可。文章和反馈可能随该项目进入版本管理，涉及私人经历时选择合适的项目并省去无关的敏感细节。

## 直接调用

| 你可以这样说 | 会得到什么 |
| --- | --- |
| `$personal-daily-insight 今天的认知拓展` | 自动选题并保存一篇中文文章，回复链接、摘要和一个思考题。当天已有文章时直接打开已有内容。 |
| “换个领域，再来一篇” | 同一天另选主题，新建目录，保留前一篇。 |
| “找回上次讨论抽样偏差的文章” | 从历史索引查找并回看原文。 |
| “记录一下，刚才那篇我能算出结果，但还不会判断应该按谁来抽样” | 保存对应文章的反馈。下一篇可以用对照案例练习选择抽样单位。 |

按需调用即可，没有后台定时任务。助手结合对话、以往文章和实际反馈，在熟悉的经验上增加一个需要提示的新判断。第一次没有阅读历史也可以开始。文章通常为 1500～2500 个汉字，可用 WebSearch、网页阅读和论文检索等工具核实关键事实，正文给出实际查阅的来源。写过的文章会标为“已生成，待反馈”，读者的反馈和独立运用才为后续难度调整提供依据。

## 在哪里找到文章

以下是一次调用并补充反馈后的示例。安装时只建立统一导航和领域导航。

```text
.agents/skills-hub/
├── AGENTS.md
└── personal/
    ├── AGENTS.md
    └── personal-daily-insight/
        ├── AGENTS.md
        └── 2026-12-19-为什么等车总比预计久/
            ├── article.md
            └── feedback.md
```

专属 `AGENTS.md` 上方可以补充兴趣、困难和独立运用的实例。表格按日期列出文章链接、学科、核心概念、反馈和后续方向。重装保留这些内容。草稿与日志按需存入 `temp/skills-hub/personal/personal-daily-insight/`。其他个人技能可在自己的目录内采用不同记录方式。

文章已保存但索引遗失时，按[资料维护](../../skills/personal/personal-daily-insight/references/persistence.md)核对原件后运行以下命令。

```sh
node .agents/skills/personal-daily-insight/scripts/articles.mjs rebuild
```

重建会从正文和反馈恢复表格。手写笔记只保存在专属索引中，整份索引丢失时需另从备份找回。
