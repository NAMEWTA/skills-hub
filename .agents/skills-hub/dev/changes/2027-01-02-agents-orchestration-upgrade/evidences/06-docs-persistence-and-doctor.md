# 06 同步领域导航、使用文档、子系统知识与迁移回归验收报告

- 对应票据：[06-docs-persistence-and-doctor.md](../tasks/06-docs-persistence-and-doctor.md)
- 执行时间：2027-01-02

## 实际交付

1. 更新安装器领域导航模板 [scripts/persistence/agents.md](../../../../../../scripts/persistence/agents.md)。
2. 同步更新 [docs/usage/agents.md](../../../../../../docs/usage/agents.md)（补齐与 `dev` Change 1:1 / 1:N 目录粒度规则、极简 YAML、7 列 6 态总账、门禁阻断、熔断与 `dispatch.mjs` 命令）、[docs/development/environment.md](../../../../../../docs/development/environment.md)、[docs/reference/persistence-roots.md](../../../../../../docs/reference/persistence-roots.md) 与 [.agents/skills-hub/dev/notes/subsystems/AGENTS.md](../../../../../../.agents/skills-hub/dev/notes/subsystems/AGENTS.md)。

## 验证结果

| 命令 / 检查 | 退出码 | 实际结果 |
| --- | --- | --- |
| `rg -n "check-dispatch\|session_ref" skills/ docs/ scripts/ tests/` | 0 | 仅余 `tests/agents-dispatch.test.mjs:26` 的删除断言（`assert.equal(fs.existsSync(...check-dispatch.mjs), false)`），活跃引用零残留 |
| `node scripts/validate.mjs` | 0 | 95 技能、1202 Markdown、3705 本地链接全通过 |
| `node scripts/check-persistence-roots.mjs` | 0 | 全仓零跨域路径违规 |
| `node --test tests/doctor.test.mjs tests/persistence-roots.test.mjs tests/skill-composition.test.mjs` | 0 | 34 passed, 0 failed |
