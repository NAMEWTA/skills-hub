# Gitea 工具验证

[实施票据](../tasks/01-gitea.md) · 2026-12-15 · Windows，Node.js 24.21.0，基线 `ca5d904` 上的工作树。

在当前 GitHub 检出调用 `repo view`，没有把它选作 Gitea。首次 `api describe repoMergePullRequest` 因帮助文字空格导致参数计数错误。修正后匿名读取授权实例，确认 1.27.3、合并方法 POST、必填字段 do、头提交和分支处理字段。

## 授权实例

在独立本地项目单装后操作 Gitea 1.27.3。测试只发起一次私有仓库创建，每次后续写入前重新读取并核对仓库 ID、完整名称和私有状态。只允许本次新仓库所需的 POST、PATCH。保留新仓库，不写入其他仓库或管理资源，不保存令牌。以下编号仅指该测试仓库。

- 用本地 Git 远端定位，读取默认分支 main。创建标签和里程碑，创建 Issue #1，核对中文正文、标签、里程碑、评论、编辑、关闭及重开。最终状态 open，普通评论 1 条。
- 从 main 建 verify 分支，创建测试文件，打开 PR #2。核实 diff、变更文件和分页。每页一项取回共享编号 2、1，分别查询只有一个 Issue 和一个 PR。提交 COMMENT 正式评审，按已审 SHA 合并，回读 merged 和保留的源分支。
- 发布 v0.0.1。先核对草稿，再上传 27 字节附件，转正式发布后核对标签提交等于 PR 的合并提交。下载到新文件，逐字节一致。
- 以上流程在首轮实测版本完成。后续针对实例绑定、路径冲突、分页、字段回读和标签筛选的修改通过本地模拟复验，未重复执行线上写入。真实实例未测管理员写入、组织变更、工作流触发、删除、自动合并、跨仓 PR 或其他版本。

## 审查与隔离回归

独立规格及规范审查复现了空参数回落、环境令牌缺少实例绑定、团队模板混入仓库、回读字段未生效及跨页遗失总数。修复后 `node --test tests/gitea.test.mjs` 覆盖上述边界、Git 专用凭据、字段两种大小写、排队、草稿、附件和 OpenAPI 3。失败探针曾检出选项 token 错用 type，改为 kind 后拒绝未知与空目标。

Codex CLI 0.177.4 分别在单装与全装隔离项目接收“我要查看当前 Gitea 仓库所有打开的 Issue，并单独列出 PR”。首次忽略用户配置时两者都选中技能，但读取被拒。保留本机配置复测，两者均返回包内脚本的 `issue list --state open --all` 和 `pr list --state open --all`。子会话的 PowerShell 初始化失败，后续工具事件无法单独证明完整参考读取。另从两份安装直接读取入口和对应参考、执行命令帮助。点名技能取得 Issue 命令，GitHub 对照请求采用 gh。没有向这些会话传递实测凭据。

`npm run check:package` 通过，80 个技能、1974 个分发文件。受 Windows EPERM 限制，未验证 Claude 符号链接，已核对本体。首轮全仓检查发现导航超出 400 字，缩到 389 字并同步 doctor。Home 临时文件重命名 EPERM 单测复验通过。第二轮 PR 和附件模拟请求报 TypeError，本机动态端口范围包含 Fetch 禁止端口，独立监听 6667 复现 bad port，改用随机高端口并处理冲突。

最终 `npm run check:full` 退出 0，657 项通过、0 失败、28 跳过，包括 Windows 符号链接和平台相关项。8 组 Gitea 用例全部通过。`npm run check`、`node scripts/check-skill-quality.mjs --report` 和 `git diff --check` 通过。`tools-gitea` 入口 28 行、1130 个非空白字符。运行日志在本机 `temp/skills-hub/dev/2026-12-15-tools-gitea/integration/run1/`。
