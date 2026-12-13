# 23 地区操作与客户端分层

[原票](../tasks/23-locale.md) · 以 main 的 `0a62643` 为起点，在当前工作树核对。Windows、Node.js v24.21.0。运行原件位于本机 `temp/dev/opt-domain/`。

[地区流程](../../../../../../../../skills/system/system-clash-proxy-config/references/locale-workflow.md)与三个平台参考统一为先查询、仅在获准且存在差异时保存要改字段。Verge 与 FlClash 沿用各自实际写入层，保留诊断、性能与 DNS 误判对照。Speculo 七条客户端和四条地区映射逐条核对，来源台账、Python 生成器和加密启动例外未作为运行功能引入。

## 场景结果

| 初始事实 | 按方法做出的操作 |
| --- | --- |
| 查询语言或当前值已相同 | 不建快照，不改字段。权限拒绝也不改底层存储。 |
| 只有时区获准，未要求修改其他设置 | 仅保存时区原值。账号、语言、NTP、定位保持原值。 |
| 语言包缺失，或修改后需重新登录 | 分别标为缺少安装条件、已写入待登录，均不自动下载或注销。 |
| 本轮将语言改成 en、zh，之后用户重排为 zh、fr、en | 与本轮写入值冲突，保留新顺序，记录待核，不整组覆盖。 |
| GUI 导入成功但有效配置仍含旧策略，或运行内核仍选旧节点 | 回读当前订阅、DNS map、最终配置和实际连接链。未证实目标行为时不能报成功。 |

`node temp/dev/opt-domain/cases.mjs 23` 用内存对象核对仅改时区及用户重排两例，调用隔离运行包的 runSession 传入缺失内核，返回 ENOENT，临时文件集合未变。见 `23.log`。表内其余场景为人工演练。

设置 `CLASH_TEST_MIHOMO` 指向本机 Verge 的 Mihomo v1.19.33，`CLASH_TEST_OPENSSL` 指向 Git 自带 OpenSSL，运行 `node --test --test-concurrency=1 tests/clash-proxy-config.test.mjs tests/clash-session-dns.test.mjs`，12 项通过，无跳过。覆盖实际覆写清除旧 policy、会话文件与当前订阅绑定、原生解析、回环域名隔离和主代理离线后的备用解析。见 `clash.log`。[前次验收](../../feature_2026-12-03-system-clash-proxy-config/evidence.md)另有 provider 空刷新保留旧节点的证据，本次未重做该探针。

未修改真实订阅、浏览器或操作系统，未验证实际 TUN、上游解析出口、登录后地区显示或跨机迁移。
