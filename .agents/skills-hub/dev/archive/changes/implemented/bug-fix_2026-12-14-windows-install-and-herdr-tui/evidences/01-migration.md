# 旧入口与派发保护 · V1–V3

在 Windows、Node 24.21.0 上运行 tests/install-moves.test.mjs 和 tests/herdr-upgrade.test.mjs。含 done 的两个主题及定制旧包同时报告冲突，预检前后快照一致。单装 doctor 可用，未选的旧入口保留。目录占位、指向其他目录的联接、注入的读取拒绝和暂存后换目标均停止，未覆盖现场。

用 git show 从 v0.1.60 提取 system-herdr-core 的 5 个原文件，在隔离项目创建实际 Windows junction。模拟新链接 EPERM 后逐项比较快照与联接解析目标，旧包和入口均恢复。断链分支用文件系统适配器提供相对目标，验证 skipped 和备份内 .link.json 的原位置、目标文本。权限不足时真实相对链接测试跳过，不能据此认定 Windows 已成功建立相对链接。
