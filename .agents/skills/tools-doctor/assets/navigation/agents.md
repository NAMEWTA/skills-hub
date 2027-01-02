# 团队配置与派遣

- `agents-team-setup` 按需维护 `./team/<team_name>.md`（极简 YAML 与四列角色隔离表，含上限、熔断阈值、派遣工具与交流拓扑）。仅咨询不建文件。
- `agents-dispatch` 读取选定团队或临时要求，核对委派成本、通道能力与交流方式。未选队不扫描目录，不自动启动。
- 正式派遣按批次在 `./dispatch/<日期-主题>/` 维护 YAML 版 `topic.md`、`taskNN.md`、`reportNN.md` 与 7 列 6 态 `manifest.tsv`。同批返工复用原 `active` 目录，收口置 `closed`；用 `dispatch.mjs status/check` 只读查占用、阻断与熔断。问答与预览不建档。
- 跨项目只交接输入、授权、结果与回执，各层共用总预算。主机采样与运行原件放 `temp/skills-hub/agents/`，不存凭据。
