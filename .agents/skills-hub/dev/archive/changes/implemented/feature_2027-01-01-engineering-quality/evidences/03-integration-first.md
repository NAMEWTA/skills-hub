# 03 集成与关键旅程能发现什么

在 Windows 的独立临时目录执行以下定向检查，53 项通过，无失败或跳过。

```sh
node --test tests/install-progress.test.mjs tests/interactive-progress.test.mjs tests/persistence-roots.test.mjs tests/playbook.test.mjs tests/project-migration.test.mjs
```

[真实安装回归](../../../../../../../../tests/install-progress.test.mjs)在即将获取锁时写入本地内容，验证安装拒绝过期计划且原字节保留。另有取消后还原原文件和释放两把锁、[迁移期间保留并发写入](../../../../../../../../tests/project-migration.test.mjs)的回归。这里通过进度回调控制交错，实际读写文件并走安装锁。并未由此证明所有跨进程调度都安全。

[订单场景](../example.md#一次能否决错误方案的走查)是测试设计走查。真实服务与隔离库验证鉴权、写后读取和回退。页面先显示 A，拦住真实刷新，接受切换即清空，等待期间持续观察，B 到达后操作，再放行旧成功或错误并复查。故意插入一帧旧行可推翻只看末帧的方案，始终空白可推翻只查无 A 的方案。

[行为检查](../../../../../../../../skills/dev/dev-guardrails/references/behavior-tests.md)保留已有独有覆盖。过期临界点上层难以稳定复现才补窄单测。支付沙箱不可用时，替身记录的请求次数不能证明实际交易数，恢复后须读回原订单交易记录。未创建订单应用，也没有发出支付请求。
