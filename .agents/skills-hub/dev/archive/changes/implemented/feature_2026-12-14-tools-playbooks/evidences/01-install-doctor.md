# 01 选域安装和只读诊断

[原票](../tasks/01-install-doctor.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

原用例在缺少 tools 固定导航时失败。现行 `scripts/init-persistence.mjs` 只搬迁选中域，先保护旧根和目标根。`tools-doctor` 随包携带固定规则，`scripts/sync-doctor.mjs` 从安装器模板同步。

## 实际核对

执行 `node --test tests/project-migration.test.mjs tests/persistence-initialization.test.mjs tests/cli.test.mjs tests/herdr-upgrade.test.mjs`。覆盖拒绝预览、版本、忽略、双向登记、外仓检出、链接和并发写入。旧 dev 双根、在途派发和人工剧本共存时可单装。新增分批 ops 用例，在真正 rename 前后用 Git 检查 env.md 仍被忽略。

## 证据边界

单装和同版重装的字节及时间检查见 02。实际 Claude 相对链接能力见 10。
