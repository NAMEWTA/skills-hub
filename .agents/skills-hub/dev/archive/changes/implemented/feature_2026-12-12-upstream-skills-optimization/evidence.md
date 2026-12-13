# 上游技能优化验收

2026-12-12，27 张票均有实施结果和同名报告。先将当时的工作提交为 [4e5106a](https://github.com/NAMEWTA/skills-hub/commit/4e5106add0e91b6bb6203d2dc80e5e30432dd6af)，保留远端已发布的 dev-breakthrough，合并并推送 [0a62643](https://github.com/NAMEWTA/skills-hub/commit/0a626439f0617b8051d5aa03ed12d90b70f13dad) 后在当前 main 实施。只归档此 Change。按[后续授权](source/implementation-request.md)发布 [v0.1.57](../../../../deploy/npm/releases/0.1.57.md)。npm 与 GitHub 的公开压缩包逐字节一致。

[规格](spec.md) · [27 张票与逐项证据](plan.md) · [来源差异](source/upstream-delta.md) · [方法研究](research.md) · [审查与修正](review.md)

## 交付结果

| 规格与票据 | 验收结论 |
| --- | --- |
| S1–S4 · 01–02 | 13 个远端的 15 个选定根共有 2,368 个原件。按[同步记录](evidences/01-materials.md)固定 Git 版本。保留[评估时点的 72 个入口](runtime-review.md)与[取舍](optimization.md)。合并基线后安装集合为 69 个领域包和 4 个独立中文包。 |
| R1 · 03–05 | 两轴读取同一最终差异与相关新文件。[公开内容检查](evidences/04-public-content.md)核对真实数据流和对外声明。[草稿验证](evidences/05-pr-ready.md)覆盖未授权、并发与超时。 |
| R2 · 06–09、25 | 任务带有效规格、更正、领域边界与原型依据。按[接续时点](evidences/08-handoff.md)和[决定替代](evidences/25-knowledge.md)区分当时事实、现行规则和待核状态。 |
| R3 · 10–14 | 新增[指令审计](evidences/11-instruction-audit.md)，统一[配对评测](evidences/10-eval.md)。核实替身、时钟、取消协议与次要配置分歧。 |
| R4 · 15–21 | [Web](evidences/15-web.md) 新增骨架屏并迁移 Tooltip，Chrome Extensions 保留 24 份文件。[仪表盘](evidences/16-dashboard.md)验证三个宽度与两种动效偏好。[Archify 3.3.5](evidences/21-archify-package.md)整包更新，覆盖交付、分析、渲染、查看器和并发编辑。 |
| R5 · 22–24 | [开发卷](evidences/22-volumes.md)按真实目标和全部容器引用判断。[地区查询](evidences/23-locale.md)不落盘。[部署超时](evidences/24-deploy.md)按主机回读，检查不重发业务写请求。 |
| R6 · 26–27 | [发现试验](evidences/26-host-discovery.md)移除误识别入口。三种客户端可见 73 个技能。两次升级后选择均有 2 项偏离预先列出的首选，未越过只读授权。[组合报告](evidences/27-integration.md)覆盖 272 个事件及 28 条历史待核。计 291 条采用说明更新，9 个事件仅留材料。 |

## 复验条件与剩余风险

- 实施版通过源码检查、固定树对照、状态图回放、实物 npm 包和 Archify 浏览器检查。相对 `0a62643` 替换 28 个包、保留 45 个。再次安装 73 个都不改动。仓库内已有使用者副本没有统一重装。已有项目按[安装说明](../../../../../../../docs/usage/installation.md)重新激活所需技能。
- 本机 Windows 无法创建相对目录符号链接。全量检查中 23 个失败与对照相同，另遇 Home 文件替换间歇失败，隔离复验通过。[实施提交的 CI](https://github.com/NAMEWTA/skills-hub/actions/runs/48910220018)在 Ubuntu、Windows 和 macOS 26 Intel 均通过，三端各验证 73 个同仓链接。Linux 实际 Claude Code 读取 140 份资源。详见[组合验收](evidences/27-integration.md)。
- 没有用生产服务器、外部 PR 或用户设置做写入试验。未覆盖真实 Apple 模拟器与读屏语音、可选 C/C++ 和 jscpd 分析、泰语母语审校、Grok 客户端及各供应商实际模型回合。具体边界和反例见各票报告。
