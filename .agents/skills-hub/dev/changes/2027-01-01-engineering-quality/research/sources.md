# 哪些工程做法有依据，哪些仍需验证

2027-01-01 通过 Web Search 检索并回读下列官方资料、研究原文和工具文档。用它们检验[原始设想](../source/request.md)，本次范围按[第三轮要求](../source/simplify.md)确定。平台手册说明该平台的机制，工程实践提供可借鉴的方法，受控实验只能说明所测任务。本仓采用与否由具体故障和合法对照决定。

## 01 先写出能被否决的承诺

[OpenAI 的长任务计划示例](https://developers.openai.com/cookbook/articles/codex_exec_plans)把可见结果、里程碑、验证方法与决策放进可独立接续的计划。[Gemini 提示设计指南](https://ai.google.dev/gemini-api/docs/prompting-strategies)给出拆分复杂指令、让上一步输出成为下一步输入的做法。[Google Antigravity 的实施计划](https://antigravity.google/docs/implementation-plan/)展示了让用户在改动前审阅技术方案的交互。

**采用条件**　当两个实现都能满足一句需求，先找能排除错误实现的观察。例如「订单切换后最终显示 B」也允许中途闪过 A。把「从接受切换起，每次界面提交均不得出现 A」写入规格，随后沿用同一条款画图、拆票、验收。

**边界**　这些资料没有要求复制特定文件名、每项工作设置审批或任命 CTO。按[本仓工作流](../design.md#编码前的流程)复用既有 Change。只改错字时，能直接核对原文与改后结果即可。

## 02 结构图回答谁能写，流程图回答失败后会怎样

[C4 结构视图](https://c4model.com/diagrams)按读者选择有价值的层次，[动态视图](https://c4model.com/diagrams/dynamic)用一次具体交互解释组件协作。[Google 图示写作指南](https://developers.google.com/style/images)要求读者在正文也能获得关键信息，复杂图需要足够的文字描述。

本仓把两种审核问题分开。审核人先从结构图指出唯一缓存写入者，再从流程图指出权限拒绝、缓存故障和旧响应各自的终态。用[乱序表](../example.md#乱序时谁有权更新页面)检验先后顺序。若去掉图后无法说明故障结果，补正文。若图和正文可以各自支持相反的实现，退回对应条款。两张图是用户对新功能的审核偏好，C4 未规定每项需求必须画两张图。

**何时不缓存**　[Microsoft 的 Cache-Aside 设计说明](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)指出，旁路缓存本身不保证与权威存储一致，敏感数据需要评估是否应放入缓存。[Google Cloud CDN 文档](https://docs.cloud.google.com/cdn/docs/caching)提醒，强制缓存可能覆盖源站指令，尤其要注意用户专属内容。CDN 与本例服务进程内缓存处在不同边界。审核时分别核实可缓存的数据、授权、更新后的可见性和回退。30 秒是演练输入，不能用它代替权限核对。

## 03 测试优先复现真实损坏

[Google Testing Blog 的保真度建议](https://testing.googleblog.com/2024/02/increase-test-fidelity-by-avoiding-mocks.html)支持优先真实实现，其次采用行为可信的替代实现，最后才使用 mock。[Playwright 实践](https://playwright.dev/docs/best-practices)强调从用户可见行为断言、隔离状态、控制第三方依赖。

**重要反证**　[Software Engineering at Google 第 11 章](https://abseil.io/resources/swe-book/html/ch11.html)倾向较多窄范围测试，书中比例只是粗略参考。[第 14 章](https://abseil.io/resources/swe-book/html/ch14.html)讨论大测试能发现的集成风险及其成本。不能用 Google 的名义推出「取消单测」或「所有行为都做端到端」。

本项目按用户偏好把跨模块风险优先放在集成层。只有浏览器、真实终端、制品或多进程行为才能证明的承诺，才走完整旅程。隔离真实文件和锁能验证安装竞争，真实界面才能验证旧数据闪现。过期边界组合极多且上层难稳定控制时可保留小型单测。比较故障检出、误报、重试和定位时间，避免按数量分配测试。

## 04 将架构决定变成可诊断的规则

[OpenAI 的 Harness engineering 工程复盘](https://openai.com/index/harness-engineering/)说明团队怎样约束依赖方向，用自定义 Lint 和结构测试守住边界，并在报错中给出修复方法。其项目有自己的分层和工具，不能据此断言自定义规则在所有仓库成本最低。

[ESLint 的导入限制](https://eslint.org/docs/latest/rules/no-restricted-imports)明确只覆盖静态导入。先让错误的 UI 直连缓存失败，再让通过服务读取的合法路径通过。动态加载若超出解析能力，交给实际运行。误报持续时先收窄规则。用[本仓路径检查](engineering.md#同一个反例如何穿过现有流程)验证同一思路，避免写「出现某个字就算通过」的规则。

## 05 独立判断有收益也有代价

[Anthropic 的 Building effective agents](https://www.anthropic.com/research/building-effective-agents)区分拆分并行任务和对同一任务作多次独立判断。[Google Research 的研究说明](https://www.research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/)和[原论文](https://arxiv.org/abs/2512.08296)显示，协作收益取决于任务能否分解，强顺序任务可能退化。研究没有比较本仓的计划审核，也没有证明两人最优。

在同版材料上独立审查可以并行，合并决定和改共享文件则需要顺序处理。两人是本项目对大任务的选择。给两人同一处刻意遗漏，保留各自第一轮判断。用第一份和合并后的有效发现比较增益，另看新增误报、耗时和分歧。两人都可能相信同一个错误前提，最后用具体反例和实现核对。普通修复跳过额外派遣。

## 08 既有发布证据能证明什么

[Google SRE 发布工程](https://sre.google/sre-book/release-engineering/)用可定位的构建标识关联源码、制品与实际版本。[Anthropic 的 Agent 评测方法](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)强调要看环境最终状态，区分操作过程与任务结果。后者是跨场景类比。

本仓的发布记录本就分列版本、健康和业务。增加一个有意错配的回执，验证能否拒绝把旧版业务成功归给新版。只有部署结果时，结论只到部署。见[四种回执](../design.md#用已有材料核验发布)。

## 怎样使用这些引用

这份资料服务于本次决策。原方法若已有同等效果，保留原方法。外部建议与本仓要求不一致时记录具体差异，优先满足用户约束、格式兼容和仓库门禁。实施前复查涉及版本的页面及实际宿主。运行技能内只保留会改变判断的条件、例子和操作，不复制研究出处或依赖本目录。
