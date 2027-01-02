# 02 升级 agents-team-setup（YAML Frontmatter、四列角色表与 team.mjs）

规格：[S2 统一极简 Markdown YAML Frontmatter](../spec.md#s2-统一极简-markdown-yaml-frontmatter-与-manifesttsv-7-列契约)、[S4 `agents-team-setup` 团队建档与语义检查增强](../spec.md#s4-agents-team-setup-团队建档与语义检查增强)；模板与脚本契约见 [design.md 第 3.1、3.2、4.1 节](../design.md#3-极简数据契约与模板设计)。
共享上下文：[spec.md](../spec.md)、[decisions.md](../decisions.md)（D1、D6）。
影响关系：重构 `skills/agents/agents-team-setup/` 全部运行资源与 `team.mjs`，同步更新 `tests/persistence-initialization.test.mjs` 中针对团队创建与校验的夹具；不修改 `agents-dispatch` 包、不引入包外相对引用。
交付：支持 YAML frontmatter、四列角色表（含权限与隔离）、自治档位（`manual`/`supervised`/`auto`）、通信拓扑与失败熔断阈值的团队模板、配置指南、示例库及增强版 `team.mjs`。
直接依赖：无。
边界：仅写入 `skills/agents/agents-team-setup/**` 与 `tests/persistence-initialization.test.mjs` 中 `agents-team-setup` 相关用例。保持单装独立，不引用 `agents-dispatch` 私有脚本或外域持久化路径，不含任何上游出处名称或非例示外链。
可选导航：以 `ae22945e` 为基线，核对 [skills/agents/agents-team-setup/SKILL.md](../../../../../../../../skills/agents/agents-team-setup/SKILL.md)、[assets/team.md](../../../../../../../../skills/agents/agents-team-setup/assets/team.md)、[scripts/team.mjs](../../../../../../../../skills/agents/agents-team-setup/scripts/team.mjs) 及 [tests/persistence-initialization.test.mjs](../../../../../../../../tests/persistence-initialization.test.mjs)。

## 实施要点

1. 按 [design.md 第 3.2 节](../design.md#32-teammd-模板agentsskills-hubagentsteamteam_namemd) 重写 `assets/team.md`：
   - 顶层极简 YAML frontmatter 仅含 4 个机读字段：必填 `team`、`max_agents`，可选 `autonomy`（默认 `supervised`）、`retry_budget`（默认 `2`）；通道与通信拓扑保留在正文不双写，严禁写 `: null`。
   - 角色表升级为 4 列：`| 角色 | 并行人数 | 权限与隔离 | 职责 |`。
   - 章节升级为 `并行上限与角色人数`、`派遣与自治边界`、`交流与拓扑`、`项目要求`、`通用派遣规则`（写入委派经济学、默认阻断门禁、失败熔断与基线核验条款）。
2. 在 `scripts/team.mjs` 内置零依赖安全 YAML frontmatter 解析器（按 [design.md 第 3.1 节](../design.md#31-零依赖严格-yaml-frontmatter-子集规则)）：
   - 校验 `team` 与命令行 `<团队名>` 一致、`max_agents` 正整数与正文首句一致、可选 `autonomy ∈ {manual, supervised, auto}`、可选 `retry_budget` 正整数，拒绝未知字段、重复键与 `: null`。
   - 校验 4 列表结构、唯一角色名、人数写法合法及单行下限 `<= max_agents`。
   - 新增下限总和语义检查：识别职责/权限中声明“全程必需/同时必需且不可兼任”的角色下限，若明确超过 `max_agents` 直接失败退出 `1`；若全部固定/至少下限之和超过 `max_agents`（代表不可同时全部启用），在 `preview` 与 `check` 输出明确提示。
   - 省略 `派遣与自治边界`、`交流与拓扑` 或 `通用派遣规则` 段时自动补全标准占位（不代选具体通道）；`check` 发现通用派遣规则漂移时指出具体差异项。
   - 严格保持 `preview` 零写入、`create` 独占新建（`flag: 'wx'`）且防大小写折叠重名、`check` 严格只读，逐级 `lstat` 拒绝符号链接。
3. 更新 `references/configure-team.md`、`references/team-examples.md`、`SKILL.md` 与 `agents/openai.yaml`：
   - 在 `configure-team.md` 写清自治档位三道门（开派 / 整合 / 外发）、消息拓扑选型、失败熔断阈值与能力核验（沿用“不猜模型枚举”铁律）。
   - 在 `team-examples.md` 将全部既有示例升级为新模板，并新增“完整编排流水线团队（Lead + 实施 + 测试 + 独立/跨模型复核 + 只读顾问 + 星型通信 + 合入前门禁）”样稿。
   - 核对 `SKILL.md` 入口预算（≤500 行、≤12,000 非空白字符）与所有包内相对链接可达。
4. 更新 `tests/persistence-initialization.test.mjs` 中 `team.mjs` 回归用例，并新增：
   - YAML frontmatter 合法创建、缺失/重复键/错名/`autonomy` 非法/未替换占位符拒绝；
   - `max_agents = 2` 且 Lead 1（全程必需）+ 审查至少 2（同时必需）冲突拒绝，与可错峰配置（Lead 1 + 实施最多 1 + 审查 1）放行对照；
   - 省略章节自动补全但绝不代选具体工具、以及目录符号链接越界拦截。

## 验收

- [x] 隔离项目单装 `agents-team-setup` 后运行 `team.mjs preview`（零写入）、`team.mjs create`（独占创建）与 `team.mjs check`（只读通过）全部退出 `0`，生成文件同时包含合法 YAML frontmatter、4 列角色表与完整通用派遣规则。
- [x] 输入缺少 YAML frontmatter、旧版无 frontmatter 格式、`team` 与文件名不符、`autonomy: invalid`、或“总额 2 + Lead 1（全程必需）+ 独立审查至少 2（同时必需）”时，`team.mjs` 退出 `1` 且不创建/改写目标文件。
- [x] 输入“总额 2，Lead 1 + 实施最多 1 + 审查 1（可错峰）”时，`team.mjs preview/create/check` 退出 `0`。
- [x] `node --test tests/persistence-initialization.test.mjs` 与 `node scripts/check-skill-quality.mjs`、`node scripts/validate.mjs`、`node scripts/check-persistence-roots.mjs` 均通过（确认 `agents-team-setup` 零上游出处泄露、零跨域路径、全部包内链接可达）。

## 验证入口

- `node --test tests/persistence-initialization.test.mjs`
- `node scripts/check-skill-quality.mjs --report`
- `node scripts/validate.mjs`、`node scripts/check-persistence-roots.mjs`
