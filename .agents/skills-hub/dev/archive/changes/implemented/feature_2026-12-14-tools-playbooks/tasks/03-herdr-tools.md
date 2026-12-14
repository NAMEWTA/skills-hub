# 03 通过新入口派发和回读 Herdr 任务

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 4、6、11 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　TUI 与 Core 在新路径使用各自协议，保持三个系统维护入口。

**直接依赖**　[01](01-install-doctor.md) 的 tools 选择、固定导航和安装冲突预检。

**规格**　[1 安装和选择领域](../spec.md#1-安装和选择领域)、[6 Herdr 的兼容边界](../spec.md#6-herdr-的兼容边界)。沿用[控制协议与记录归属](../architecture.md#herdr-入口和记录的交接)。

**主验**　[验收矩阵](../validation.md)中的 A2。

## 现状与修改范围

基线 `72edcd08`。`skills/system/system-herdr/`、`skills/system/system-herdr-core/` 各有正文和派发资产。两者如何寻址、允许在哪个上下文控制、何时收回 worker 均不同。当前回执示例路径层数有偏差。

- 同步迁到 `skills/tools/tools-herdr/` 和 `skills/tools/tools-herdr-core/`。逐一核对名称、触发、互指、正文、topic、manifest、task、report、正式与临时路径。保留原控制前提、编号、验收、交回与失败处置。系统自身的独立变更仍留 system。
- 更新固定域导航、`docs/usage/herdr-coordination.md`、`docs/home/sources.md`、两个材料子清单的 `runtime_paths`、`materials/README.md` 示例和第三方声明。旧来源快照、译文、许可不改。仅调整运行映射时保留 `runtime_reviewed_blob` 的实际核对依据，不声称重新审计。
- 验证干净安装。若发现所选入口对应旧本体或旧链接，先阻断有双重发现风险的安装，交 04 补齐安全切换。当前仓库已跟踪副本由 04 依同一机制处理。

[本次实施与验证记录](../evidences/03-herdr-tools.md)。未勾项保留未覆盖的组合场景。

## 验收

- [ ] TUI 未处于正确上下文时不能控制。Core 核对手册、目标地址与 Lead 回信方式，普通后台请求不触发。
- [ ] 以真实目录演示两类派发、同号回执和业务验收。编码地址、空格、相对路径、跨挂载和附件缺失有可观察结果。
- [x] system 仅留三个主机维护包，新名称、包内资源、路由、来源映射和运行说明一致。

## 验证入口

运行 `node --test tests/persistence-roots.test.mjs tests/persistence-initialization.test.mjs tests/skill-quality.test.mjs tests/materials.test.mjs`。隔离目录回读含 `build%252Ft7` 的链接。可用的 TUI、Core 真实连接分别记录，夹具不可代替未取得的实际控制证据。
