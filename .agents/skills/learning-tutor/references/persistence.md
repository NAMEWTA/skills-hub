# 记录与恢复

在使用者项目根以 Node.js 22.14+ 执行[记录工具](../scripts/journal.mjs)。它只用标准库，由[进度规则](../scripts/progress.mjs)回放文档。教学内容和证据判断由助手负责，脚本核对结构、顺序、等级条件与日期。

## 位置和命令

- 安装器维护 `.agents/skills-hub/learning/AGENTS.md`。只读查找不创建目标。
- 长期根为 `.agents/skills-hub/learning/learning-tutor/`。根 `AGENTS.md` 链接每个目标。每个目标用稳定、无隐私的短 ID，例如 `java-basics`。只用小写英文、数字和单个连字符连接，最多 48 字符，避开设备保留名。
- 每个目标只有自动生成的 `AGENTS.md` 和按序保存的 `000001-YYYY-MM-DD-计划.md`、`000002-YYYY-MM-DD-诊断.md` 等原件。两层索引都可重建，不在自动页写笔记。原件不要删除或重排。长代码或图表可附在正文，已有作品链接其真实位置和版本。
- 把真实内容写到 `temp/skills-hub/learning/learning-tutor/` 中独立命名的 Markdown 草稿。先核实目录无链接。个人材料可能进入版本管理，省去身份信息、凭据和无关私事。禁止将档案写入安装包或自行发布。

在项目根运行，按实际文件和记录数替换参数。路径含空格时加引号。

```sh
node .agents/skills/learning-tutor/scripts/journal.mjs status
node .agents/skills/learning-tutor/scripts/journal.mjs start exam-data temp/skills-hub/learning/learning-tutor/plan.md
node .agents/skills/learning-tutor/scripts/journal.mjs status exam-data
node .agents/skills/learning-tutor/scripts/journal.mjs save exam-data 1 temp/skills-hub/learning/learning-tutor/lesson.md
node .agents/skills/learning-tutor/scripts/journal.mjs rebuild
```

`status` 按本地今天列出各目标与到期项，带 ID 展示能力表、续学位置与记录数。完整历史和错题与提示记录在目标索引中，按需查找。`start` 新建，`save` 要求已有记录数仍与读取时相同。成功返回 0，写入时输出路径。逐一核对原件、索引链接和 `status`。跨时区先核对项目本地日期，实际学习时间有差异时在正文标明。

## 记录格式

从[计划](../assets/plan.md)或[课次](../assets/record.md)取结构，替换全部示例内容。首行一级标题，接下列元数据，每行一个字段，然后单独一行 `## 正文` 和可独立阅读的内容。字段顺序按下表。正文可以自由使用列表、链接、公式和代码。标题、下一步和证据写纯文本。

| 行 | 何时填写 |
| --- | --- |
| `- 类型：计划` | 首份只能是计划。其后用诊断、课堂、练习、追问、复习、复盘、调整、评估或结业。 |
| `- 阶段：基础巩固` | 必填，自定当前周期和重点。 |
| `- 下一步：换一张表判断分母` | 必填，等回答时写下原问题，结业后给维护动作。 |
| `- 能力：选择基期 \| 4` | 计划至少一项，调整可扩展或更新目标等级。保留同名项的证据，改变考查对象用新名。 |
| `- 表现：选择基期 \| 回忆 \| 隔日独立找到了去年列并说出原因` | 有实际证据才记。每项每份最多一条。取值为陌生、听过、跟做、借助、独立、回忆、迁移、讲授或失误。判据见[能力与复习](mastery.md)。 |
| `- 复习：选择基期 \| 2027-01-06` | 可省略，覆盖自动安排。用不早于记录日的真实日期。 |
| `- 综合：独立处理了含两组口径的统计表并排除了干扰列` | 仅结业必填，正文附逐项新题和综合任务依据。本次各项均需独立表现。 |

照样例用半角竖线分隔，值内不含竖线。计划、只讲解、未答和纯复盘不编造表现。多轮混合测验先逐题保存题面和原答，最终在评估或结业文档统一录入表现。调整期限或方向写下旧约定、新依据与取舍。纠错时保留原始记录，在新文档说明并复核受影响能力。

## 故障与只读

失败退出 1。发现重复 ID、记录数冲突或写入中断，先读目录和 `status`，若已有对应原件只需 `rebuild`，禁止盲目重发。索引遗失或过期时按原文重建。索引有手改先备份并核实，缺号、日期倒退或原件损坏要从备份找回。仅在确认进程退出且没有写入后处理遗留的 `.agents/skills-hub/learning/.learning-tutor.lock`。路径冲突、符号链接或硬链接要停写，保留原物。

明确只读时不重建、不写草稿。无写权限或缺少运行环境时，先给完整 Markdown 和续学信息，注明未落盘。收到粘贴的旧进度时核对目标、日期、作答和证据，缺失内容标待测，不按自报等级直接结业。
