# 遥测的依据与未验证边界（首版存档）

## H001

> 2027-01-01。仅保留首版语境，相关任务不再执行。范围变更见[原决定和后继](../spec_history.md#h001)。

2027-01-01 核对当前 [package.json](../../../../../../../../../package.json)、[显式安装](../../../../../../../../../install.mjs)、[交互入口](../../../../../../../../../cli.mjs)、[选择界面](../../../../../../../../../tree-select.mjs)、[npm 入口](../../../../../../../../../scripts/npm-cli.mjs)及[更新入口](../../../../../../../../../scripts/update-cli.mjs)。在 `2e9ec9fd` 搜索 `telemetry|analytics|sentry|posthog|opentelemetry|遥测` 未命中这些文件。这个范围不能证明依赖、所有技能、网络请求或代理日志里没有相关数据。没有取得生产样本。规划不引入安装追踪。

## 现成能力与待补信息

[错误观测](../../../../../../../../../skills/ops/ops-inspect/references/error-observability.md)按已有环境、时间、版本和权限做只读调查。[发布模板](../../../../../../../../../skills/ops/ops-deploy/assets/release.md)分开证明制品、健康和业务读写。[调查方法](../../../../../../../../../skills/ops/ops-diagnose/references/investigation-method.md)考虑采样空档。它们适合接收观测结果。前面还缺从需求决定何时记录、何时丢弃、谁消费、如何验算的一步。[技术专项](../../../../../../../../../skills/tech/tech-react/references/streaming-virtualization-and-scroll.md)还有采集引发重排的反例，故需对开关两侧的真实开销做比较。

## 一手资料如何影响取舍

| 核对的问题 | 依据 | 在本方案中的应用 |
| --- | --- | --- |
| 无用户名就匿名吗 | [OpenTelemetry 敏感数据处理](https://opentelemetry.io/docs/security/handling-sensitive-data/)指出采集方负责辨识敏感内容，散列低熵标识也可能还原。[OWASP 日志建议](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)列出不应直接记录的会话、令牌和输入信息 | 源端按枚举构造，核实网关、日志与导出端。保留「匿名性未证实」的结论，不追踪稳定身份 |
| 必须装整套 SDK 吗 | [OpenTelemetry JS 支持范围](https://opentelemetry.io/docs/languages/js/)把浏览器客户端插桩列为实验性。[网关模式](https://opentelemetry.io/docs/collector/deploy/gateway/)支持集中处理来自应用或其他采集器的信号 | 先复用已有服务端汇总。浏览器只在收益明确时加少量显式测量，已有 OTLP 链路才评估复用 |
| 为什么慢页面和慢切换分开计 | [Web Vitals](https://web.dev/articles/vitals)区分加载、响应和视觉稳定性。[MDN User Timing](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/User_timing)支持标记应用自定义区间 | 首次加载与路由操作分别定义起止，URL 改变不能代表用户已经能操作 |
| 如何控制成本和分位误差 | [Prometheus 标签建议](https://prometheus.io/docs/practices/naming/)解释标签组合如何生成时序。[直方图与摘要](https://prometheus.io/docs/practices/histograms/)说明桶宽和分位估算、跨实例聚合的限制 | 固定枚举，限制维度组合，先合并兼容的桶，再估计分位值。原始百分位数不取平均 |
| 零错误意味着什么 | [Google SRE 监控方法](https://sre.google/sre-book/monitoring-distributed-systems/)并看时延、流量、错误和饱和度。[Collector 可靠性说明](https://opentelemetry.io/docs/collector/resiliency/)指出队列饱和等丢数来源 | 先核实流量、接收和覆盖，再判断业务。没有事件、没有操作、没有采集分开报告 |

这些网页是本次取舍的核对材料，未同步为上游包。建议的字段、保留窗口、采样、成本及告警数值均为[方案示例](../telemetry_history.md)，没有实测为生产默认值。实际产品面向的地区、适用要求、授权、存储地点与供应商仍未知。
