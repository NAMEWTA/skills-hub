# 11 方法发现、来源映射与实际安装

2026-12-03，使用同一个 `@namewta/skills-hub@0.1.50` 本地 tarball 在 Windows 和 Ubuntu 的空项目各走三条路径。制品 SHA-256 为 `f5c10d4867791ab2df090dd2ebfb9194f85103cc1128b8633b1eb90d1e8ed605`。每次从消费者的 `.agents/skills/dev-statechart/` 运行正式入口。[原票](../tasks/11-routing.md) · [命令与固定工具](../../../../../../../../skills/dev/dev-statechart/references/runtime.md)

| 安装或运行条件 | 实际观察 |
| --- | --- |
| 只安装 `dev-statechart`、安装 `--domain dev` | 两个平台的两条路径均提供 `.tla` 与 `.lean` 的同一入口、完整参考、脚本和主题 |
| 旧消费者重新安装 | 两个平台均先安装已发布的 0.1.49，再在原项目使用新制品更新相同技能名。更新后仍能走原有额度模型和新的定理入口 |
| Windows，Node 24.21.0 | 三个项目均在找不到 Java 的环境完成真实 Lean 审计，生成事实、报告、引理图和证明树。用安装后的渲染器和主题生成 SVG。普通账户遇到 EPERM 时安装器报告跳过 Claude 链接，规范目录可用 |
| Ubuntu，Node 26.11.1 | 三个项目的 Claude 相对链接均指向各自规范目录。主机未配置 Lean，三次仍正常执行真实 TLC。实际 Lean 编译器验收来自 Windows |
| 两端工具与退出 | 三种安装均可独立检出 `NoOversell`，退出 1。修复配置退出 0。对应工具不可用时退出 2，目标位置没有部分结果 |
| Ubuntu 进程与证据 | 等实际 Java TLC 进程启动，分别给父命令发送 SIGINT、SIGTERM，得到 130、143。两次的 Java PID 均从 `/proc` 消失，无残留暂存，既有哨兵的 SHA-256 相同 |

## 发现与方法归属

解开两端消费测试使用的 tarball，逐字节对照归档时的工作区。41 个 dev 技能共 425 份文件，4 个独立中文包共 859 份文件，文件集合与内容均相同。同期第三方声明另外增加了一条系统域的 Mihomo 署名，本次采用的方法署名逐字相符。复核结果保存在 `temp/dev/upstream-dev-implementation/root/consumed-artifact.json`。

逐条按帮助、工作流与消费安装走查 14 条自然请求。TLC 反例和 Lean 目标定理均命中 `dev-statechart`。工具选型、JS 有限状态模型和普通流程图各自通往已有方法。跨端一致性、可比基线、库文档站、父工单、固定实施版本和可见焦点分别交给相应负责包。另测单段文字润色和纯工作区审查。逐份核对 11 份已安装参考的 SHA-256，并在已安装的 JS 检查器实跑正常、注入故障、恢复三步，退出依次为 0、1、0。走查使用这些实际请求和入口，没有测量模型自动触发概率。[能力地图](../../../../../../../../skills/dev/dev-help/references/capabilities.md) · [方法交接](../../../../../../../../skills/dev/dev-workflow/references/method-handoffs.md) · [形式化选型](../../../../../../../../skills/dev/dev-formal-verify/SKILL.md)

原 10 项受影响的 dev 映射中，6 项 pstack、2 项 Matt、1 项 DeepSeek 经行为复核前移。Matt 的 ADR 格式保留此前已核对的 blob `d7e61f30a9fd8ca70d9ee68f019c2a9ebf2d13f7`，继续采用本地已记录的替代关系与现行入口。另有 31 项首次采用，pstack 22 项、Matt 8 项、DeepSeek 1 项。清单区分外部固定提取器、运行包中的 JS 实现与静态捕获。Google 和 Archify 的中文独立包仍保有完整的一对一映射，其案例在 dev 方法中的用途另外署名。[pstack 清单](../../../../../../../../materials/pstack/manifest.tsv) · [Matt 清单](../../../../../../../../materials/mattpocock-skills/manifest.tsv) · [DeepSeek 清单](../../../../../../../../materials/deepseek-harness/manifest.tsv) · [第三方声明](../../../../../../../../THIRD_PARTY_NOTICES.md)

运行原件在 `temp/dev/upstream-dev-implementation/`。方法走查与参考摘要见 `methods/routing.md`、`methods/routing-install.log`。两端消费回执分别为 `consumer/consumer-win32-u68ffY/summary.json` 和 `consumer/linux-final-evidence/summary.json`。真实 JVM 的进程参数、信号、退出与哨兵摘要在 `consumer/linux-final-evidence/single/temp/dev/signals/summary.json`。完整仓库与制品检查结果见[总验收](../evidence.md)。
