# 安装版本与持久化目录追加需求

2026-12-13，用户在规划期间追加。以下为本次会话原文，尚未写回 GitHub。

非常棒，现在请你帮我将以下优化的事项也添加进入到D:/Document/code/skills-hub/.agents/dev/changes/2026-12-13-dev-knowledge-closure 里。
1、 D:/Document/code/skills-hub/scripts 相关的安装程序，安装时，请还需要检测当前项目如已安装了 skills-hub 相关的skill 则应该检测出当前项目的安装的这个skills-hub的版本号 版本号的持久化可记录到 version.json里。
2、请你帮我将全部相关的持久化根目录由 .agents/{dev,home,ops,system} 等类似的都转移到 .agents/skills-hub/{dev/,system/,ops/,home/,AGENTS.md,version.json}；针对现在已有的，当运行安装程序的时候，则自动的将其直接 迁移剪切复制到 .agents/skills-hub/ 下即可完成迁移。
整体的关于这种的实现以最方便简单为主，能够达成目标，不要搞的太过于复杂

## 补充临时根并授权实施

关于这种持久目录的改变，针对 temp/skills-hub/{dev,xxx} 以及对应的 D:/Document/code/skills-hub/skills 对应的SKILL应该都有所改变调整。相关的task和spec都写清晰一些，完整这个修改之后。则请你按change D:/Document/code/skills-hub/.agents/dev/changes/2026-12-13-dev-knowledge-closure 进行完整的实施
