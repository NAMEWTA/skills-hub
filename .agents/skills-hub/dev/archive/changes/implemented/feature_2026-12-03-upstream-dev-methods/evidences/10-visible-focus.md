# 10 非模态浮层和复合控件的可见焦点

[原票](../tasks/10-visible-focus.md) · [交互审查方法](../../../../../../../../skills/dev/dev-ui-design/references/interaction-review.md#非模态浮层和可滚动控件的键盘焦点)

## 环境与操作

Windows 上 Chrome 158.0.0.0，CSS 视口 800 × 850，设备像素比 1。以真实浏览器 CDP 发送按键，读取同一页面的活动元素、位置与中心命中，并检查 Chromium 实际渲染的截图。测试了浏览器原生分支和在同一浏览器中显式禁用原生机制后触发的回退分支。Chrome 的无障碍树也用于验证置顶标题获得焦点。

| 验收项 | 键序与观察 | 本机原件 |
| --- | --- | --- |
| 遮挡复现 | 从加载后的页面按 Tab、Tab、Enter、Shift+Tab。焦点在 `behind`，其矩形为 `(81, 218, 88, 36)`，完全落入浮层矩形 `(73, 208, 204, 56)`。中心命中 `close`，截图没有后台按钮及焦点环。Tab 返回 `close`，Shift+Tab 返回 `behind`，Escape 关闭面板并把焦点还给 `open`。 | `before-background.png`，`observations.json` |
| 修复复验 | 相同键序下，后台按钮仍在同一位置，面板移到右侧 `x=521`，中心命中 `behind`，截图能看到焦点环。再检查键盘触发“移动”后面板仍不覆盖后台按钮，Esc 与“关闭”按钮最终均把焦点还给 `open`。 | `after-background.png`、`after-closed.png`、`panel-after-move.png`、`after-close-button.png` |
| 日期条 | 加载后已滚到“今天”，原生活动元素仍是 BODY。首次 Tab 到页眉导航。面板关闭后，继续 Tab 经过后台按钮，进入日期条时直接落到“今天”。右箭头到 12/04，左箭头回“今天”。 | `after-initial.png`、`dates-today.png`、`dates-next.png` |
| 普通消息流 | 日期条后 Tab 到跳转链接，再 Tab 到较早消息的“查看会话”。普通消息正文没有分组焦点或 Tab 停靠。Shift+Tab 回跳转链接，Enter 后置顶标题可见，DOM 与无障碍树均记录其获焦。下一次 Tab 到“查看置顶详情”。 | `message-normal-tab.png`、`message-jumped.png`、`message-jumped-ax.json` |

## 复跑与限制

原件在 `temp/dev/upstream-dev-implementation/interaction/`。第一终端执行 `node temp/dev/upstream-dev-implementation/interaction/server.mjs`，第二终端用实际输出端口设置 PowerShell 的 `$env:FOCUS_PORT`，再执行：

```powershell
node temp/dev/upstream-dev-implementation/interaction/check-focus-chrome.mjs
node temp/dev/upstream-dev-implementation/interaction/check-focus-chrome.mjs --fallback
```

两分支各 26 个观测点，回退产物文件名带 `-fallback`。Ego 浏览器完成了初次遮挡的 DOM 观察，截图接口超时，最终照片与完整操作序列来自隔离的本机 Chrome。显式回退验证覆盖了该夹具的自定义回退逻辑。Safari、Firefox、其他视口及读屏器实际语音未运行。原桌面菜单键盘与触摸走查分支仍保留，未对产品菜单或触摸设备另做端到端验证。

Modern Web Guidance 的 `dialog` 指南用于核对非模态面板完全遮挡的失败条件。`scroll-target-on-load` 指南用于分开初始滚动位置、复合控件键盘入口和普通内容流的显式跳转。`accessibility` 指南用于检查键盘顺序与可见焦点。
