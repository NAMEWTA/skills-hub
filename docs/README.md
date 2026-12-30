# 项目文档

从要完成的任务进入。技能包维护完整执行方法和模板，文档提供使用入口、项目契约和维护说明。

## 安装与使用

| 需要做什么 | 阅读 |
| --- | --- |
| 安装、升级、预览或恢复技能 | [安装契约](usage/installation.md) |
| 写作和润色中文报告、制作海报，处理 Word、PDF、PPT、Excel 或识别扫描件 | [offices 文档处理](usage/offices.md) |
| 自由探索、按学习背景追问、练习、建立学习网或复核资料变化 | [学习方法](usage/learning.md) |
| 按平台、框架或运行时选装专项技能 | [技术专项选装与复核](usage/tech.md) |
| 主动审计项目指令、操作 Gitea、编写剧本或只读诊断 Home | [工具与剧本](usage/tools.md) |
| 选择独立的上游中文技能并了解运行依赖 | [上游独立中文技能](usage/upstream-skills.md) |
| 安装、调用或按规范维护独立通用提示词（`prompts/`） | [通用提示词](usage/prompts.md) |
| 用 Herdr Core 启动 agent、派发任务、收取结果 | [Herdr 协作](usage/herdr-coordination.md) |

## 开发协作

| 需要做什么 | 阅读 |
| --- | --- |
| 判断开发阶段，组合需要的技能 | [开发流程](development/workflow.md) |
| 初始化项目团队、约定角色人数、选择派遣与交流方式、单独查询容量 | [团队与派遣](usage/agents.md)、[开发环境](development/environment.md) |
| 查明完整方法由哪个技能维护 | [开发方法归属](development/method-ownership.md) |
| 提取设计规范、复用微动效组件、审计或修复 UI | [UI 设计与优化](development/ui-design.md) |
| 确认可交互原型并把确认结果交给实施 | [交互原型](development/prototype.md) |
| 保存开发现场、暂停或从交接继续 | [开发交接](development/handoff.md) |
| 将想法写成可认领 Issue，完善正文或追加评论 | [Issue 撰写与维护](development/issues.md) |
| 接入问题报告、分诊或持续任务 | [报告来源](development/issue-sources.md) |

## 个人 Home

| 需要做什么 | 阅读 |
| --- | --- |
| 建立 Home、登记已有项目并按用户选择协作 | [Home 说明](home/overview.md) |
| 查明 Home 任务、配置、知识与历史的维护者 | [Home 方法归属](home/method-ownership.md) |
| 核对结构、危险路径、实际多级协作与宿主发现 | [Home 验证](home/validation.md) |
| 对照研究结论、材料采用和取舍 | [Home 来源](../materials/methods.md#home-来源与适配) |

## 运行运维

| 需要做什么 | 阅读 |
| --- | --- |
| 安装 ops，检查或维护多项目、多服务器 | [ops 使用说明](operations/overview.md) |
| 查清 ops 技能职责及运维与部署的交界 | [ops 方法归属](operations/method-ownership.md) |
| 验证记录工具、隔离 SSH 和运维场景 | [ops 验证](operations/validation.md) |

## 项目参考

| 需要了解什么 | 阅读 |
| --- | --- |
| 项目组件、安装器和运行包如何组织 | [项目架构](reference/architecture.md) |
| 原件、中文底稿和运行资源如何对应 | [资源组织](reference/resources.md) |
| 各领域的项目资料保存在哪，旧资料怎么迁移 | [领域持久化](reference/persistence-roots.md) |
| 怎样维护、归档和复用项目知识 | [知识与归档](reference/knowledge.md) |

## 仓库维护

| 需要做什么 | 阅读 |
| --- | --- |
| 核对仓库约束或同步上游来源 | [开发约束](maintenance/development-constraints.md) |
| 编写或整合技能 | [技能编写指南](maintenance/skill-authoring.md) |
| 检查入口预算、包资源或 Git hooks | [质量门禁](maintenance/skill-quality.md) |
| 选择验证命令、解释运行结果 | [验证指南](maintenance/validation.md) |
| 发布 npm、准备 GitHub Release 或恢复部分发布 | [发布指南](maintenance/release.md) |

贡献前阅读 [AGENTS.md](../AGENTS.md)。第三方来源和许可见[第三方声明](../THIRD_PARTY_NOTICES.md)，用户可见的版本变化见[更新记录](../CHANGELOG.md)。

## 维护文档

安装、技能入口、校验或发布行为发生变化时，在同一改动中更新对应正文和示例。文档移位时，更新总导航、仓内入链以及受影响的章节链接。一次任务的计划、调查、验证和验收证据放在 `.agents/skills-hub/dev/changes/<日期-主题>/`，长期知识放在 `.agents/skills-hub/dev/notes/`，环境部署手册归 ops 项目目录，环境部署结果归 ops run。本仓 npm 和 GitHub Release 的核验记录按[发布指南](maintenance/release.md)保存在 `.agents/skills-hub/dev/deploy/npm/releases/`。
