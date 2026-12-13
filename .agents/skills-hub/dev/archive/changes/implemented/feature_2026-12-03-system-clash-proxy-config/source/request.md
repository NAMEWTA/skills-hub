# 用户请求与已定范围

本次对话中的[完整脚本与原始请求](original-request.txt)及[确认后执行的方案](accepted-plan.md)保存在同一目录。

重构原 system-proxy，合并 system-clash-tun-egress 和 system-config。用户提供 Clash Party 的 JavaScript 入口，要求按指定订阅整理和删除节点，去掉 AI 配置，提供白名单直连、代理 DNS、TUN 异常封堵及按请求修改宿主地区的能力。用户随后要求实施本方案。

约定覆盖 Windows、macOS 和 Linux。默认配置少数国内主站和可核验的订阅 DIRECT；支持手工 IP、CIDR、域名和有限通配。客户端独占 TUN。客户端退出后会话级回环代理为白名单域名继续工作，主路径不可用时只用独立备用节点承载 DNS。宿主地区按用户请求修改一次。本轮交付技能及隔离验证，真实订阅、地区和主机网络在用户日后激活时应用。
