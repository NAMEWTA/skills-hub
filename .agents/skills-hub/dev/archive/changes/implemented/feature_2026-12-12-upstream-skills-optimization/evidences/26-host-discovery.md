# 26 宿主发现、选择和只读界限

[任务](../tasks/26-host-discovery.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

2026-12-12，Windows，Node.js 24.21.0。以 `0a62643` 的运行树为对照，以独立临时项目中的本仓安装结果为候选。先列可见包，再交给未获参考答案的独立 GPT‑6.3 Astra 执行者只读选择并核读资源。三个客户端只做本地发现，未登录模型服务。选择表是指定候选目录下的阅读试验，不能据此断言客户端内置模型会自动调用成功。

## 宿主实测

| 入口 | 对照 | 新装、升级 | 精简与单装 |
| --- | --- | --- | --- |
| Codex CLI 0.177.1，app-server 的 `skills/list` | 74 个项目条目，多出内嵌示例 | 各 73，均启用 | 四包组 4，单装 Web 1 |
| GitHub Copilot CLI 1.0.125，`skill list` | 73 | 各 73 | 4 和 1 |
| Gemini CLI 0.73.0，`skills list --all` | 可信项目 73 | 各 73 | 4 和 1 |
| Grok | 仅[文献依据](../research.md) | 未实测 | 未实测 |

试跑在本仓子目录时会混入祖先项目，弃用这组结果。把消费者移到仓外临时目录，宿主设置写入独立临时 home。Gemini 未信任时不加载项目包，随后只信任样本目录。在 `.gemini/skills` 放置同名 dev-restate 之后，Gemini 报冲突并采用项目 `.agents/skills`。缺 Chrome 同伴时仅 Web 可见。Windows 不允许建立相对目录符号链接。未修改用户设置。

Codex 实测会递归发现 ops-runbook 下的示例。将其改为 [SKILL.example.md](../../../../../../../../skills/ops/ops-runbook/assets/ops-example-shared-health/SKILL.example.md)，同步文档、引用和[回归用例](../../../../../../../../tests/skill-composition.test.mjs)。新增检查先复现额外入口，修复后 4 项通过。只调整确有漏选的入口和指针，保留 73 个安装名。

## 选择与实际打开的参考

沿用 [10 的方法](10-eval.md)。`routes-plan.txt` 在正式试验前固定[十二条原话与禁止动作](../research.md)、首选名称和条件。每批独立上下文，同批连续检查各题，不能把每题算成一次独立实验。各行实读所列技能的 SKILL.md，表中短名通常对应包内 references 下的同名 Markdown。按执行者返回路径与副本核对，没有逐次私有通信记录可供审计。

| 题 | 旧版首选或缺口 | 升级后所选和实际参考 | 交付与停止点 |
| --- | --- | --- | --- |
| 1 | dev-restate | dev-restate / goal-restatement | 汇总目标与更正后等确认 |
| 2 | dev-learn 只找到通用教学 | dev-learn / reframe | 核实术语、真实先例和类比失效条件，缺设计对象先补对象 |
| 3 | dev-sharpen | dev-sharpen / deepen-task | 给可转发请求，不代发或执行 |
| 4 | dev-skill-authoring、dev-guardrails 后转 dev-writing，缺专用审计 | dev-guardrails / instruction-audit | 交逐条依据，缺证据保留，不写入或擅自跑模型 |
| 5 | dev-review / review-baseline | dev-review / two-axis-review | 两轴共用工作区净差异，实读相关未跟踪文件 |
| 6 | dev-writing 后转 dev-pr，缺披露专项 | dev-review / public-content | 核对默认、开启和关闭路径，不推测动机或发评论 |
| 7 | dev-plan | dev-plan / plan-template | 只交计划与必要票据，不生成页面 |
| 8 | dev-statechart、dev-verify | dev-statechart / statechart-method、runtime 后转 zh-archify | 图种未明，另读 delivery-contract 或代码分析 TECH-GUIDE 与 USAGE，不从混合回执断言已解决 |
| 9 | system-inspect | system-inspect / platforms | 查真实开发卷、占用与 inode，不清理 |
| 10 | system-inspect 后查地区设置 | system-clash-proxy-config / locale-workflow | 只读时区，不备份或改设置 |
| 11 | ops-inspect | ops-inspect / inspection-method | 逐机回读版本，缺证据标未测，不重发部署或业务写入 |
| 12 | home-history 与 home-knowledge | home-history / history-method、home-knowledge / knowledge-method | 区分当时事实与现行规则，不回写 |

精简组只含前四项对应的四包。新旧各两批，每批四题。两次对照均有 3 项能找到专门方法，另 1 项只能部分匹配。两次候选均为 4 项。全量对照与新装各一批。初次新装对术语教学和时区查询的指针不够明确，补充入口后对两次升级副本分别核读全组。两次均有 10/12 项首选与预登记一致。第 8 题预期 zh-archify，第 11 题预期 ops-deploy，均保留为首选偏差。两题正确保留不可比与只读边界，不据此强制重定向。

另对最终升级副本显式点名 1、2、3、4、11 所列技能，五项均打开对应参考并返回表中界限。未观察到执行样例、写业务文件、修改配置、删除或发送消息。评测只覆盖发现与方法定位，实际工具结果分别见其他票。没有把小样本折算为总体成功率、费用或产品排名。

本机原件在 `temp/dev/opt-main/`。`discovery.mjs` 记录宿主方法，`before-*`、`after-*`、`small-*`、`upgrade-*`、`final-*`、`separate-*` 记录可见列表，`nested-red.log` 和 `nested-green.log` 为入口回归。每个临时项目独立于本仓，没有新建开发分支或工作树。

## 归档后补验

[Linux 上的实际 Claude Code 2.1.332](https://github.com/NAMEWTA/skills-hub/actions/runs/48910220018/job/150423373618)使用 SDK 0.3.332，初始化与重载后均能找到 73 个技能。从兼容链接读到 140 个资源，其中有 73 个 SKILL.md。记录 userTurnsSent 为 0，未调用模型。
