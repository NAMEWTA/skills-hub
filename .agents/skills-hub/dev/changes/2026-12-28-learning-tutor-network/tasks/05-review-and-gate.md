# Task 05：独立顾问对抗审查、全量质量门禁与回收清理

- 依赖：`04-tests-and-dogfood`
- 规格依据：[spec.md](../spec.md) 第 6 节

## 执行项
1. 通过 `tools-herdr-core` 将本次完整改动清单与测试情况提交给 Codex (`gpt-6.3-astra`, max) 顾问（终端 `t1j5`），执行只读对抗审查（查逻辑漏洞、边界漏洞、安全路径、文档与实现一致性、测试盲区）。
2. 逐条处理顾问发现的真实缺陷并补测验证。
3. 在仓库根运行全套门禁：
   - `node scripts/check-skill-quality.mjs --report`
   - `npm run check`
   - `npm run check:full`
   - `npm run check:package`
4. 完成各票据 `evidences/<task>.md` 与 Change 根 `evidence.md`（不留空占位，如实记录命令、环境、结果与边界）。
5. 按 `tools-herdr-core` 规程回收临时顾问终端 `t1j5`（`hc kill` + `hc rm` + `hc get` 核实已移除）。
