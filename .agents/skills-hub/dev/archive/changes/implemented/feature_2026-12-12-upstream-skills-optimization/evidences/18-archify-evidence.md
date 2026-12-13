# 18 绑定代码分析快照和复验依据

[验收票](../tasks/18-archify-evidence.md) · [规格 R4](../spec.md) · [Archify 逐文件清单](../../../../../../../../materials/archify/manifest.tsv)

2026-12-12，Windows，Node.js 24.21.0。在 `0a62643` 工作树上，使用固定来源 `0533457447cf40c351ac2a1744ab642053b88a01` 的完整 3.3.5 中文候选包。使用本仓安装器将候选包安装到隔离项目，以下命令中的 `bin/archify.mjs` 指该项目 `.agents/skills/zh-archify/` 内的入口。过程文件在本机 `temp/dev/opt-arch/`。

## 快照与复验结果

在隔离安装目录的 `modules/code-analysis/` 下用 `node --test --test-concurrency=1` 运行 test 目录中 artifact-binding、verification、adapter-inventory、source-range、calls、workbench、comparability 七份 `.test.mjs`。46 项通过，无跳过或失败，见 `evidence-tests.log`。

- [绑定测试](../../../../../../../../upstream-skills/zh-archify/modules/code-analysis/test/artifact-binding.test.mjs)核实，同一分析能导出接受记录，修改源码后即使发现 ID 保持不变也拒绝旧评审。task 缺必需快照标识、不同来源或改写的原始事实分别触发 `task/snapshot-mismatch` 或 `verification/snapshot-mismatch`，损坏的事实触发 `verification/facts-invalid`。命令按协议退出 2。工作台拒绝混入其他发现或视图上下文，包含空发现集。
- [历史复验测试](../../../../../../../../upstream-skills/zh-archify/modules/code-analysis/test/verification.test.mjs)区分缺失比较、格式错误、固定基线缺失、归属不明和显式旧基线。不可比回执可能正常退出，不能据此宣称修复。来源行范围覆盖 UTF-16 截取和 EOF，适配器覆盖共享文件清单与排除目录。
- [入口](../../../../../../../../upstream-skills/zh-archify/SKILL.md#code-analysis-local-repository-architecture)保留 C/C++ 选择，注明编译数据库、Python clang 绑定和匹配的 libclang。可选 C6 仍限 ts、py、java、go、rust。未运行真实 C/C++ 编译数据库分析或 jscpd 5.4.3，不能推断零发现。通用 [dev-verify 复验依据](../../../../../../../../skills/dev/dev-verify/references/evidence-storage.md)已有原任务、捕获标识、摘要、归属和条件核验，独立程序继续归 zh-archify。

## 已安装版本集成

`npm run check:upstream` 通过。测试用本地两次提交的 TypeScript 仓库，检查固定 base/head、任务 Git 归属、工作树分析、中文工作台、导入 SARIF 规则及新增 storage → service 漂移的位置。没有访问远端。见 `upstream.log`。Python 环境查不到 clang 模块，PATH 未发现 clang 与 jscpd。没有用 Java、Rust、Go 外部工具链做完整项目验收，它们的覆盖限于已运行测试。
