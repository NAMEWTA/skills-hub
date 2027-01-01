# 验证指南

按本次改动涉及的契约选择检查，在实际结果中记录版本、环境、命令、退出状态和未覆盖范围。结构、确定性行为、真实工具操作及用户认可各有证据，不能相互替代。

## 准备环境

仓库维护基线为 Node.js 22.14+。在源码根安装锁文件声明的依赖：

```sh
npm ci --ignore-scripts --no-audit --no-fund
```

完整测试会使用 Git 创建临时仓库，npm 包验证需要 npm 及可取得的交互依赖。已有依赖齐全时可使用受控缓存；网络失败或缺少依赖仍属于未完成检查，不是通过。

## 复现入口

| 命令 | 实际检查对象 | 额外前提 |
| --- | --- | --- |
| `npm run check` | 入口预算、包结构、本地链接、持久化路径与来源清单 | 本地源码 |
| `npm run check:full` | 上述内容、递归发现的 Node 隔离测试、有限状态示例与真实故障注入 | 已安装依赖、Git |
| `npm run check:statechart` | TLC 输出和 Lean 事实的固定捕获回放 | 本地材料夹具，无需启动 Java、TLC 或 Lean |
| `npm run check:package` | 实际 npm tarball 的清单、完整性、消费端命令、安装和重复安装 | npm 及包依赖可取得 |
| `npm run check:upstream` | 已安装 Archify 的 doctor、中文 locale 图表和完整 finalize | 可启动的 Chrome/Chromium |
| `npm run check:claude` | 用 Claude Code 发现已安装技能，并通过 `.claude/skills/` 读取入口和参考资源，不发送模型回合 | `CLAUDE_AGENT_SDK_PREFIX` 指向独立安装 SDK 的目录，版本和核对方法见 [Home 验证](../home/validation.md#自动化工具与安装检查) |
| `node scripts/check-skill-quality.mjs --report` | 每个自有技能入口的行数和非空白 Unicode 字符 | 本地源码 |
| `node tests/browser/visual-refinement.mjs` | 单独安装的 UI 局部案例和整屏批注，涵盖实际操作、合成输入事件、离线直开、视口、文字放大、字体与截图 | `UI_BROWSER_PREFIX` 指向装有 Playwright 1.57.0 的临时目录。Chrome/Chromium 和中文字体，默认 `/usr/bin/google-chrome`，可用 `CHROME_PATH` 指定 |
| `node tests/browser/ui-motion.mjs` | 单装微动效库后验证离线画廊、回放、交互和源码迁移；索引单测用 `node --test tests/ui-motion.test.mjs` | 浏览器专项与上一行共用环境，证据默认在 `temp/skills-hub/dev/ui-motion/browser/`。复验时逐次指定独立的 `UI_MOTION_OUTPUT`，从 `summary.json` 核对最终结果，在 `gallery-events.json` 按操作、画廊、帧号和请求号追溯时序 |
| `node tests/browser/home-website.mjs` | 在 HTTP 跨项目页和离线窄屏项目页组合筛选，逐项比对任务、五类统计、区间小计和 Git 数据 | 复用上面的 Playwright 和 Chrome 环境，以站点模板生成临时页面 |

快速与完整检查的 Node 入口分别是 `node scripts/check.mjs` 和 `node scripts/check.mjs --full`。状态图、打包和上游运行分别由 `scripts/check-statechart-replay.mjs`、`scripts/check-package.mjs` 和 `scripts/check-upstream-runtime.mjs` 执行。`npm test`、`npm run build`、`make check`、`make build` 都使用完整检查。

修改文档或普通技能入口后，先运行快速检查并阅读受影响的全文和引用。修改安装、校验、脚本或运行行为时，运行完整检查及对应专项。发布使用最终版本文件执行所有发布检查，详见[发布指南](release.md)。验证范围由具体风险决定，不靠机械重复同一条命令增加可信度。

海报专项可用 `node --test tests/offices-poster.test.mjs`。真实渲染用例需要将 `UI_BROWSER_PREFIX` 指向装有海报所需 Playwright 的可写隔离目录。按[海报环境](../../skills/offices/offices-poster/references/runtime.md)准备浏览器与字体，未设置该目录时跳过此用例。测试在隔离副本验证渲染、裁切、缺图、外部请求和输出保护。成品另做逐段视觉核对。

[学习技能](../usage/learning.md)用 `node --test tests/learning-daily-insight.test.mjs tests/learning-tutor.test.mjs` 验证实际安装副本的新稿来源链接和三题格式检查、同日复用、另写、跨日、追问持久化、重装、反馈和旧文索引恢复。主题学习另查仅存背景、首问合并、按知识点追问、插问后接题、纯讲解无表现、旧计划恢复、跨日回忆、题号与提示防重、跨会话引用结业、纵横学习网拓扑与双向反链、原件封装与确定性重建、单目标写入隔离、未登记页面保护、真实临时 Git 仓库 `drift` 只读漂移检测（不刷新源仓索引）与 `演进复核`（不变/迁址/改义/待查、多来源独立复核与受影响能力重测）、非 Git 降级及路径安全保护。另在隔离项目用自然请求分别验证两项学习方法：每日认知拓展试写完整文章，核对历史查重、难度、跨领域选题、主张与原文依据、可复算案例和索引链接，分别试解原理、边界、迁移三题，并只答其中一题核对反馈归属和未答题未被揭晓；主题学习网试读实际生成的节点文章，核对脱离聊天可读性、源码/出处一致、反例边界和演进复核链路。试稿、追问和测试反馈均留在隔离项目。

## 结构和来源检查

[质量规则](skill-quality.md)定义自有技能的名称、元数据、入口预算、资源可达性，独立上游包适用的不同约束，以及在用提示词的顶层结构、唯一序号、20 字描述上限、单文件自包含和两处记录路径。用 `node --test tests/prompts.test.mjs tests/package.test.mjs` 核对退役文件隔离、重装保留和制品内容。普通检查只读取当前材料快照，不联网更新来源。

材料检查核对父子清单、文件集合、Git blob、SHA-256、执行位、语言和类型规则，以及真实运行映射。显式提供本地来源 Git 对象库时才核对固定提交的完整来源树。目录里出现中文、摘要一致或报告写了完成，都不能证明翻译忠实；仍需阅读原文、对照和运行适配。

## 行为与工具检查

完整检查递归发现 `tests/` 下的 `.test.mjs` 和 `.test.js`，在隔离位置验证安装选择、冲突、备份、失败恢复、命令接口和工具边界。有限状态示例实际修改临时副本、捕获反例后恢复，结论只覆盖示例声明的状态和不变量。

状态图回放按 pstack 材料子清单从两个固定语料目录复制夹具到临时目录，调用本项目状态图工具。TLC 的 33 组捕获使用适配器提供既有输出，核对退出码、规则顺序、图边、状态标记和反例。已登记的 `view.mjs` 通过 `--view` 加载，沿用固定夹具的投影配置。

TLC 最多并行 4 项，每项 Windows 上限 120 秒，其他平台 45 秒。日志记录用例开始、完成耗时，异常包含用例、耗时、上限及原始错误。超时会使回放失败。

Lean 的 10 组捕获只复制 `facts.json`、退出码、报告和预期图。回放核对文件摘要、事实版本、定理、完整公理、证明目标、疑点路径和图的结构。图的结构检查包含形状、边和信任类别，中文标签和配色可以独立维护。Lean 回放不加载来源的项目代码、测试脚本或视图。汇总分别报告 TLC 与 Lean 的结果。两者只验证捕获数据到报告和图的处理，新的 TLC 求解、Lean 定理 elaboration 与 SVG 渲染各需通过实际入口验收。

npm 包检查先实际打包，再在临时消费者中解析依赖并运行包内命令，按字节核对所选资源和法律文件。它验证发布制品的安装能力，不证明 npm 已公开这个版本。

上游运行检查从已安装的包运行工具。Archify 生成 HTML、静态严格检查和真实浏览器检查分别有结果；缺少浏览器时不能只凭生成文件声称 finalize 全部通过。Google 技能保留上游动态 CLI，静态中文资料检查不能证明最新 CLI 响应为中文，详见[运行前提](../usage/upstream-skills.md#运行前提与中文边界)。

## 技能选择与实际使用

UI 微案例专项由 Linux CI 执行，Playwright 与中文字体属于验证环境，不进入产品依赖。原件写 `temp/skills-hub/dev/ui-micro-aesthetics/browser/` 并作为 Actions artifact 上传。`summary.json` 记录源码摘要、实际浏览器与字体、断言和截图；自动检查不能给审美评分，截图需另行审阅。200% 使用案例的文字开关，forced-colors/reduced-motion 为媒体仿真，不代表完整读屏器、实体设备或跨浏览器认证。

调整 description、路由、读取条件或交接边界时，用真实意图或合成请求检查入口选择，再实际读取所选方法。需要独立观察时使用未参与编写的上下文，记录原始请求和真实产物；不能把执行者自查写成独立评审。

案例覆盖的宿主、工具、版本和任务范围必须明确。一个隔离任务通过不证明所有宿主都会自动发现技能，也不证明生产环境已经操作成功。确认原型还需区分生成完成、浏览器走查和用户对具体版本的认可。

ops 的记录工具、真实隔离 SSH 和自然请求验证见[专项指南](../operations/validation.md)。需要新 TLC 求解、真实远端查询或业务部署时，另行核对该任务的工具与授权，使用实际入口获得证据。

## 提交快照与 CI

工作区检查与被提交的快照可能不同。`--staged` 检查 Git index，`--revision <提交>` 检查指定提交，`--pre-push` 检查实际推送引用的目标树；配置和使用见[hooks 说明](skill-quality.md#提交和推送前检查)。

[验证工作流](../../.github/workflows/validate.yml)响应 `push`、`pull_request`，也接受发布工作流通过 `workflow_call` 传入的提交 SHA。Ubuntu 使用 Node.js 22.14.0，Windows 和 macOS 26 Intel 使用 Node.js 24。三个平台都运行 `npm run check:full`、`npm run check:statechart` 和 `npm run check:package`。

Linux 还运行[复现入口](#复现入口)中的 Home 网站和两个 UI 浏览器脚本、`npm run check:upstream` 和 `npm run check:claude`。UI 步骤失败后仍会尝试上传已有截图。判断某次提交的结果时，核对同一 SHA 下各平台的步骤状态，区分通过、失败和跳过。

## 记录结果和处理失败

执行 task 首次有结果时，在所属 Change 的 `evidences/` 中写一份与票据完全同名的 `.md`，记录实际版本、环境、命令、结果和限制。先保存失败现象，修复和复验仍更新原文件。整体验收通过且达到约定交付点后才写 Change 根的 `evidence.md`。采用 ops 部署时，部署方在对应 run 保存验收记录，Change 记下发布标识、版本和结果。

原始工具输出按所属领域放在项目根 `temp/skills-hub/<领域>/`。开发验证和主机诊断分别使用 `dev/` 和 `system/` 下的[运行目录](../reference/persistence-roots.md#运行原件与验收)。技术专项沿用当前任务的证据位置。

区分检查未启动、环境前提缺失、断言失败、超时和远端状态未知。没有现场证据时保留未知，不因为脚本存在、授权已经给出、模型报告成功或 CLI 接受请求就写成任务完成。

## 历史证据

早期的逐次验证结果见[历史验证归档](../../.agents/skills-hub/dev/archive/changes/implemented/process_2026-11-17-doc-cleanup/evidence/validation-history.md)。归档中的工具、数量和发布状态对应各次记录的版本。
