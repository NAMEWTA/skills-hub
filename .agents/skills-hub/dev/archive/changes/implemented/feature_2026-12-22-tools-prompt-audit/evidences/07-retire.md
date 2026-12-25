# 旧版 Home 诊断包退役验收

[任务 07](../tasks/07-retire.md) 依据[旧版处理契约](../spec.md#已安装旧版的处理)执行。

## 发布原件

2026-12-22 在本仓用 `git tag --sort=version:refname -l 'v*'` 找到 85 个版本。逐个用 `git ls-tree -r -z` 列出 `skills/home/home-doctor/`，再用 `git cat-file blob` 读取 Git 原始字节。v0.1.30 到 v0.1.83 共 54 个版本包含此包，均有 `SKILL.md`、`references/diagnosis.md` 和 `scripts/doctor.mjs`。按升级执行器使用的相对路径顺序，将路径、NUL、十进制长度、NUL 和内容依次计入 SHA-256，共 10 种内容。每种以最后一次发布的标签登记。另核对同批发布的 tools、Home 和统一导航模板。

## 已验证的处理

[执行器](../../../../../../../../skills/tools/tools-doctor/scripts/doctor.mjs)在安装前核对[发布摘要](../../../../../../../../skills/tools/tools-doctor/scripts/history.mjs)和旧别名，记录替代包的入口、只读脚本及说明摘要。安装后与退役前分别回读。若旧本体移动失败，恢复刚才暂存的别名，前提是原位置仍空闲。成功后整包位于当次备份的原相对路径。Git 占位保留原文件，符号链接保存目标。

[调用迁移](../../../../../../../../skills/tools/tools-doctor/scripts/paths.mjs)分别处理确切的本体、别名、脚本、技能入口和诊断说明。只读命令执行新包的 `scripts/home.mjs`。裸技能名可能触发升级，明确的调用补上「只检查 Home」。自定 Home 正文及含义不清的调用保留，报告路径供授权内复核。见[升级说明](../../../../../../../../skills/tools/tools-doctor/references/upgrade.md)。

Windows、Node.js 24.21.0 上的[隔离测试](../../../../../../../../tests/doctor-home-upgrade.test.mjs)12 项通过。逐包核验 10 种真实发布内容，并以 v0.1.83 原件和当时的 Home 导航升级。其余用例在测试进程内临时认可一组夹具摘要，快照缺少 Git 标签时仍覆盖预览零写入、混装、占位、定制、错误链接、孤立别名、丢失新脚本、并发修改、备份错误、中断恢复和再次执行。实跑已迁命令返回 `HOME_NOT_INITIALIZED`，没有创建 Home 或写入其他内容。检查安装名单仅含 `tools-doctor`。

只在临时项目写入。Windows 普通权限无法新建原生目录符号链接，此处以目录联接和真实 Git 120000 占位检验别名，不验证提权过程或实际宿主发现。

## 联合回归

运行 `node --test --test-concurrency=2 --test-reporter=spec tests/doctor.test.mjs tests/tools-doctor.test.mjs tests/project-migration.test.mjs tests/doctor-home-upgrade.test.mjs`。首轮 41 项通过，Git 工作树测试报告安装复验仍有差异。当时分发导航文件也有同步变更，未能确定具体原因。单独复跑该项通过，完成退役恢复调整后再执行整组，42 项全通过，无跳过。
