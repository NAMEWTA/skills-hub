# 集成验收

本仓安装器仅刷新本次调整的六个本仓副本。逐文件比对工具剧本和五个开发技能，与源包一致。未改业务项目。源仓方法与安装副本内均无旧示例。抽查 26 份说明中的 344 个本地链接与锚点，修正旧方法页链接后通过。

- `npm run check` 通过，含 103 个技能及 27 个登记材料单元、2726 份来源文件。
- `npm run check:package` 通过。实际 npm 包 2641 个分发文件。覆盖单装、四份独立剧本预检、重复安装与资源比对。Windows EPERM 跳过 103 个 Claude 目录链接，实际入口只核对到技能本体。
- 两次 `npm run check:full` 各跑 794 项。第一轮 759 通过、6 失败、29 跳过。第二轮单独运行 758 通过、7 失败、29 跳过。失败项涉及 Git 凭据夹具、Home 的 Git 操作与工作树审计，日志有 Git 超时、核查失败和子进程退出状态缺失。两轮的失败集合不完全相同。
- 对每轮失败项使用相同测试文件和用例，按 `node --test --test-concurrency=1 --test-name-pattern=…` 分批复跑，分别 3、3、7 项全部通过。未放宽断言或更改超时。另跑 `node skills/dev/dev-formal-verify/scripts/demo.mjs`，正常、注入故障、恢复三轮符合预期。串行复验不能证明默认并发下稳定。
- 输出保存在本机 `temp/skills-hub/dev/2026-12-26-playbook-cycles/`，包括 check、package、full、full-alone、recheck、recheck2、recheck3 和 demo 日志。未启动调度或真实对外交付。
