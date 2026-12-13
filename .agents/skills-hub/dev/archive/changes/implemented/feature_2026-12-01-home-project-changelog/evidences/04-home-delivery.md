# Home 入口与安装验证

对应 [04 接入 Home 与验证安装交付](../tasks/04-home-delivery.md)。

新 Home 模板提供项目日志与状态的导航。doctor 定位损坏 JSON、缺失正文、待恢复写入、非普通文件和正文断链并指向 `home-project-changelog`。安装保持已有 Home 入口的 create-only 规则。CLI 直接入口、包内导入和隔离 Git 结果通过针对性验证。

在本机用实际安装器安装 Home 域，在隔离 Home 保存基线、提交 Markdown 和状态 JSON，克隆后直接读取正文并继续收集新提交。夹具锁、临时原件和项目工作树均未进入克隆。用户忽略规则的冲突在 Git inspect 中可见。

本地捕获回放、实际 npm 包安装和 Archify 浏览器验证通过。全量检查中，500 项通过，23 项符号链接相关失败与未改动的 0.1.45 基线一致，22 项跳过。

Ubuntu、Windows、macOS 发布验证通过。公开 tarball 包含完整技能，npm 和 GitHub 附件摘要一致。已有派遣方法与候选回执通过接口和文档走查，真实团队运行依赖具体宿主。 [发布 CI](https://github.com/NAMEWTA/skills-hub/actions/runs/46648545878)、[公开制品](https://github.com/NAMEWTA/skills-hub/releases/tag/v0.1.46)
