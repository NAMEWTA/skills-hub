# 11 核对既有入口的发现、安装和采用关系

**规格条款**　D8，见[当前规格](../spec.md)。

**直接依赖**　[03](03-host-parity.md)、[04](04-comparable-evidence.md)、[05](05-library-docs.md)、[06](06-parent-tickets.md)、[07](07-review-revision.md)、[09](09-lean-charts.md)、[10](10-visible-focus.md) 的已交付行为。

## 交付

集成后用户能从现有技能名称找到对应方法。整合者更新方法归属、开发流程、帮助、工作流、适用元数据、安装导航、材料映射与第三方声明。CHANGELOG 记录实际交付的用户可见能力。继续记录已确认的 ADR 本地取舍。[方法归属](../../../../../../../../docs/development/method-ownership.md) · [开发流程](../../../../../../../../docs/development/workflow.md) · [能力地图](../../../../../../../../skills/dev/dev-help/references/capabilities.md) · [工作流路由](../../../../../../../../skills/dev/dev-workflow/SKILL.md) · [第三方声明](../../../../../../../../THIRD_PARTY_NOTICES.md) · [CHANGELOG](../../../../../../../../CHANGELOG.md)

`dev-statechart` 的同一个安装名与宿主元数据覆盖 TLC 和 Lean。更新[验证指南](../../../../../../../../skills/dev/dev-help/references/guide-verification.md)、[帮助方法](../../../../../../../../skills/dev/dev-help/references/help-method.md)、[工作流交接](../../../../../../../../skills/dev/dev-workflow/references/method-handoffs.md)与[形式化工具选型](../../../../../../../../skills/dev/dev-formal-verify/SKILL.md)中“仅接收 TLC”一类旧说明，逐处判断 `dev-verify`、`dev-setup` 及维护指南的调用语境。JS 有限状态模型仍走自身检查器。

pstack 同时描述两种模式的入口、启动器、worker 与渲染说明，以及实际采用的 Lean 专用方法，归同一 `dev-statechart` 包。按真实运行文件回填源映射，逐条说明外部提取器、移植的 JS 算法和纯捕获夹具各自用途，有实施证据才推进 `runtime_reviewed_blob`。[来源记录](../source/upstream-delta.md) · [详细设计](../design.md)

## 验收

在两个隔离消费者项目分别使用实际 tarball 执行 `install --skill dev-statechart` 和 `install --domain dev`，读回资源并运行两个模式。旧版已装项目按原安装名重新激活后，检查新 Lean 资料和原 TLC 例子。工作区源码和 `materials/` 均不作为消费者的运行依赖。[安装契约](../../../../../../../../docs/usage/installation.md) · [矩阵 A8](../design.md#验收矩阵)

以自然请求走查“画 TLC 反例”“核对已有 Lean 定理”“查看本项目 JS 模型”“解释普通流程”“审查跨端承诺”“润色一段文字”“审计文档站”“只写子票草稿”。核对两种图的单一归属和其他已同意建议的入口。重跑完整检查、状态图回放及真实制品检查，记录所用外部工具、平台和可复现结果。

## 进度

已整合。14 条自然请求走查、11 份安装后参考、三种真实制品安装路径、两端 TLC、Windows Lean、Linux 信号回收和来源映射均已核对。[逐项验收](../evidences/11-routing.md)
