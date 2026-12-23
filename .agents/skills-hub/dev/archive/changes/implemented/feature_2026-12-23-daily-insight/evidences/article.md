# 每日文章与理解检验的验证

2026-12-23，按[文章任务](../tasks/article.md)在 `3a24278` 工作树验证，Windows x64，Node.js 24.21.0，npm 12.0.2。

## 新稿保存

先更新 `tests/learning-daily-insight.test.mjs` 的文章样本和新稿用例。改脚本前执行 `node --test tests/learning-daily-insight.test.mjs`，6 项通过，1 项失败。安装副本的 `save` 对正文带编号和反问、结尾只问感想的草稿返回 0，写出了 `间隔/article.md`。期望返回 1 且不创建学习档案。原有的单题旧文可重建索引、同日复用、追加反馈和追问。

修改后同一命令 7 项通过。缺自测、少题、多题、空题或编号重复时，首次保存不创建专属目录。正文只有图片、自测题中才有链接时，`--extra` 失败且原有目录内容不变。带正文编号、反问、来源和三题的 CRLF 文稿原样写入。`node --test tests/learning-daily-insight.test.mjs tests/learning-tutor.test.mjs` 共 19 项全部通过。

## 隔离试用

`temp/skills-hub/dev/2026-12-23-daily-insight/tasks/article/01/` 下用源码入口分别执行 `install --skill learning-daily-insight` 与 `install --domain learning`。空项目执行 `today` 未创建学习资料。用合成旧文与反馈重建索引后重装，原件保留。在本仓只重装本技能。源包、本仓、单装与整域安装的 7 个文件逐一相同，包内 12 处链接含锚点核对通过。本仓 `.agents/skills-hub/learning/` 仍只有固定导航。

- 按“打破信息茧房，今天来一篇认知拓展”人工走查单装入口、选题、写作、模板和保存。两篇旧文讲按时刻抽样和连续打折。排除只换案例的长任务抽样。根据“会算比例，但不确定倒推起点还缺什么”的模拟反馈，改从海上信号灯讲到天文学的观测条件。
- 试写《两颗星看起来一样亮，就离我们一样远吗？》，正文约 1500 汉字。实际阅读 OpenStax《天文学》第 2 版[第 17.1 节](https://openstax.org/books/astronomy-2e/pages/17-1-the-brightness-of-stars)的光度、视亮度和距离关系，[第 19.3 节](https://openstax.org/books/astronomy-2e/pages/19-3-variable-stars-one-key-to-cosmic-distances)的造父变星周光关系和校准条件。复算同光度距离加倍读数为四分之一，输出增至四倍可抵消。三题试解：4/9；不能，距离相同但光度为九分之一也是反例；B，等容积时比较灌满时间。与试用回复比对，末尾三题与原文相同，未给答案。
- `save` 后按索引回读与草稿字节相同，初始待反馈，同日再次保存沿用。模拟“第 1 题是 4/3，我用光度比直接除以距离比。第 2 题只提示一步”，指出分母要平方，第 2 题只提醒对比已知条件，未揭晓其余答案。`feedback` 只追加第 1 题的实际输入与解释，不登记全篇掌握。再用 `qa` 写入测光精度追问，`rebuild` 后链接可读，索引不变，三篇正文均未被改写。原件在上述 `single/`，模拟回复在 `replies.md`。
- 对照整域入口，“我在准备国考，基期是什么”按目标学习处理；普通稿件的“再来一篇”不进入每日阅读。点名调用、只在对话中作答、未作答继续生成按入口规则走查。未在独立宿主会话测试自动触发或长期学习效果，模拟反馈不代表真实用户表现。

## 检查与复核

`git diff --check`（本次范围）、`npm run check` 和入口预算检查通过。共享工作区首次 `npm run check:full` 有 4 项失败：动效库索引及全装时 `dev-ui-motion` 内容不一致、Home 的 Windows `rename` 返回 `EPERM`、CLI 混合选择返回 1。四项以 `--test-concurrency=2` 单独复验全部通过，未改动其他任务代码。日志见 `temp/skills-hub/dev/2026-12-23-daily-insight/integration/01/full.log`。

为避免并行改动影响结果，用仓库 `withSnapshot` 从 `3a24278` 提取隔离副本，仅叠加本次源包、安装副本、测试、文档与记录，复用本机依赖。检查进程限用 6 个逻辑处理器，不改断言和超时。`npm run check:full` 退出 0，776 项中 745 通过、31 跳过、0 失败，有限状态示例和故障注入通过。源包及专项测试与复验对象摘要一致。`npm run check:package` 通过，本地打包 85 个技能、2344 个文件，命令入口、安装、资源比对和重装通过。Windows `EPERM` 跳过 Claude 入口链接，未验证该入口。复验脚本和日志在上述 `integration/02/`。

收尾时按 `integration/02/run.mjs` 的文件顺序复算源包和专项测试的 SHA-256，结果与日志中的 `435c7895fee159647da1c1bfaefd596cc866713cd2c3dbc1e3aab03f10c08802` 一致。再次逐字节比对三个安装副本，复核试稿与模拟回复中的三题，并重跑两项学习技能的 19 个测试，均通过。本仓学习目录仍只有与 `HEAD` 相同的 `AGENTS.md`。隔离脚本保留运行时的活动目录路径，归档后复跑需将其中的 Change 路径换为归档位置。
