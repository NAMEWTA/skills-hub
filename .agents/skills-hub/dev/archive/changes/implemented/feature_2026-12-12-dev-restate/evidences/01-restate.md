# 意图复述的来源对照与实际检查

2026-12-12 在 Windows、Node.js 24.21.0 上核对[本次任务](../tasks/01-restate.md)。本地起点为 `30533da`。

## 上游与本地归属

用 `git ls-remote` 解析两个仓库的 main，按提交读取文件树，比较运行映射、原文和关键文件的 Git blob。以下链接固定到本次核对的提交。

- pstack 的[使用说明](https://github.com/cursor/plugins/blob/69cc6836c79e0fe9ec02748f638d76b2caf0f554/harness/pstack/claude-code/README.md)把 [in-your-own-words](https://github.com/cursor/plugins/blob/69cc6836c79e0fe9ec02748f638d76b2caf0f554/harness/pstack/claude-code/skills/in-your-own-words/SKILL.md) 和 [sharpen](https://github.com/cursor/plugins/blob/69cc6836c79e0fe9ec02748f638d76b2caf0f554/harness/pstack/claude-code/skills/sharpen/SKILL.md) 列为两个单独点名的入口。两份原文与起点快照相同。前者复述用户的目标和问题，后者回答四问再改写提示词。能用实验判断的选项由执行者试验，产品偏好留给用户。
- [poteto-mode](https://github.com/cursor/plugins/blob/69cc6836c79e0fe9ec02748f638d76b2caf0f554/harness/pstack/claude-code/skills/poteto-mode/SKILL.md) 开场说明目标后继续执行。[bro](https://github.com/cursor/plugins/blob/69cc6836c79e0fe9ec02748f638d76b2caf0f554/harness/pstack/claude-code/skills/bro/SKILL.md) 简化 AI 上一条回答，仍归 `dev-learn`。
- [reframe](https://github.com/cursor/plugins/blob/69cc6836c79e0fe9ec02748f638d76b2caf0f554/harness/pstack/claude-code/skills/reframe/SKILL.md) 用领域术语及相邻领域的实例重新表述问题。用户只想核对原意时，无需引进额外术语。
- Matt Pocock 的 [triage](https://github.com/mattpocock/skills/blob/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering/triage/SKILL.md) 要求检查正文、讨论、已有决定与代码，`dev-intake` 采用其中的来源整理部分。[grilling](https://github.com/mattpocock/skills/blob/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/productivity/grilling/SKILL.md) 逐轮处理未决选择并要求共识确认。与起点相比，结束条件明确了查清事实，移除了调查并行时机的说明。[to-spec](https://github.com/mattpocock/skills/blob/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering/to-spec/SKILL.md) 综合已有共识写规格。

本次将 `references/goal-restatement.md` 从 `dev-intake` 移到 `dev-restate`。保留原文要求，按本仓入口规范支持自然语言点名。多轮更正、区分假设、举例核对和按约定等待是本地补充。仅调整 pstack 清单中该方法的运行路径和适配说明。核对期间工作区另有材料同步，未将其他快照变化计入本次成果。

## 自然请求

按隔离安装后的入口与参考逐项试用。以下是作者在当前会话逐项演练的结果，未独立测试宿主自动选择技能的行为。

| 输入 | 观察到的交付边界 |
| --- | --- |
| “我分几段说，等我说完再复述。”接着说“每天发邮件提醒我”，后改为“只在工作日，先别发，给我看草稿就好。我说完了。” | `dev-restate` 合并为“你要一份工作日提醒邮件的草稿，先给你看，暂时不发送”。保留提醒方式，替换频率，未增加定时发送任务。 |
| “导出我看到的，先等我确认再改。”随后更正“所有筛选结果，页面别动。” | 先用本页和跨页两种结果核对。收到更正后复述“导出全部符合筛选条件的记录，翻页不影响结果，页面保持原样”。未把范围更正当作开工信号。 |
| “先复述，接着直接把这句话改成提示词。” | 复述后交给 `dev-sharpen`，无额外批准步骤。改写中的建议与原意分开，未执行提示词。 |
| “把聊天和故障记录合成简报，指出还缺什么。” | `dev-intake` 交付带出处的简报。材料未提供时标出缺口，未把用户猜测写成已证实原因。 |
| “把你上一条回答说简单点。” | `dev-learn` 读取普通语言重述方法，重写 AI 上一条解释。 |

## 隔离安装

单独选择 `dev-restate` 时得到一个完整包。另一空目录先从 `30533da` 安装六个旧入口，再按[安装指南](../../../../../../../../docs/usage/installation.md#从需求整理迁出意图复述)更新七个入口并重装。逐文件比对通过，当前安装目录内的复述方法只归 `dev-restate`。Windows 创建 Claude 链接返回 `EPERM`，规范目录可读。

## 检查结果

| 检查 | 结果 |
| --- | --- |
| `npm run check`、`node scripts/check-skill-quality.mjs --report` | 通过。另核对改动文档的本地链接、锚点和复述方法的唯一运行归属 |
| `node --test tests/skill-composition.test.mjs tests/skill-quality.test.mjs tests/materials.test.mjs` | 93 通过，6 跳过，0 失败 |
| `npm run check:package` | 通过。实际 npm 包安装与重装 72 个技能，资源和许可核对通过。Windows 跳过 72 个 Claude 符号链接 |
| `npm run check:full` | 两次结果相同，547 通过，25 跳过，23 失败，退出 1 |
| `30533da` 隔离对照 | 同机运行 `tests/cli.test.mjs`、`tests/install.test.mjs`、`tests/persistence-initialization.test.mjs`、`tests/ops-installation.test.mjs`。107 通过，4 跳过，23 失败。按名称比较，失败集合与完整检查相同，涉及 Windows 链接创建与回滚 |
| `node skills/dev/dev-formal-verify/scripts/demo.mjs` | 完整检查在回归阶段退出，单独补跑后通过。原实现、故障注入、恢复分别退出 0、1、0 |

运行日志与隔离副本在 `temp/dev/2026-12-12-dev-restate/integration/`。

## 当前项目激活

用户要求新增该技能后，在本仓使用源码安装器安装 `dev-restate`，同步更新 `dev-intake`、`dev-sharpen`、`dev-help`、`dev-workflow`、`dev-learn` 与 `dev-review`。保留本仓知识和归档索引的原有导航。未修改其他项目或发布 npm 版本。

七个安装包与对应源码逐文件一致，安装器识别全部七个入口。安装目录中只有 `dev-restate` 保留 `references/goal-restatement.md`。`npm run check` 通过。

本机 Codex CLI 0.177.1 通过 `skills/list` 强制刷新当前工作目录，返回 `dev-restate` 的 `scope=repo`、`enabled=true`，实际路径与 `.agents/skills/dev-restate/SKILL.md` 一致。已核实 Codex 发现技能，未做跨会话自动触发测试。Windows 返回 `EPERM`，未创建 Claude 兼容链接。
