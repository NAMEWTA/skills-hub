# 04 规则能拦住哪一类越界

从[架构 Lint 示例](../../../../../../skills/dev/dev-guardrails/references/architecture-lint.md)直接提取平面配置，在隔离目录使用 ESLint 9.39.2 的 `lintText`，按真实相对路径分别送入六个样本。没有给项目增加 ESLint 依赖。

| 样本 | 实际结果 |
| --- | --- |
| 页面直接静态导入私有缓存 | 1 个 `no-restricted-imports` 错误，指明应通过 `@orders/read`，每次核验现行权限 |
| 页面导入公开读服务、服务内部导入缓存 | 各 0 错误 |
| 页面改用另一别名、中转导出入口、动态拼接标识 | 各 0 错误。这三个是未覆盖路径，不能据此认定没有越界 |

别名先用现成配置补齐。可重复、可解析的漏检才考虑扩展规则。对未知动态目标，用授权可读和撤权拒绝作集成对照。误报先收窄范围，例外标明负责人和退出条件，已有边界独立拦截后才退役重复检查。

仓库实际检查 `node scripts/check-persistence-roots.mjs` 通过。[跨域规则回归](../../../../../../tests/persistence-roots.test.mjs)核对剧本交接结果合法、直指其他领域目录时给出位置与错误。已包含在 [53 项定向测试](03-integration-first.md)中。
