# Home 多仓库静态展示站需求原文

| 来源字段 | 本次取得的内容 |
| --- | --- |
| 来源与作者 | 当前 Codex 会话，用户发给 `D:/Document/code/skills-hub` 的调研请求 |
| 记录时间 | 2026-12-02 13:34（Asia/Taipei） |
| 原生身份 | 会话未提供可导出的消息 ID、永久链接、发送及编辑时间。以本文件的原文和当前 Change 定位 |
| 讨论与附件 | 收到以下一条需求，未附文件。正文给出两个官网及一个可读取的本机项目目录 |

## 原始正文

~~~text
请你帮我全面调研一下关于 https://vuepress.vuejs.org/ https://vitepress.dev/ 等类似这种的，我想要做一个 home 的这种静态页面，D:/Document/code/skills-hub/skills/home 简单来说就是，这个就能够以这种HTML等相关的这种vue或者react 都可以我不挑技术栈，只选择最合适的。静态页面，可以展示所有登记的项目，以及登记的 git changelog的记录「注意，是多仓库的」。这个就相当于一个可以完整对外展示的，我负责管理了哪些项目，以及项目的changelog 后续还可以增加上项目的docs等相关的文档。现在是一个调研的阶段，你可以激活相关的技能，并且去全网 github搜索相关的项目等，我需要有一个这个能够进行统一的可视化的展示管理或者部署。这个属于代码层面的，所以以当前的项目架构结构，你看看如何规范目录结构更加合适。好事直接放入到 skills/home 里也不合适，可以初始化的时候，整套也初始化到 .agents/home/website/ 然后当运行相关的home skill 或者有一个定制化特定的skill 就是运行的时候相关的这些信息都会更新到这个上面。你可以参考一下：D:\Document\code\cde-agent\docs\website
先给我创建也给change 给我完整的文档
~~~

## 引用材料

两个官网和本机目录是用户给出的参考指针。项目对照的提交、逐项查阅的文件、外部来源与采用理由见[选型调研](../research.md)。本次需求与已有[项目变更日志 Change](../../feature_2026-12-01-home-project-changelog/spec.md)有关，网站的目标与交付在[本 Change](../brief.md)记录。
