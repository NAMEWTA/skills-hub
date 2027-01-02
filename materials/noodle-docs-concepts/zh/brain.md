# 自学习（Self-Learning）

安装 [brainmaxxing](https://github.com/poteto/brainmaxxing) 可为 Noodle 添加这项可选增强。

该技能包会向你的仓库添加一个提交入库的 Markdown 知识目录 `brain/`，保存项目知识：原则、模式、历史错误、代码库怪癖与架构决策。安装该技能包后，代理会在开工前阅读 `brain/`，并在学到新经验时写回其中。

**没有它 Noodle 也能正常工作。** Noodle 主循环不依赖它。这完全是增量可选组件，如不需要可以跳过。

当你希望代理跨会话共享上下文——避免重犯旧错、遵守项目约定、在历史决定之上持续演进——`brain` 就会发挥价值。

## 安装

告诉你的代理：

```md
Install brainmaxxing from https://github.com/poteto/brainmaxxing into this project.
```

这会向项目复制一个 `brain/` 起步库、`reflect`/`meditate`/`ruminate` 技能以及配套钩子。

安装完成后，为 `reflect` 和 `meditate` 加上 `schedule:` 字段，让 Noodle 主循环自动运行它们。例如告诉你的代理：

```md
Add `schedule:` fields to the reflect and meditate skills.
Reflect should run after every agent session. Meditate should run
periodically after several reflects accumulate.
```

`ruminate` 不参与自动调度。需要从过往对话挖掘尚未落盘的知识时按需手动运行即可。

## 目录结构

`brain` 是一个兼容 [Obsidian](https://obsidian.md) 的知识库：一主题一文件，按目录组织，用 `[[wikilinks]]` 交叉引用。

典型结构如下：

```
brain/
  index.md           # 顶层索引，链接到各分类
  principles.md      # 项目原则
  todos.md           # 追踪的工作项
  codebase/
    index.md
    api-patterns.md
    test-conventions.md
  plans/
    index.md
    migration-v2.md
```

安装 [brainmaxxing](https://github.com/poteto/brainmaxxing) 会生成包含 `index.md`、`principles.md` 和 `todos.md` 的起步库。

## 代理如何使用它

代理把 `brain` 当作共享记忆：

- 开工前读取相关的 `brain` 文件以获取上下文
- 执行中遇到值得记录的发现时立即写一条 `brain` 笔记
- 收尾后由 `reflect` 技能复盘本轮会话并将经验编码落盘

`brain` 沉淀的是项目真实的工程运行知识，替代那些通常只留在某个人脑子里、人走即失的隐性经验。

## 自学习闭环

Brainmaxxing 增加的三个技能构成学习闭环：`reflect` 在每次会话后运行，记录发生了什么；`meditate` 定期运行，把累积的反思提炼为原则；`ruminate` 从历史对话中挖掘从未写进文档的知识。详见 [Self-Learning 实践指南](/cookbook/self-learning)。
