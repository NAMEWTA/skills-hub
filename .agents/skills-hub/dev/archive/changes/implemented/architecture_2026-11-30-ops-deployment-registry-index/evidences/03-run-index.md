# 实现运维记录索引

- `ops-record index` 显式生成索引，`--mode check` 检查缺失、过期或记录异常。隔离测试通过排序、结果转义、无摘要、重复生成、损坏记录、目录链接和 CRLF 兼容检查。 [记录工具测试](../../../../../../../../tests/ops-execute.test.mjs)
- 在 `D:/Document/code` 已补齐 6 份汇总的索引字段，其中 2 份补齐旧记录头。6 份原始 `run.md` 和 11 份步骤文件逐字节核对一致。
- 安装后的 CLI 重建并检查 `.agents/ops/runs/INDEX.md`，退出码为 0，识别 6 个 run，无异常记录。国资云-35 的汇总链接到原 CentOS 实例停止部署的项目 Change。
