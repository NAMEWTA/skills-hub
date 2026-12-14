# 08 Debug 与 Issue 分流

[原票](../tasks/08-debug-issue.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

## 两份随包示例

按用户指定顺序在技能入口列出 Issue 交付、缺陷排查。前者从同一来源留存与分诊开始，按需进入功能、普通缺陷或受限 UI 修复，指定环境交付才用部署方法。后者按证据区分应用根因与环境异常，区分同制品恢复和部署变更。

`node --test tests/playbook.test.mjs` 六组通过。单装时两例报告必需技能缺口和条件部署依赖，不补装。隔离项目放入完整 dev、ops 运行包后，两例均能定位到真实技能，缺口清空。只检查方法引用和分支，未实际部署、创建 PR 或写回 Issue。

## 先前场景剧本复验

新 Debug 与 Issue 示例均能由独立包读取。按自然语言走查，缺环境、未复现及证据不足各保留原事实。仅分诊到判断为止，受限修复必须先有可信交接与前后证据，最多交获准草稿 PR。未调用外部平台、实际修复 UI 或创建 PR。

## 首轮实施记录

以下记录对应改版前的原始样本，现行格式以[场景剧本设计](../playbook.md#正文约定)为准。

交付 `debug.md`、`issue-to-delivery.md` 和阶段衔接。用当前 #29 作为功能请求走读，从同源正文和已有 Change 进入规格，跳过缺陷复现。对普通问题检查调查分支，对 UI 修复核对可信交接、双次复现和草稿 PR 边界。

## 实际核对

`node --test tests/playbook.test.mjs tests/skill-composition.test.mjs`。按两个文件实际入口检查无结构错误，引用可在已装 dev 中解析。对照 triage、debug、issue-fix 现行入口检查返回点，待体验确认时停在 S40。

## 证据边界

属于结构验证与方法走查。没有运行真实 UI 失败复现、创建 PR、向 Issue 回写或接入并发事件平台。
