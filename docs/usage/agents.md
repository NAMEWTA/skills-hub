# 团队与派遣

用一份含极简 YAML frontmatter 与四列角色表的配置组织项目内或跨项目的工作。**配置态归 `agents-team-setup`**：与用户交互初始化团队的组织形态（1 Lead + N Worker、只读观察、跨项目协调或自定义）、并行上限、自治档位、失败熔断阈值、角色权限与隔离，以及常用派遣工具和交流拓扑（只有用户明确想延迟决定才留到执行时）。**运行态归 `agents-dispatch`**：按点名读取已选团队、沿用其角色与派遣工具并做运行时能力验真、核算容量、派波续派、记账门禁与恢复。

## 安装与使用

在目标仓库根选择所需的入口。安装仅补选中的技能、共享资料和本域导航，不创建团队或启动会话。

```sh
npx @namewta/skills-hub install --domain agents
```

| 我的需要 | 可单装的技能 | 在对话里怎么说 |
| --- | --- | --- |
| 建立一支团队，暂时不执行 | [agents-team-setup](../../skills/agents/agents-team-setup/SKILL.md) | 建 delivery，最多 6 人含主会话，supervised 档位，熔断阈值 2。Lead 1、实施 1–3、独立复核 1–2。途径待定。只预览 |
| 查看可用人数、态势或分工 | [agents-dispatch](../../skills/agents/agents-dispatch/SKILL.md) | 按 delivery 看这四项能否同时开工，先别派 |
| 一次性协作 | agents-dispatch | 不保存团队。让两人各核对一段资料，直接回传原句位置 |
| 接续、熔断排查与恢复 | agents-dispatch | 上一项等回复超时，先跑 status/check 核实原会话和结果，不重复派写 |

每队一份 `.agents/skills-hub/agents/team/<team_name>.md`。按[标准模板](../../skills/agents/agents-team-setup/assets/team.md)保存：顶部极简 YAML frontmatter 只保存机读字段（`team`、`max_agents`，可选 `autonomy`、`retry_budget`），四列角色表写清 `角色 | 并行人数 | 权限与隔离 | 职责`，派遣途径与消息拓扑写在正文。可用[随包工具](../../skills/agents/agents-team-setup/references/configure-team.md#写入和回读)预览、新建和检查。省略派遣或交流章节时，工具补入执行时确认占位，不会替用户挑选工具。总额 2 且 Lead 全程在场又要求至少 2 名同时独立审查者时，工具会直接报下限冲突；错峰可行的方案则放行并给错峰提醒。

## 一人如何接多项工作与自治门禁

先按[委派成本矩阵](../../skills/agents/agents-dispatch/references/dispatch.md#委派成本与上下文保护)判断是否值得派单：单项或强耦合改动主会话直接做；可独立并行的切片再外派并一次前载上下文，大体积日志留在 `temp/skills-hub/agents/`。

并发限制计算含主会话的同时占用，包括同一项目下全部 `status: active` 主题的在途会话去重总和。总额 8 的团队可以先后用过 10 个工作会话，任一时刻实际占位仍不能超过 8。相关工作可续派同一空闲持久会话（按通道真实 `session_id` 核验）；独立模块或盲审按需另开独立上下文；不支持续派的一次性通道统一记 `ephemeral:<dispatch_id>`，禁止冒充续派。

自治档位（`manual` / `supervised` / `auto`）仅在用户已授权范围内控制开派、合入与外发三道门。独立复核发现缺陷时提交 `result: DONE`（或 `DONE_WITH_CONCERNS`）+ `blocking: true`，合入前门禁持续阻断直到新基线复验通过解除。同一切片连续被阻断或 `rejected` 达到 `retry_budget`（默认 2）时触发熔断，停止盲目重复扇出，先查根因或升级用户决定。详见[分工与编排](../../skills/agents/agents-dispatch/references/dispatch.md)。

## 正式派遣、目录粒度与 `dispatch.mjs`

正式派遣按**独立协调批次**在 `.agents/skills-hub/agents/dispatch/<日期-主题>/` 中按[派遣记录与恢复](../../skills/agents/agents-dispatch/references/persistence.md)维护：

- **中小型 Change / 单阶段目标**（预计总派遣 ≤ 20–30 次、共用一次整合验收）：一个 Change 对应 **1 个**主题目录（如 `2027-01-02-order-api/`）。
- **大型多票 Change / 多里程碑工程**（每张票各自独立实施、盲审与合入）：按独立交付票拆为**多个**主题目录（如 `2027-01-02-order-api-01/`、`-02/`），每批收口后将 `topic.md` 置 `status: closed` 封存。
- **同批次返工、续派、复验或跨天中断恢复**：**必须复用原 `status: active` 目录**，不换目录日期，保持前驱链与熔断计数闭环。

`topic.md`、`taskNN.md`、`reportNN.md` 统一采用极简 YAML frontmatter（可选字段无值即省略，不写 `null`）；`manifest.tsv` 使用 7 列（`dispatch_id`、`task_id`、`role`、`session_id`、`status`、`result`、`predecessor`）与 6 状态（`prepared`/`running`/`reported`/`accepted`/`rejected`/`cancelled`）。在协调项目根运行确定性工具（Node.js 22.14+）：

```sh
node .agents/skills/agents-dispatch/scripts/dispatch.mjs check <主题名>
node .agents/skills/agents-dispatch/scripts/dispatch.mjs status <主题名> [--team <团队名>] [--json]
node .agents/skills/agents-dispatch/scripts/dispatch.mjs next-id <主题名>
```

`check`、`status`、`next-id` 严格只读：`status` 会汇总去重活跃会话（含同项目其他 `active` 主题）、团队剩余名额、开放阻断门禁与熔断预警。另提供原子写子命令 `init`、`prepare`（独占新建任务单并拦截同 `session_id`、同 `task_id`、同写 `workspace` 三重冲突）与 `transition`。容量查询、预览和普通问答不创建目录。

## 换项目时保留什么

同一组职责可以在不同项目复用。只交接必要的角色、预算、权限和验收要求。协调仓可按[跨项目示例](../../skills/agents/agents-team-setup/references/team-examples.md#多个项目使用同一组角色)保存团队，目标项目接到工作不需要先建队。选了团队不等于授权启动。没有要求就不写固定通道，不按仓名、角色或已安装工具推定方法。

- 甲用项目已有会话传递任务与结果，无法访问共享位置时，负责人根据原始答复代录并在正文首句注明来源。
- 乙用用户自创的交接方式，开派前按[通道能力核对矩阵](../../skills/agents/agents-dispatch/references/delivery.md#通道能力核对矩阵)确认目录绑定、只读隔离、续派与停写能力；无持久会话时用 `ephemeral:<dispatch_id>`。
- 丙选择独立工具投递和接收消息。正式派遣沿用本批同一份任务单和报告，工具不另建清单。已有任务按原交接位置完成。

三者都按[同一方法](../../skills/agents/agents-dispatch/references/delivery.md)核对授权、独立性、真实名额与回执。只有用户明确允许时才转派，子级从上级余量分配。上级 4 人额度已占 3 人，下级最多再开 1 人。若机器已满，新增量为零。被派出的项目负责人在当地接任主会话，全链仍只计一次。

## 职责与交接

| 交付 | 由谁判断 |
| --- | --- |
| 目标仓库、项目依赖、占用和直接交付是否完成 | [Home](../home/overview.md) 核对准确身份、工作位置和结果。初始化无需团队或默认派遣方式 |
| 角色、人数、隔离权限、自治档位、熔断、分工与派遣记录 | `agents` 的两个技能。换技能不要求换人，独立复核必须满足实际独立性 |
| 实际启动、传送消息、查询状态和释放会话 | 本次选定的原生或自定义方法。通道确认送达后仍要核实是否开工 |
| 代码边界、写入隔离、组合验证与原票验收 | [开发方法](../development/workflow.md)。只装开发技能仍可独做、顺序覆盖和比较已有结果 |

例如先由 Home 确认接口项目和网页项目。接口项目先给出稳定版本，网页项目据此实施。派遣技能据实安排会话。各项目按当地要求验收，向 Home 交付结果和版本。若没有可用派遣能力，保留待派目标，继续可以直接完成的工作。仅用工具运行后台服务无需建队。

## 已有项目

普通重装不搬迁旧团队。主动升级先用 [doctor](installation.md) 预览。旧 `dev-setup`、`dev-team-setup` 的配置与派遣分别由两个新包接替。开发接入、形式化验证和工作树仍归相应开发技能。定制、未交接工作、链接冲突先保留核对。旧 Home 的派遣偏好、方式文档和团队配置不再用于新任务。

要沿用某支旧队或升级到新版 YAML frontmatter 模板时，由原负责人交回明确选中的内容，调用 `agents-team-setup` 重新初始化。历史派遣目录留在原位，新协调批次直接按新版 YAML 与 7 列 6 态契约建立。已有同名文件先比较，不删除旧资料或改写历史回执。
