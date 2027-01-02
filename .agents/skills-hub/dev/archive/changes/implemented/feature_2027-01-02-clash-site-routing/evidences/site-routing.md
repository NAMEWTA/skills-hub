# 单站排障验收

用临时项目单装技能，再在另一个项目安装 system 领域。两个项目中该技能的 44 个文件均与源码逐字节一致。Windows 创建 Claude 兼容软链接返回 EPERM，安装器跳过该链接，保留了完整的 `.agents/skills/` 本体。

## 出站对照

用单装包的 `build-verge.mjs` 生成四组规则。将规则交给隔离的 Mihomo v1.19.35，关闭 TUN 和 DNS，以回环 HTTP 服务模拟直连站点与代理组。各主机共用同一个回环地址，按实际收到的响应区分出口。首次模拟代理未处理 CONNECT，返回 EOF。补齐本地模拟服务后重跑全部组合。

| 在 `*.shop.*` 直连基础上加的例外 | www.shop.test | static.shop.test | api.shop.test | pay.shop.test | static.shop.other |
| --- | --- | --- | --- | --- | --- |
| 无 | DIRECT | DIRECT | DIRECT | DIRECT | DIRECT |
| 仅 www.shop.test 后缀 | main | DIRECT | DIRECT | DIRECT | DIRECT |
| 前三台主机分别精确指定 | main | main | main | DIRECT | DIRECT |
| shop.test 后缀 | main | main | main | main | DIRECT |

当支付必须直连时，第三组符合约束，第四组误伤支付。模拟测试验证了首命中效果，未模拟公网 TLS 或真实商品渲染。

## 指引与检查

独立只读试答从单装包读到单站分支，识别了两个入站实际都走直连、同级静态资源遗漏和标题不足以证明恢复。试答建议重复添加支付直连，已在最终指引中明确复用原策略。未测宿主自动发现率。

设置 `CLASH_TEST_MIHOMO` 和 `CLASH_TEST_OPENSSL` 后，运行 `node --test tests/clash-verge-routing.test.mjs tests/clash-proxy-config.test.mjs tests/clash-session-dns.test.mjs`，19 项通过，无跳过。`quick_validate.py`、`npm run check` 与技能目录的 `git diff --check` 通过。
