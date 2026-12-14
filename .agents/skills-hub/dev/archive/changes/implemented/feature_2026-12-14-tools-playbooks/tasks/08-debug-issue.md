# 08 分流 Debug 与 Issue 并复用真实证据

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 8、9.2、9.3、10 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　普通缺陷、受限 UI、功能请求与重复事件各走正确分支。

**直接依赖**　[07](07-resume-development.md) 的任务绑定、交接、状态与重复动作核对。

**规格**　[3 执行、确认和恢复](../spec.md#3-执行确认和恢复)、[4 随包示例与验收场景](../spec.md#4-随包示例与验收场景)。遵循[两条示例路线](../playbook.md#两条示例路线)与[分流审查](../review.md#规格轴)。

**主验**　[验收矩阵](../validation.md)中的 C8、D3、D5。

## 现状与修改范围

基线 `72edcd08`。`dev-issue-setup` 负责完整来源。`dev-issue-triage` 不复现。`dev-debug` 与 `dev-issue-fix` 的适用条件和终点不同。

- 在 `assets/examples/` 仅保留 `issue-to-delivery.md` 和 `debug.md`。以项目已安装 dev 和 ops 为前提，按项目实际方法组织步骤，核对每个条件分支实际方法，补充必要的发现说明，不内联调查技能。
- 从报告版本、环境和真实入口建立事实。分类后分别覆盖功能、普通缺陷、可信 UI 修复、重复、材料不足和转交。未复现与明确拒绝分开，记录影响与相邻回归。远端关闭、合并和发布独立确认范围。
- 由平台、项目与原生 ID 定位同一 Change，保留讨论附件与更新版本。重复通知优先接续，竞争写入前落实既有串行机制，不能自行创建监听服务。

[本次实施与验证记录](../evidences/08-debug-issue.md)。未勾项保留未覆盖的组合场景。

## 验收

- [ ] 两个示例可独立检查与选用。缺陷经真实调查与验证，功能和转交绕开无意义复现，分诊输出未冒充已复现。
- [ ] 无真实 UI 能力或可信前提时停止相应步骤。可用时保留双次 UI 及前后证据，修复路径止于已授权的草稿 PR。
- [ ] 同源并发只关联一次，有效新事实保留版本和重验范围，无法核实回执时不重复外发。

## 验证入口

以隔离的普通缺陷、功能请求、UI 报告和重复事件走查，记录方法、产物、恢复点与未执行分支。通过 `tests/playbook.test.mjs` 检查两个资源，结合 `tests/skill-composition.test.mjs` 回归默认路由。不可对真实 #29 回写测试内容。
