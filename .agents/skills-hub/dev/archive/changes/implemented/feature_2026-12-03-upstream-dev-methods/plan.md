# 实施计划

11 张票据均已交付。03、04、05 分别处理跨宿主审查、可比基线和文档站审计。08、09 在现有 `dev-statechart` 内先接入 Lean 审计，再绘制引理图与证明树。11 在两种操作系统上验证了同一安装名的升级和双模式发现。[总验收](evidence.md) · [同包设计与验收矩阵](design.md) · [规格](spec.md) · [41 个技能的取舍](domain-review.md)

## 票据与依赖

| 票据 | 直接依赖 | 验收结果 | 负责范围 |
| --- | --- | --- | --- |
| [01 固定全部来源并核对中文对照](tasks/01-materials.md) | — | [15 个来源树](evidences/01-materials.md) | 材料与校验 |
| [02 同步四个独立中文安装包](tasks/02-independent-zh.md) | 01 的目标树 | [逐包同步](evidences/02-independent-zh.md) | 独立中文包 |
| [03 审查承诺一致的双宿主产物](tasks/03-host-parity.md) | 01 | [跨端差异与过期例外](evidences/03-host-parity.md) | 审查 |
| [04 在复验中辨认原始任务和可比基线](tasks/04-comparable-evidence.md) | 02 | [历史、换配置与换仓](evidences/04-comparable-evidence.md) | 验收和 PR 的引用 |
| [05 为库文档站增加可验证的审计方法](tasks/05-library-docs.md) | 01 | [示例、导出和旧锚点](evidences/05-library-docs.md) | 库文档站 |
| [06 让子票带上可读父项并能查询可认领项](tasks/06-parent-tickets.md) | 01 | [分页、阻塞与草稿](evidences/06-parent-tickets.md) | 规划与 Issue |
| [07 让实施交接绑定所审版本](tasks/07-review-revision.md) | 01 | [固定提交与工作区差异](evidences/07-review-revision.md) | 实施与审查交接 |
| [08 在 dev-statechart 现有入口审计 Lean 定理](tasks/08-lean-audit.md) | 01 | [Lean 与 TLC 实跑](evidences/08-lean-audit.md) | 共用 CLI，交付事实与审计报告 |
| [09 在 dev-statechart 中绘制引理图和证明树](tasks/09-lean-charts.md) | 08 | [双主题与固定回放](evidences/09-lean-charts.md) | 同包绘图、可选视图与固定回放 |
| [10 核对非模态浮层和复合控件的可见焦点](tasks/10-visible-focus.md) | 02 | [浏览器实测](evidences/10-visible-focus.md) | Web 交互验收 |
| [11 核对既有入口的发现、安装和采用关系](tasks/11-routing.md) | 03、04、05、06、07、09、10 | [双平台实际制品](evidences/11-routing.md) | 单包与整域安装、发现与映射 |

01 与 02 可从同一批远端固定对象并行准备。正式材料父清单由同一人顺序应用。03、05、06、07、08 读取 01 的固定材料。04、10 使用 02 的中文包及验收。08 交给 09 两组真实定理事实，一组闭合，一组有发现。09 在既有 CLI 上补图，两票共用入口文件，按次序交接。11 在各项形成可用产物后统一更新帮助、工作流和映射。

## 开工与联验

1. 从票据所列的负责文件和固定来源开始。03 只在审查包维护完整的双端检查方法，04 只在验证包维护基线可比性。06 的本地职责与平台操作分开。07 沿用既有审查基线，直接修改实施交接。共享帮助、归属表、总入口和父清单由整合者统一写入。
2. 每票先走一个会失败的用户场景，再对照预期结果。05 可用项目已有的示例检查器，08 先核实宿主可实际运行固定 Lean/Lake，10 使用真实浏览器与可记录焦点的页面。单纯文字说明以内容和自然请求走查验收。需要实跑的分支须保留版本、操作和可观察结果。
3. 依次核对来源归属、实际目录、包内引用、测试和帮助。对 `dev-statechart` 从真实 tarball 走一次单技能安装和一次 dev 整域安装，在消费者项目验证 TLC/Lean 分派。使用 `npm run check:full`、`npm run check:statechart`、`npm run check:package`。实际运行、固定捕获回放及尚缺工具的平台分别记录。
4. 进度记在原票。各票的实际结果保存为 `evidences/` 下的同名报告，跨票结论、测试环境与限制见[总验收](evidence.md)。

同步阶段使用 Windows 上的独立准备树核对 pstack、Matt、DeepSeek/Herdr/Speculo 和独立包。实施阶段在 Windows 验证固定版 Lean/Lake、TLC 和真实浏览器，并在本机 Ubuntu 虚拟机补验安装链接、实际 TLC 进程回收和整个仓库的测试。
