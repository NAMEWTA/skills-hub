# 04 按变更类型和实际影响判断证据

父项 [#28 refactor(dev): 完善子系统知识、Change 归档反思与文档测试同步机制](https://github.com/NAMEWTA/skills-hub/issues/28)。以[用户更正后的范围](../decisions.md)为准。

承担[规格](../spec.md)第 4 节和第 5 节的补验条件。直接依赖 [02](02-reflection.md) 的证据失效与任务返回条件。

验证者能区分缺陷、新行为、保持行为重构、补测、文档和旧环境不可用。验证包维护按受影响功能、消费者和公共约束工作。保留独立全量入口。真实产品缺陷返回原任务。

本票负责 [dev-tdd 回归](../../../../../../../../skills/dev/dev-tdd/references/bug-regression-tdd.md)、[dev-verify](../../../../../../../../skills/dev/dev-verify/SKILL.md)、[维护方法](../../../../../../../../skills/dev/dev-verify/references/verification-maintenance.md)和[取证](../../../../../../../../skills/dev/dev-verify/references/evidence-storage.md)。核对功能图索引、源码调查、驱动、清理、结果范围，复用 [checkEvidence](../../../../../../../../skills/dev/dev-verify/scripts/check-evidence.mjs)。不在验证包维护期间修改产品或降低断言。

## 验收

- [x] [C1–C6](../validation.md#c-验证与失效) 包含既有缺陷重放、保持行为前后通过、隔离故障注入、旧环境不足和新契约样本。每次记录旧新版本和测试输入。
- [x] 同一可操作功能图分别运行局部、无范围与显式全量。局部不碰无关功能，全量不得漏查，产品问题不能靠改文档消失。
- [x] D5、E7 对获选票指定同名文件，验证缺一份报告会被识别，未选票不造报告。复验保留历史失败，更新原报告。

## 执行结果

已实施并复核本票范围。见[同名报告](../evidences/04-verification.md)。
