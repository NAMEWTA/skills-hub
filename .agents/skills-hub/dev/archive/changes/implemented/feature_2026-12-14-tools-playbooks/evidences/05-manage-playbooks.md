# 05 创建和选择剧本

[原票](../tasks/05-manage-playbooks.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

## 场景剧本复验

隔离项目 `scene-isolated/` 单装后仅有固定导航。依据已安装的编写方法创建 `monthly.md`、`common/confirm.md` 和两级索引，未运行产品操作。重装后逐一核对索引、剧本、规则及在途摘要，内容不变。后加 `feature.md` 从另一个场景引用同一条确认规则。整套测试中的迁移检查另核对原字节和修改时间。

## 首轮实施记录

以下记录对应改版前的原始样本，现行格式以[场景剧本设计](../playbook.md#正文约定)为准。

入口、正文模板、用户索引和按需存储已随包交付。名称只经当前根选择，显式路径优先，停用及重名时不猜测。

## 实际核对

`node --test tests/playbook.test.mjs tests/project-migration.test.mjs`。已用重名、断链、索引冲突、越界和双根项目检验。`report-project/` 单装仅有 tools。按示例创建 `periodic-report.md` 和索引，按 ID 回读。创建后尚无运行结果或自动调度。

## 证据边界

另建 daily-team 时模拟正文先落、索引中断，按名称返回 1。补登记时重读并保留他人备注，同项发生变化后拒绝以旧值覆盖。名称查找成功，停用后退出 2，原定义保持，重装后两行与备注均在。多写入者协调是 Agent 与原负责人承担的方法，未证明有跨主机互斥。
