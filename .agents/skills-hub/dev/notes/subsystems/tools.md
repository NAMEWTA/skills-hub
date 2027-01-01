# 工具、剧本与迁移

## 指令维护与诊断入口

[tools-prompt-audit](../../../../../skills/tools/tools-prompt-audit/SKILL.md) 由用户主动运行，Codex 策略关闭隐式调用。每轮整合静态盘点、维护差异、模型复查与项目防护核对，以[完整报告](../../../../../skills/tools/tools-prompt-audit/references/report.md)作为一次确认的依据，避免直接修改或漏查选项。确认后按原编号实施并追加回执。盘点排除项目记录，旧方案不能当成现行指令。单装、保存、版本复核与排除边界见[隔离测试](../../../../../tests/tools-prompt-audit.test.mjs)。

新宿主先区分目录可见、内容加载和操作生效。带美元符号的技能示例可能已触发宿主加载。另用不点名的等义输入作对照，并核对实际执行效果。[历史实测与原分支设计](../../archive/changes/implemented/feature_2026-12-22-tools-prompt-audit/evidence.md)

自有 doctor 集中在 [tools-doctor](../../../../../skills/tools/tools-doctor/SKILL.md)。[Home 只读入口](../../../../../skills/tools/tools-doctor/references/home.md)在本机分流，连参数错误也不得进入升级，见[命令测试](../../../../../tests/home-cli-entry.test.mjs)。旧诊断命令应转到 `scripts/home.mjs`，同名 `scripts/doctor.mjs` 执行升级。普通安装不会退役其他域的旧包。完整升级先验证替代入口并核实原包，保护定制与用户资料。

## Gitea 仓库与平台

[tools-gitea](../../../../../skills/tools/tools-gitea/SKILL.md) 自带 Node.js 调用入口，旧版服务端可直接使用。`GITEA_HOST` 绑定环境令牌的实例，Git 远端用于推导仓库，SSH 端口不能决定 API 地址。`api describe` 从实例取字段，合并时按实际契约绑定审查头并显式决定是否保留分支。权限、实例功能和操作结果需分别验证。参见[使用入口](../../../../../docs/usage/tools.md#操作-gitea)和[模拟服务测试](../../../../../tests/gitea.test.mjs)。

增减 tools 技能时一并核对交互全选、打包清单和安装器帮助。导航模板受 400 个非空白字符限制，更新后同步 doctor 副本。

## 旧项目装不上或资料仍在旧根

[安装器](../../../../../install.mjs)按所选领域初始化。[持久化模块](../../../../../scripts/init-persistence.mjs)只搬迁已选择且可安全整体移动的旧域，未选旧位置保留忽略保护。别的域新旧并存时可单装 doctor。已安装版本只代表上次成功分发。升级或重装不得重写用户剧本索引、正式记录或由 Home 维护的导航。

主动运行 [doctor](../../../../../skills/tools/tools-doctor/SKILL.md) 使用 npm latest，显式指定源码时按该检出运行。命令入口调用随分发包提供的执行器。只读预览用 `doctor --dry-run`。合并、修链和清理在安装事务外，失败先核实备份及已复制目标。旧包以发布原件摘要判定，v0.1.59 与 v0.1.60 的 Core 字节不同。Windows 的 Git 占位文件按索引原文和目标复核，链接失败时保留占位并按摘要复用备份。见[自动迁移用例](../../../../../tests/doctor.test.mjs)。

模板改动后用 `node scripts/sync-doctor.mjs` 同步 doctor 的独立修复资源。核对 [分批升级](../../../../../tests/project-migration.test.mjs)和[诊断用例](../../../../../tests/tools-doctor.test.mjs)。旧 Herdr 目录非空时先读[交接规则](../../../../../skills/tools/tools-doctor/references/herdr.md)。原回执中的根与终端地址属于派发身份，移动后通过当前交接说明查原件，不能只换字符串。

## Windows 安装与关联检出

先用相同选择预览。目录移动 EPERM、EBUSY 由[移动模块](../../../../../scripts/install-moves.mjs)限次重试。新建链接 EPERM 可标记 skipped，接替可用 Core 链接失败则恢复。诊断旧链接要同时查原始文本与本体，断链不能仅用 existsSync 判断。历史 TUI 只保留交接语义。

工作树登记与目录必须一起迁移。核对主检出、反向指针和外仓授权后用 Git 移动，不能直接重命名父目录。日志清理跳过主检出下的 `temp/skills-hub/worktree/` 和 `temp/skills-hub/backups/`。复验见[故障与真实检出测试](../../../../../tests/install-moves.test.mjs)。打包验证会比对当前源码字节，运行中修改源码需要重新打包。

## 剧本等在哪一步

按[工具指南](../../../../../docs/usage/tools.md)从统一索引或明确路径找到定义。文件名确定 ID，标题确定名称。技能在步骤点名，共用规则从 `playbooks/common/AGENTS.md` 找到后就地链接。接续时看原句上下文，核对正文和实际使用的规则版本。一次执行以原任务进展、真实产物及确认版本为准，首次等待可能尚无计划。无可取回提交时需保留实际正文。修订或停用前保全在途依据。外部结果不确定时先核实远端身份，不能据状态文字重发。

规则和未登记说明文件不能被当作剧本自动执行。[阶段预检](../../../../../skills/tools/tools-playbook/references/authoring.md#只读检查)按明确声明核对技能，`--section` 带上全局约束，规则链接可限定片段。`--compare` 只读指定的同范围结果。跨检出须事先核实仓库身份，原文和外部回执仍由[原任务核对](../../../../../skills/tools/tools-playbook/references/execution.md#对照两次检查)。

[四种循环](../../../../../docs/usage/tools.md#四种循环)可单独按路径检查。项目索引只登记用户的定义，四份示例在用户选定的步骤点名可选开发技能。单装仅返回能力缺口，装入后解析名称。两种情况下均不读写外域目录，预检也不代替用户授权。开发负责已选任务，经验负责提炼防护，维护复核现行知识，自动化只推进一次。恢复旧执行用当时绑定的原文。预检不提供调度、并发控制或写入授权。

[开发循环的规划节](../../../../../docs/usage/tools.md#只把需求整理到能开工)可以单独选择。预检只查引用。规划与实施均按风险核对可选的计划复核能力，选中规划不会执行后续步骤。实际讨论或只读规划时由开发方把成果写回同一 Change。若预检混入实施或交付，检查选节标题、全局约束和同级标题层次。恢复旧任务先查原文，旧版“规划与实施”包含两个阶段。

[剧本测试](../../../../../tests/playbook.test.mjs)检查结构和读取范围。实际方法、等待、授权和接续另用真实任务走查。周期报告区分统计时区与[日志采集范围](home-website.md)，开发结束按[收尾契约](change-closure.md)处理。
