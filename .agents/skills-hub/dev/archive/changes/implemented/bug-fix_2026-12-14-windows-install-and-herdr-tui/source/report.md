# 本地安装报告与需求

来源为 2026-12-14 用户提供的 PowerShell 输出和同一会话的本机排查。以下按发生顺序保留故障原文和验证条件，省略重复的界面边框。未关联远端 Issue。

## 用户原始请求

> 请你为我总结以上发生的问题，帮我在 D:\Document\code\skills-hub\.agents\skills-hub\dev\changes 创建一个新的change用于解决以上安装时发生的问题。另外请你帮我将D:\Document\code\skills-hub\skills\tools\tools-herdr 这个删除。这两个都是创建到同一个change里，先写相关的文档文件

## 安装现场

项目根为 `D:\Document\code`，命令为 `skills-hub`，版本 0.1.62，Node.js v24.21.0。安装器显示旧版本未知。已安装预选数量从 24 变为 22，每次最终选择 28 个。以下命令等价表达所选范围，仅供隔离夹具复现。

```powershell
skills-hub install --skill home-doctor home-history home-integrate home-knowledge home-map home-project-changelog home-route home-setup home-tasks home-website home-workflow ops-deploy ops-diagnose ops-execute ops-history ops-inspect ops-inventory ops-maintain ops-recover ops-runbook ops-workflow system-clash-proxy-config system-cleanup system-inspect tools-doctor tools-herdr-core tools-playbook zh-archify --dry-run
```

计划迁移 `.agents/home`、`.agents/ops`、`temp/home`、`temp/system` 到各自父目录下的 `skills-hub/`，并更新忽略规则。以下是不同现场状态下的四次失败。

1. `旧 system 含 Herdr 记录，请先用 tools-doctor 核对派发和交接：.agents/system`
2. `旧 Herdr 包有定制或来源未知，请用 tools-doctor 核对并保存差异：D:\Document\code\.agents\skills\system-herdr-core`
3. `Herdr 新旧入口存在冲突，请用 tools-doctor 核对：D:\Document\code\.agents\skills\system-herdr-core`
4. `EPERM: operation not permitted, rename 'D:\Document\code\.agents\.skills-hub-stage-jTobHT\ops-history' -> 'D:\Document\code\.agents\skills\ops-history'`

前三次安装器报告未改文件。第三次检查发现本体已不存在，`.claude/skills/system-herdr-core` 仍指向 `..\..\.agents\skills\system-herdr-core`。两个旧主题的 Git 清单标为 done。现场保全了 Git 中的 12 个主题文件、旧领域入口和 5 个包文件，移走失效链接后预览退出 0。Git 副本无法证明已找回未提交定制。第四次安装器报告回滚，复查可见 22 个技能目录，未逐字节验证所有现场文件。

## 后续试验

- 同机用临时副本往返重命名 60 次，累计遇到 14 次 EPERM，等待后均完成。具体占用进程未知，无法由此推断所有 EPERM 都能恢复。
- 临时启动脚本在隔离目录完成 28 项新装和覆盖，两轮实际重试数均为 0。另一次注入两次 EPERM 后成功替换 ops-history。该脚本仅提供可行性证据，未进入产品。
- 隔离测试中新建 Claude 链接也遇到 EPERM，安装器标记 skipped 并返回 0。这与目录替换失败的处理不同。没有用户正式重跑的完整日志。

## 追加报告 · cde-agent

```text
无法直接移动带外部 Git 指针的工作树，请先核对：D:\Document\code\cde-agent\.agents\dev\worktree\cde-branding-upstream
安装失败，未修改项目文件。
```

> 将 worktree 的持久化目录也同步迁移至 temp/skills-hub/worktree/ 下。集中统一管理 .gitignore 忽略的根目录 temp/skills-hub，.agents/{skills,skills-hub} 都可被跟踪。.skills-hub-backups 也请你移动至 temp/ 对应的下面

日志显示旧 dev 目录整体迁移被预检拦截。仅凭外部指针无法断定所属仓库、使用状态或能否移动。本次未改动 cde-agent。
