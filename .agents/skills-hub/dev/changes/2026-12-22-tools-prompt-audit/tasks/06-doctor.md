# 06 让 tools-doctor 承接 Home 诊断并移除旧技能

依据[统一诊断入口](../spec.md#统一诊断入口)和[当前实现核查](../research/doctor-and-invocation.md)。无前置票。Home 专项和集成回归已完成，见[验证记录](../evidences/06-doctor.md)。

新装项目只发现一个自编 doctor。用户可以直接检查 Home，保留全部只读诊断能力。原有项目升级仍有明确的运行入口。

## 交付范围

- 将 `skills/home/home-doctor/` 中的入口判断、完整诊断参考、脚本和失败处理移入 `skills/tools/tools-doctor/`，使用 `references/home.md` 和 `scripts/home.mjs`。删除原技能目录，无占位技能。保留 `diagnoseHome` 的数据、预算、退出和部分检查语义。原升级执行器保留在 `scripts/doctor.mjs`。
- 在 `install.mjs` 的 doctor 分流与独立包 `scripts/run.mjs` 中增加 `--home <根>` 和可重复的 `--require-skill`，落到同一个只读实现。若参数错误或混用写入选项则立即失败。Home 请求不得落到完整升级。保留直接运行升级和项目预览。
- 更正 Home 各直接调用者、Home Git 的 `requiredSkills`、Home 导航模板、doctor 导航副本、安装说明、Home 用法与职责、验证指南、工具帮助和受影响测试。普通 Home 安装不附带 tools。旧项目退役由后续升级票处理。

## 验收

- [x] 分别单装 Home、单装 doctor、整域及全量安装。Home Git 和换机恢复不因缺少 doctor 报错。新装不包含旧包、本体链接和默认调用。仅有 tools 也能检查指定 Home，不会初始化空项目。
- [x] 对缺少入口、断链、过期地图、登记冲突、项目日志、贡献和身份表、显式技能需求、目录越界、超预算和无异常样例比对原有结果。检查时文件、修改时间、锁和网络均无变化。有效参数和错误参数均不得启动升级。
- [x] 运行迁移后的 Home 诊断、`tests/home-cli-entry.test.mjs`、`tests/home-contributions.test.mjs`、`tests/home-portability.test.mjs`、`tests/cli.test.mjs`、`tests/tools-doctor.test.mjs` 和 `tests/doctor.test.mjs`。验证真实命令、Claude 链接、既有完整升级和预览。旧版历史夹具保留原名。
