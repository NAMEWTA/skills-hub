# 01 单装 Agent 并创建一支团队

交付 [S1 和 S2](../spec.md#s1-独立选装) 的首条可用路径。用户只选设置包就能建立、更新和复查一队，无需 Dev。直接依赖为无。[单装实验](../design.md#我实际检查了哪些边界)说明为什么只移动目录不够。

## 改动范围

- 从 `dev-team-setup` 拆出 `assets/team.md`、`references/configure-team.md`、`references/team-examples.md`、`scripts/team.mjs`，拟建 `skills/agents/agents-team-setup/` 及相应入口、UI 元数据。保留模板通用段、标准格式、局部更新与路径保护。旧入口在共同整合点退出，不能发布两个生成器。
- 负责 [安装器](../../../../../../../../install.mjs)、[持久化目标](../../../../../../../../scripts/init-persistence.mjs)、拟新增 `scripts/persistence/agents.md`、共享导航和新域说明。[路径检查](../../../../../../../../scripts/check-persistence-roots.mjs)与 [doctor 独立诊断](../../../../../../../../skills/tools/tools-doctor/scripts/inspect.mjs)同时认识新域。运行 `node scripts/sync-doctor.mjs` 核对导航副本。不得把现有目录当作待迁移的旧 `agents` 根。
- 同票更新安装契约、持久化与单包装配约定、`AGENTS.md` 的领域清单、用法和包检查中与此入口对应的项目。新域两包逐包验，按当前实际存在的入口检查。本票持有安装和模板注册点，后续只合入新消费者的必要变化。

## 验收

- [x] 在空项目依次试 `list --domain agents`、`install --skill agents-team-setup --dry-run`、实际安装和重装。目录清单与预览一致，只有共享项、Agent 导航及所选本体和可用链接。没有 Dev、默认队或运行报告。原有忽略项、工作树与备份不丢。
- [x] 用[四份团队](../../feature_2026-12-30-dev-team-setup/examples.md)验证预览无写入、创建、检查、同名拒绝、大小写冲突、越界与链接保护、定制保留和单项修改。只改派遣方式不会换通信模板。多队同名跨项目不串用。不采样、不启动。
- [x] 对 [1、2、3 人对照](../design.md#我实际检查了哪些边界)，分别报告结构结果与语义结论。总额 2 且另需两位同时独审时，识别至少需要 3 人，不能宣告正式建队成功。总额 3 或独立岗位明确可错开且总数够用时正常。不得靠解析一两个固定角色名称判断。
- [x] 双向检查 Dev、Agent、Tools 的外域根，含分段构造、反向相对路径与临时文件。真实混装后只更新所选导航。独立诊断能识别 Agent，预览不改变文件。

在仓库根扩展并执行 `node --test tests/persistence-initialization.test.mjs tests/persistence-roots.test.mjs tests/tools-doctor.test.mjs tests/cli.test.mjs`。用隔离项目另查交互预览、语义判断和合法对照。
