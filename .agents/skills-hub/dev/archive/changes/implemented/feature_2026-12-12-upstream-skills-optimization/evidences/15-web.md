# 15 Web 指南、检索与安装验证

[任务](../tasks/15-web.md) · [规格 R4](../spec.md) · [来源清单](../../../../../../../../materials/modern-web-guidance/manifest.tsv) · [Web 入口](../../../../../../../../upstream-skills/zh-modern-web-guidance/SKILL.md) · [扩展入口](../../../../../../../../upstream-skills/zh-chrome-extensions/SKILL.md)

2026-12-12，采用 `583b65a` 的 20 份修改和新增的 [skeleton.md](../../../../../../../../upstream-skills/zh-modern-web-guidance/guides/ui-components/skeleton.md)。[tooltip.md](../../../../../../../../upstream-skills/zh-modern-web-guidance/guides/ui-components/tooltip.md) 的来源对象仍为 `75772e615`，只迁移路径和 ID。`single-line-overflow`、`hovercard`、`natural-interactions` 已同步。共更新 22 行映射，Chrome Extensions 的 24 份文件和对应清单行未改。

## 实际安装与升级

在 Windows、Node.js 24.21.0、npm 12.0.2 下，从隔离项目运行 `node <仓库>/install.mjs install --skill <安装名>`。分别单装两个包，再在另一项目混装 `zh-modern-web-guidance zh-chrome-extensions zh-dashboard-design`。每种操作重复两次。Web 216 份、扩展 24 份、仪表盘 15 份均与仓库运行文件逐字节一致，复装均为 `unchanged`。

另从 `0a62643` 读取这三个旧包的 253 份文件，在隔离目录升级。安装器替换 Web 和仪表盘，保留扩展。旧 `ui-behaviors/interest-triggered-tooltips.md` 留在备份，活动目录只有新路径。旧 ID 在运行包中出现 0 次。Windows 返回 `EPERM`，安装器跳过 `.claude/skills` 目录链接。本次验证了 `.agents/skills` 本体，不包括 Claude 自动发现。

[专项测试](../../../../../../../../tests/web-upstream.test.mjs)及安装副本复核确认 215 个静态指南 ID 各自唯一，221 处具体检索引用和 41 处扩展参考都能解析。扩展入口及 [Prompt API](../../../../../../../../upstream-skills/zh-chrome-extensions/references/extensions/prompt-api.md) 均指向 `zh-modern-web-guidance`。单装扩展时没有自动安装同伴包，扩展专用文档可读。未安装真实浏览器扩展。

## 真实 CLI

在混装的 Web 目录使用 npm 自带的 `npx-cli.js`，等价命令为 `npx -y modern-web-guidance@latest search "<query>" --skill-version 2026_12_03-43a3eefc`。独立缓存实际取得 `1.0.4`。下列 `list` 和 `retrieve` 沿用同一包，未运行 `legacy-scan`。

| 输入 | 实际结果与处理 |
| --- | --- |
| `show tooltip` | 第一项为 `tooltip`。直接取回该项，CLI 将 20.7 KB 的 318 行结果写入临时文件。 |
| 希望加载时减少跳动，搜索 `avoid content jumps` | 前 10 项无骨架屏。改写一次为 `show skeleton loading`，首项为 `skeleton`。 |
| `fold origami crane`，改写一次为 `origami paper crane` | 两次都有返回，但描述均不匹配折纸任务。没有按无关 ID 取回指南。这是语义不匹配，未观察到字面空数组。 |
| `list --categories`、`list -c ui-components` | 分别返回 17 类和 25 条组件指南。组件列表包含 `tooltip` 与 `skeleton`。 |
| `retrieve skeleton,tooltip` | CLI 返回 40.2 KB、645 行的文件路径。完整读取并按指南分段，去掉 CLI 标记和首尾空白后，两段英文正文分别与固定原件相同。按 ID 可读随包中文稿。 |
| `npx --offline -y modern-web-guidance@latest search "show tooltip" --skill-version 2026_12_03-43a3eefc` | 已有缓存时与在线搜索结果一致。空缓存时退出 1，报 `ENOTCACHED`。仅验证 npm 离线模式。 |

完整 `list` 仅有 214 项。与静态 215 项逐个比对，唯一差异为 [内置 AI 的 Prompt API](../../../../../../../../upstream-skills/zh-modern-web-guidance/guides/built-in-ai/prompt-api.md)。`retrieve prompt-api` 返回 `No guide found`，应读取随包文档。此差异限本次实际取得的外部 CLI。使用边界见[独立包说明](../../../../../../../../docs/usage/upstream-skills.md)，归属见[第三方声明](../../../../../../../../THIRD_PARTY_NOTICES.md)。

## 浏览器行为

使用 Playwright 1.62.1 驱动 Chrome 158.0.8127.108。测试页面断网，从安装副本提取 HTML、CSS、JS 片段并补齐示例需要的事件和数据。

- Tooltip 悬停与 Tab 均打开，移出和 Escape 均关闭。菜单 Enter 打开后聚焦首项，方向键跳过分隔线，Space 切换复选项后菜单仍打开，Escape 或激活普通命令后焦点回到触发器。浏览器原生支持 focusgroup。另模拟缺失 focusGroup 与 ToggleEvent.source，验证回退角色、上下键中的 ArrowDown、Home 和两个定位方向。
- Shadow DOM 对比确认开启委托时内部按钮聚焦，自身带角色与状态的宿主关闭委托后保留焦点。模拟 PWA 安装成功后，隐藏按钮时焦点位于状态消息，未安装真实 PWA。卡号上限属性为 50，9、10、30、31 位输入分别无效、有效、有效、无效。自定义选择器的勾选标记下边距为 1.344 px，右边距为 0。
- `Document.parseHTML` 允许列表只有 `p` 时 `body` 为空，加入 `html`、`body` 后保留正文。相对颜色回退在白底和黑底分别得到黑字和白字。模拟不支持颜色函数时描边为 4 px，强制颜色模式下指示器与 CanvasText 同色，高 4.5 px。
- 无障碍树显示骨架屏状态区域为 `polite`，重复文本添加不换行空格。占位按钮在加载时不可见，完成后恢复。减少动态效果时流光停止，强制颜色模式下仅占位元素退出颜色调整。未实测 VoiceOver 语音，也未运行其他浏览器的兼容矩阵。

`node --test tests/web-upstream.test.mjs tests/dashboard-upstream.test.mjs` 在核对依据更新前按预期有两个旧映射失败，更新后 6 项通过。过程原件在 `temp/dev/opt-web/`，包括 `upgrade.log`、`audit.log`、`direct.log`、`indirect.log`、`refined.log`、`large.log`、`tmp/`、`prompt-summary.log`、`offline-*.log`、`web.log`、`extra.log`、`after-map.log`。未执行材料树内的程序。
