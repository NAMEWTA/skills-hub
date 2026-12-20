# 光感场景调灯面板验收

[收录任务](../tasks/lighting-panel.md)按[取帧记录](../source/lighting-panel.md)核对。2026-12-19 使用 Windows 10.0.26300、Node.js 24.21.0、Chrome 159.0.8154.108 和 Playwright 1.57.0。现场日志及对照帧在本机 `temp/skills-hub/dev/2026-12-19-ui-motion/guanmo-2134235291330200001/`，浏览器专项输出在 `temp/skills-hub/dev/ui-motion/browser/`。

## 画面与交互

- 在 1800×1200 下对照初态、Read 光锥、关灯、Loft 保存和回到 Dawn。五路轨道上沿约为 294，下沿约为 886。收窄白色光斑，色温光谱先按容器宽度绘制并缓存，修正初版弧线分层。位置、读数和变化次序按样本核对，玻璃反射、光锥强度、波纹与缓动保留近似。
- 首次触摸用例取消后得到 12%，预期 0%。事件记录显示原生 range 又按整条轨道重算。现在触摸开始时阻止重复默认行为，保留指针投影和键盘输入。复测底端 0%，取消后重新触摸顶端 100%。
- Chrome 首轮 12 秒回放产生 10597 个 Paint、183 个 DroppedFrame。绘制轨迹显示每个按钮都在重画。用同一 3.5 秒片段分别试验边缘换色、只变透明度和停用边缘动画，DroppedFrame 依次为 122、1、0。改用透明度后，完整回放为 721 个 DrawFrame、5 个 DroppedFrame、3710 个 Paint 和 520 个 Layout。两轮都录制轨迹并截图，数字仅适用于本次环境。
- `node tests/browser/ui-motion.mjs` 的 16 组检查通过。覆盖只复制画廊、禁止子页面、无可见性通知、预览入口损坏、独立页、放大与关闭、窄屏、鼠标、模拟触摸、键盘、回放接管、快速重开、按房间保存及重置、减少动效、重复实例及销毁重挂。未记录外部请求、资源失败、控制台或脚本错误。

## 复用与安装

- `node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs` 与 `node --test tests/ui-motion.test.mjs` 通过。用“灯光面板 场景”定位整件，“液面”和“color temperature”定位局部，无匹配时返回检索建议。单装后在空页分别挂载 `light-fader` 和 `kelvin-arc`，另在同页挂载两份 `scene-switch`。未在独立模型会话验证宿主自动选择。
- `node install.mjs install --skill dev-ui-motion` 刷新本仓副本。28 份文件与源包一致。安装器受 Windows EPERM 限制，跳过 `.claude/skills/dev-ui-motion` 符号链接。
- `npm run check` 和入口预算检查通过。`npm run check:package` 核对了 83 个技能、2036 个分发文件和全量安装及复装。隔离项目同样跳过 Windows 无权创建的相对目录链接。未提交、推送或发布。
- 首次 `npm run check:full` 有 1 项失败。Home 的临时 topic.md 在替换时遇到 EPERM。单跑 `node --test tests/home-tasks.test.mjs` 时，该项通过，另一项读到只有表头的 status.tsv。以项目临时目录运行该文件 8 项通过。保持 Home 代码不变，在默认环境复跑 `npm run check:full`，714 项中 685 通过、29 跳过、0 失败，有限状态示例通过。未确定临时文件异常的根因。
