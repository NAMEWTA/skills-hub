# 06 统一 Home 诊断入口

对应[任务 06](../tasks/06-doctor.md)。在 Windows、Node.js 24.21.0、基线 `d3330f7` 上验证。

## 迁移与安装

原诊断迁入 `skills/tools/tools-doctor/scripts/home.mjs`。与基线逐段比对，`diagnoseHome` 及其辅助函数、直接执行判断和原参考正文全部保留。`main(argv)` 更新了命令帮助并接受可选的 `--dry-run`。运行 `node skills/tools/tools-doctor/scripts/home.mjs --help` 退出 0。旧目录已删除，Home Git 必需列表和现行 Home 指针不再要求旧包。检查 Home 文档和 doctor 入口、参考的 50 处本地链接，目标均存在。

分别在空临时项目运行 `node <源码根>/install.mjs install` 加下列选项。逐项对照发现清单，六组技能本体都与选择一致。

| 选项 | 本体数 | 实际结果 |
| --- | ---: | --- |
| `--skill home-route` | 1 | 有 Home 入口，无 doctor |
| `--domain home` | 10 | 仅 Home，Git 初始化与克隆后恢复不缺技能 |
| `--skill tools-doctor` | 1 | 仅 doctor，不创建 Home |
| `--skill tools-prompt-audit` | 1 | 仅审计包，不附带 doctor |
| `--domain tools` | 5 | 包含审计包，唯一 doctor 为 tools-doctor |
| `--all` | 85 | 包含审计包，唯一 doctor 为 tools-doctor |

三组含 doctor 的安装分别运行 `node <已装包>/scripts/run.mjs --home <目标>`，目标取空目录及上述只安装 home-route 的根。六次均返回 `clear-within-scope`，空目录保留为空并报告 `HOME_NOT_INITIALIZED`。

## Home 专项

```sh
node --test --test-concurrency=2 tests/home-diagnostics.test.mjs tests/home-cli-entry.test.mjs tests/home-contributions.test.mjs tests/home-portability.test.mjs
```

34 项中 29 项通过、0 失败、5 项跳过。覆盖缺失或空入口、资料断链、登记 ID 重复、过期地图、项目日志、贡献与身份表、父目录越界、预算不足、Git 换机恢复及导入不启动 CLI。追加缺少 Claude 别名时警告但退出 0 的断言后，复跑前两个文件，14 项通过、5 项跳过。

三条入口分别执行 13 组参数，包括单独脚本、独立启动器及 `install.mjs doctor`。用 Node 权限限制禁止写入与启动子进程，若调用 npm 升级所用的 `fetch` 就强制失败。39 次调用确认正常或警告退出 0，缺少所需技能退出 1，缺参、重复根、非法技能名和混入写入选项退出 2。前后目录、文件字节、mtime 及预置安装锁未变。

当前 Windows 账号创建符号链接返回 `EPERM`，六次安装均只安装本体。上述 5 项跳过与真实目录或文件符号链接有关。已验证缺失别名的报告和普通本体执行，未在此环境验证真实 Claude 链接、宿主发现及模型调用。未执行真实项目升级。

## 集成回归

[旧包迁移](07-retire.md)所列 42 项联合测试全部通过，含现有 doctor、真实 Git 工作树、只读预览与恢复。CLI、Home、升级和全量安装也随 `npm run check:full` 验证。首轮 Home 任务索引恢复用例的历史视图与重建结果有差异，未改动相关实现，`node --test tests/home-tasks.test.mjs` 单独运行 8 项全部通过。第二轮全量回归 746 项通过、29 项跳过、0 失败。未能确定首次差异的原因。
