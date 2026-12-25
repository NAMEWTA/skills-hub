# 主动调用和 doctor 合并的核查依据

2026-12-22 核对工作区、提交 `d3330f79342a` 及产品文档。本文记录[第二次需求](../source/request-02.md)涉及的入口，不代表已经修改或运行。

## 如何限制主动调用

- [Codex 官方技能文档](https://learn.chatgpt.com/docs/build-skills)支持在 `agents/openai.yaml` 设置 `policy.allow_implicit_invocation: false`。它关闭按提示隐式选择，保留用户显式调用。
- [Claude Code 的技能设置](https://code.claude.com/docs/en/skills)支持用 `skillOverrides` 将具体项目技能设置为 `user-invocable-only`。本仓自有技能的 [frontmatter 只含两项](../../../../../../../../docs/maintenance/skill-authoring.md)，所以不添加 `disable-model-invocation`。在用法中给出宿主设置和验证方法，不让安装器默认改写用户配置。
- 宿主发现、模型读取和开始执行是不同事件。对无法限制发现的环境，技能须先核对当前用户的明确执行意图。仅阅读、讨论、历史指令、其他技能的建议、自动任务和仅仅升级模型，均不得开始项目扫描、试验或修改。未实测的宿主不能声称已强制关闭隐式加载。

## 自有 doctor 清单

在仓库根执行 `git ls-files 'skills/*/*doctor*/SKILL.md' 'upstream-skills/*doctor*/SKILL.md'`，当前只命中 `tools-doctor` 和 `home-doctor`。另查过普通脚本、测试和文档。外部产品的 doctor 命令、开发示例和非 doctor 的业务校验继续使用原名。未查到其他需退役的自编 doctor 技能。

| 当前实现 | 合并时的约束 |
| --- | --- |
| [tools-doctor](../../../../../../../../skills/tools/tools-doctor/SKILL.md) 与 [CLI](../../../../../../../../install.mjs) | 直接运行执行项目升级，`doctor --dry-run` 预览。仅限 Home 的诊断要在解析 npm、加安装锁、修改文件或处理其他域之前进入只读分支。 |
| `skills/home/home-doctor/` 下的 `SKILL.md`、`references/diagnosis.md`、`scripts/doctor.mjs` | 在标签 `v0.1.83` 可核对。脚本仅导入 Node 内置模块，支持 `--home`、可重复的 `--require-skill` 和有界结构诊断。默认单文件 1 MiB，合计 8 MiB、2,000 文件、1,000 目录、深度 10。退出码 0、1、2 分别对应未发现错误级问题、存在错误级问题、调用异常，另查 `complete` 与未覆盖项。 |
| [Home Git 必需技能](../../../../../../../../skills/home/home-setup/scripts/git.mjs) 与 [Home 职责](../../../../../../../../docs/home/method-ownership.md) | 移除旧必需项，不把 tools 变成 Home 的必需依赖。查遍 Home 入口、路由、知识参考、[导航模板](../../../../../../../../scripts/persistence/home.md)和 doctor 导航副本。安装只在 Home 主入口缺失时创建，已有自定义内容不能整份覆盖。 |
| [退役实现](../../../../../../../../skills/tools/tools-doctor/scripts/doctor.mjs)、[已发布摘要](../../../../../../../../skills/tools/tools-doctor/scripts/history.mjs)与[引用重写](../../../../../../../../skills/tools/tools-doctor/scripts/paths.mjs) | 现有实现支持按来源摘要、替代包链接和备份处理退役。原、新目录都有 `scripts/doctor.mjs`，两者分别是只读 Home 诊断和升级执行器。先匹配旧脚本及参考的准确新地址。旧技能名或纯文本调用需要单独识别，不能直接把旧只读调用替换为裸升级命令。 |
| [Home CLI 回归](../../../../../../../../tests/home-cli-entry.test.mjs)、[贡献数据](../../../../../../../../tests/home-contributions.test.mjs)、[换机恢复](../../../../../../../../tests/home-portability.test.mjs)、[交互安装](../../../../../../../../tests/cli.test.mjs) | 迁移导入与夹具，保留 Home 只读诊断原有覆盖。原先测试假定所有脚本都来自 Home 目录，调整时要实际从 tools 加载。用于旧版本回放的历史夹具保留原文。 |

需用新装、旧官方包、同名定制、旧命令、并发变化、错误链接和重复升级验证。范围不含强制升级用户检出、重写历史或改动任何 `dev-*` 的职责。
