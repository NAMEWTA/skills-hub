# 05 在统一目录创建、选择和维护剧本

[NAMEWTA/skills-hub #29 · feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29) · [原文第 5.1、5.2、6、7 节](../source/github-com-namewta-skills-hub-29.md)

**交付**　用户能保存一份剧本，按名称或路径选择，修订和停用不丢记录。

**直接依赖**　[01](01-install-doctor.md) 的 tools 单装、导航和可变业务内容保护。

**规格**　[1 安装和选择领域](../spec.md#1-安装和选择领域)、[2 创建、选择和维护剧本](../spec.md#2-创建选择和维护剧本)。按[正文约定](../playbook.md#正文约定)和[选择与写入边界](../playbook.md#选择和写入时的边界)落地。

**主验**　[验收矩阵](../validation.md)中的 A3、A5、B1、B2、B3、B4、B5、B6、B7、B8。

## 现状与修改范围

基线 `72edcd08`。`dev-workflow/references/custom-workflow.md` 维护一次任务的流程。当前没有可复用用户剧本包，也没有正式剧本目录。

- 新建 `skills/tools/tools-playbook/` 的入口、`references/authoring.md`、`references/storage-and-resolution.md`、`assets/playbook.md`、`assets/index.md`。在此票交付创建、查看、精确定位、修订和停用。仅在实际支持后开放检查与执行，所有意图保留独立触发条件。
- 用户要保存方法时核实真实技能、已有约束和同类定义。按文件名和标题管理身份，正文用场景步骤，按需增量维护剧本索引与 `common/` 下的规则及短索引。首次写规则才建目录。手动走查后回读，说明调用方法和缺口。先用开发方法样本验证结构，正式示例由 07 交付。
- 处理显式文件、当前目录 ID、唯一名称、同名候选、断链、越界、外部未登记文件和停用状态。校验真实路径并保护索引并发写入。安装和运行都不能重置定义。同步帮助中“创作可复用方法”和“执行一次任务”的选择依据。

[本次实施与验证记录](../evidences/05-manage-playbooks.md)。未勾项保留未覆盖的组合场景。

## 验收

- [x] 单装任何一个管理工具不会启动 doctor 或影响旧 Herdr。创建后只有必要业务文件，重装或升级保留字节与人工顺序。
- [x] 只给名称时不会读取所有正文。路径错误不悄悄换选，修订、另建和停用各有可观察结果，不触发产品操作。
- [x] 模拟索引写入失败、两人增量更新、同项冲突和大小写冲突，重试不会覆盖他人内容或生成多份定义。

## 验证入口

使用 `tests/playbook.test.mjs` 存放可确定验证的目录与选择样本。结合 `tests/install.test.mjs`、`tests/persistence-initialization.test.mjs` 和真实 Agent 的创建、修订走查。与 07 联验并发运行不写共享定义，由 10 复核。
