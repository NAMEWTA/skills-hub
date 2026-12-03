# Clash 订阅与整机出口交付记录

按[已确认方案](source/accepted-plan.md)交付单个中文技能，三个旧安装名退出清单。包括可直接导入的订阅覆写、会话白名单代理生成与启动工具，以及 Windows、macOS、Linux 的整机出口、DNS、宿主地区设置和恢复方法。使用原始脚本和用户请求见[来源](source/request.md)，具体行为见[实施验收](evidences/01-clash-proxy-config.md)。

| 检查 | 结果 |
| --- | --- |
| 实际 JS 入口、Mihomo v1.19.33 与回环集成 | 12 项专项测试通过。原生解析接受 8 份配置。两个域名共享同一回环服务时，仅按名称提交的已授权请求成功。主代理不可达时，测试 DoH 经备用代理返回真实 DNS 报文，白名单业务直接到达回环测试站 |
| Provider 冷启动与刷新 | 临时空文件集合的实际策略为 REJECT。更新后精确删除和地区删除生效；再次把远端等效输入清空时，内核更新返回 503 并保留两枚旧节点。技能写明撤权顺序 |
| 结构、安装与分发 | `npm run check` 和 `npm run check:package` 通过。隔离项目单独安装新技能后，覆写、会话脚本和三平台方法与源码字节一致 |
| 仓库全量 | `npm run check:full` 运行 588 项，通过 543 项，跳过 22 项。23 项安装或回滚测试依赖符号链接；当前 Windows 账户创建链接返回 EPERM。新增专项用例在全量运行中也全部通过 |

本次未修改真实订阅、TUN、防火墙、系统 DNS、地区或开机项。物理网卡抓包、真实出口与上游解析地点、跨网卡和启动时序、关核心与恢复、目标浏览器的地区呈现，均由用户日后激活时在目标机验收。本次没有版本发布。

运行原件位于 `temp/dev/system-clash-proxy-config/` 的 `fixtures.log`、`provider-probe.log`、`structure.log`、`full-final.log` 与 `package-final.log`。
