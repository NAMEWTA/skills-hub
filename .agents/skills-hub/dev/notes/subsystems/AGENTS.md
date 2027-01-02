# 子系统索引

- 新增行为直达实施或测试先行时，查[目标与图的审核入口](../../../../../docs/development/workflow.md#新功能开工前看什么)。接手高风险计划先核实前提与同版独立复核。只凭材料核验发布结果看[版本与业务回执归属](../../../../../skills/ops/ops-inspect/references/inspection-method.md#只凭已有材料核验发布)。
- 一句话整理成可实施的 Change、只读规划的资料保存、访谈改答或判定可开工范围，查[规划终点](../../../../../docs/development/workflow.md#从一句需求到可实施的-change)。若选节混入实施，查[剧本范围](tools.md#剧本等在哪一步)。

- [团队与派遣](../../../../../docs/usage/agents.md)归 agents。团队与派遣记录统一采用极简硬消费 YAML frontmatter（零 `: null`）；团队配置含四列权限隔离表、熔断阈值及初始化敲定的派遣工具与交流拓扑，不设默认人工停审确认档位；正式派遣按独立协调批次维护 7 列 6 态 `manifest.tsv`（`session_id` / `ephemeral:` / `predecessor`）及可选 `blocking` 门禁，`dispatch.mjs` 提供只读 `check`/`status`（含写工作区互斥、跨 `active` 主题去重与熔断预警）及原子写命令。Home 负责项目交付，Dev 负责工程约束。核对[单装与建队](../../../../../tests/persistence-initialization.test.mjs)、[派遣与熔断](../../../../../tests/agents-dispatch.test.mjs)和[两代旧包迁移](../../../../../tests/doctor.test.mjs)。旧团队与历史派遣原件保留，不从项目名推断方法或把任务数换算成人数。

- UI 审美、设计取舍、片段检索、离线画廊、宿主接入和安装副本，读[UI 设计与动效](ui-design-motion.md)。

- [学习领域](../../../../../docs/usage/learning.md)分开每日认知拓展和有背景的连续问答，运行包可各自单装。新文章检查来源链接和三题格式，旧文不补写。真实作答归原文反馈。目标学习按知识点回看，仅凭讲解不能登记表现。重装只管导航，记录由对应工具维护。旧阅读档案须保留原位，手动复制后才升级索引标记。核对[文章](../../../../../tests/learning-daily-insight.test.mjs)、[目标档案](../../../../../tests/learning-tutor.test.mjs)和[修复](../../../../../tests/doctor.test.mjs)回归。
- [交互安装进度与取消](../../../../../docs/usage/installation.md#交互选择)由主线程显示，单个 Worker 串行执行，等待确认时不持锁。同步 API 仍供非交互入口和 doctor 使用。核对[终端回归](../../../../../tests/interactive-progress.test.mjs)和[事务回归](../../../../../tests/install-progress.test.mjs)。

- 判断领域路径、逐包选装或例外点名时，先核对[领域边界](../../../../../docs/maintenance/skill-authoring.md#通用方法与领域边界)和[依赖反例](../errors/verification-and-build.md#单装与跨域路径混淆)。
- 单装[技术专项](../../../../../docs/usage/tech.md)只初始化共享入口和版本，安装预览与真实落盘须一致。核对[混装及重装](../../../../../tests/persistence-initialization.test.mjs)和[诊断范围](../../../../../tests/tools-doctor.test.mjs)。
- 开发前查旧故障、复盘、归档、项目反思、同名错链、中断后重试或回归失效，读[Change 收尾](change-closure.md)。
- Home 网站、项目登记、分仓日志、公开投影、增量刷新与回退，读[网站与日志](home-website.md)。
- 用户主动审计项目指令、Gitea、工具安装、剧本与共享规则、Home 诊断、doctor 迁移和 Herdr 交接，读[工具与迁移](tools.md)。
- 海报与按选择初始化的系列知识，读[安装与资料归属](../../../../../docs/reference/persistence-roots.md#安装时初始化)和[海报知识](../../../../../skills/offices/offices-poster/references/knowledge.md)。单装其他文档技能不初始化系列。安装器、交互预览、doctor 和分发检查都需核对。[安装回归](../../../../../tests/persistence-initialization.test.mjs) · [真实导出](../../../../../tests/offices-poster.test.mjs)
- 中文正文写作与文件处理的分工见[用法](../../../../../docs/usage/offices.md#中文写作与编辑)。`offices-human` 是自编技能，[来源回归](../../../../../tests/offices.test.mjs)中的空数组表示没有导入文件。选材见[写作参考](../../../../../materials/methods.md#中文写作与编辑)。
- offices 原生脚本的摘要、执行位和多来源追溯，读[办公文档来源](../../../../../materials/README.md#办公文档来源)。
