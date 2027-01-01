# 04 agent-progress-pill 参数化与去硬编码验收

2027-01-01，完成 `agent-progress-pill` 可提取核心组件的参数泛化与真实验证。

## 实际变更

- `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/index.html`：将写死分母 `<span>/11</span>` 改为动态占位 `<span class="ap-total"></span>`。
- `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/script.js`：在 `@part agent-progress-pill` 中支持通过 `options.steps` 或快照 `agents[i].steps` 配置每路步数（默认 `[4, 3, 4]`），动态渲染 `.ap-bits i` 并求和更新 `.ap-total` 与 `aria-label` 总数；缺省 `lead` 改为通用 `'主任务'`，`'Claude'` 仅保留在 `@part` 之外的演示回放 `snapshot(t)` 中。
- `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/guide.md`：更新快照参数说明并精简多余业务示例。
- `tests/ui-motion.test.mjs` 与 `tests/browser/agent-progress-pill.mjs`：补充提取片段不含 `/11` 与 `'Claude'` 的断言，以及宿主传入自定义 `steps: [2, 5, 3]`、超上限进度截断与默认/自定义 `lead` 的浏览器端到端断言。

## 验证结果

- `node skills/dev/dev-ui-motion/scripts/motion.mjs extract agent-progress-pill`：输出不含 `/11` 与 `'Claude'`，且正常导出 `mountAgentProgressPill`。
- `node --test tests/ui-motion.test.mjs`：**4/4 通过**。
- `UI_BROWSER_PREFIX="$TEMP/skills-hub-ui-browser" CHROME_PATH="$LOCALAPPDATA/Google/Chrome/Application/chrome.exe" node tests/browser/ui-motion.mjs`：**57 组全量浏览器测试全部通过**（含 `progress pill paired excerpts, dynamic steps, safe text, callbacks, destroy and remount` 及零外部请求/脚本错误）。
- `npm run check`：**通过**。
