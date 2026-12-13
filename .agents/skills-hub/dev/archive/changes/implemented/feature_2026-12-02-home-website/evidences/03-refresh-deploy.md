# 03 刷新、故障恢复和部署制品

2026-12-02 使用 Windows Node 22.14.0 和 VitePress 1.6.4 验证真实 Home 网站与隔离 Home。根路径构建到实际 Home 的 `.agents/home/website/dist/`，隔离站挂载 `/portfolio/`。检查 200、404、静态 CSS、分仓 JSON 和不同项目的深链接。网页能够脱离技能仓、业务仓和 Git 服务提供静态内容。安装完成后构建过程不需要读取 Git 日志或外部服务。

在两个真实仓的四条日志保存完成后调用一次刷新。第二次刷新返回 `unchanged`，对制品的文件内容与修改时间逐一比较。故意制造相关项目 pending、非法 base、VitePress 构建错误以及成功记录对应正文丢失，均保留前一版制品。清理测试输入后可正常重试。两个项目撤下一项时同时发起两次刷新，返回一个 `built`、一个 `unchanged`。撤下项目的页面、JSON 和索引消失，源日志仍在。模拟输出目录移开后，`recover` 可恢复上一版。登记和日志技能的批次收尾引用同一个项目内命令，直接调用底层工具时可自行运行刷新。

日志写入低版本复验重现了统计接口的卷标差异。修正 Windows 在设备编号为 0 时的比较逻辑，继续核对文件身份与类型，Node 22.14.0 的日志测试通过 18 项，覆盖候选应用、并发正文比较、pending 恢复、同节点空跑。过程原件见 `temp/dev/2026-12-02-home-website/integration/implementation/` 的 `fixture-result.json` 及 `fixture.mjs`。

本机预览与静态制品已交付。线上目标、域名和平台尚未指定，实际发布、匿名回读及线上回退留在[部署步骤](../plan.md#部署到哪里)。[刷新与部署票据](../tasks/03-refresh-deploy.md) · [工具操作](../../../../../../../../skills/home/home-website/references/website.md)
