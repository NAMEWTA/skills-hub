# 26 用相近请求验证不同宿主的实际选择

验证安装后是否能找到正确技能，区分发现、读取、执行和最终结果。

[规格 R6](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/26-host-discovery.md)

直接依赖为 [10](10-eval.md)、[11](11-instruction-audit.md)。使用 10 的配对方法和 11 的分流样例。

## 范围与做法

按[宿主资料与十二条自然请求](../research.md)设计评测。先用现版、精简安装和全量安装比较，分开显式点名与自然请求。加入同名来源、缺少同伴包、宿主拒绝、目录链接不可建及不应触发的反例。将包名、描述、路径预算与工具权限分开解释。

限定到已验证的宿主和版本。只有观察到实际漏选或误选才调描述，把区分性动词和成果放在前面。不要自动写用户全局配置、复制四套包、绑定模型或添加流程 JSON。

## 验收

- 记录各宿主可见列表、实际选择、打开的资源、输出与副作用。表中标注实测、文档可证、未覆盖，缺少客户端时不编造运行数据。
- 同一基线测试复述、提示词改写、术语教学和规则审计。不得擅自执行修改、发送请求或删文件。按 10 的预登记判据比较变体。
- 输出逐项可复查的差异，给出维持或修订的证据。最后一轮升级后的全集复验由 27 执行。

## 核对入口

[docs/usage/installation.md](../../../../../../../../docs/usage/installation.md) · [docs/maintenance/skill-quality.md](../../../../../../../../docs/maintenance/skill-quality.md) · [skills/dev/dev-skill-authoring/references/authoring-a-skill.md](../../../../../../../../skills/dev/dev-skill-authoring/references/authoring-a-skill.md) · [skills/dev/dev-review/references/eval.md](../../../../../../../../skills/dev/dev-review/references/eval.md) · [skills/dev/dev-help/references/capabilities.md](../../../../../../../../skills/dev/dev-help/references/capabilities.md)
