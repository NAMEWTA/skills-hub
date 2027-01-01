# 04 泛化 agent-progress-pill 可提取组件参数

规格：承接 [spec.md](../spec.md) 的 R4。
共享上下文：[plan.md](../plan.md) 的动效提取洁净度与浏览器真实验证要求。
影响关系：修改 `dev-ui-motion` 内 `agent-progress-pill` 的核心组件代码、说明文档及配套测试。直接消费者为 `scripts/motion.mjs extract agent-progress-pill`、画廊试玩页、`tests/ui-motion.test.mjs` 和 `tests/browser/agent-progress-pill.mjs`。不改动 3 路子任务视觉几何、窄屏尺寸、暗色/强制颜色/减动效及离线画廊体验。
交付：提取到宿主项目的 `agent-progress-pill` 核心片段支持自定义每路步数并动态计算总分母，缺省发起人不再写死特定厂商名；不传配置时保持原有默认回放行为完全兼容。
直接依赖：无（与票据 01~03 独立，可并行实施）。
边界：仅修改 `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/` 与相关动效测试（`tests/ui-motion.test.mjs`、`tests/browser/agent-progress-pill.mjs`）；不修改 `.agents/skills/`（归票 05），不改动其他组件。
可选导航（观察于 `78e771dc`，实施前复核）：
- `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/index.html`（`.ap-count` 中的分母）
- `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/script.js`（`@part agent-progress-pill` 区域内的 `bits` 生成、`lead` 缺省值与 `aria-label` 总数拼接）
- `skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/guide.md`
- `tests/ui-motion.test.mjs`、`tests/browser/agent-progress-pill.mjs`

## 实施要点

1. **动态步数与总分母**：
   - 在 `mountAgentProgressPill(node, options)` 核心实现中，每路进度格数支持从 `options.steps` 或快照内 `agents[i].steps` 获取正整数（缺省回退 `[4, 3, 4]`）；当格数变化时按实际数量渲染 `.ap-bits i`，单路进度上限按各自步数截断。
   - 胶囊头部 `.ap-count` 的总分母文本（原写死 `/11`）和按钮 `aria-label` 中的 `已完成 done/total` 全部由各路步数之和动态计算并更新。
2. **清除可提取片段中的厂商硬编码**：
   - `@part agent-progress-pill` 核心逻辑中，`lead` 缺省值改为通用中性称呼（如 `'主任务'`），避免提取到宿主项目后在未传 `lead` 时意外露出 `'Claude'`。
   - 演示页的回放脚本（`@part` 之外）仍可传入自己的演示角色快照，确保画廊试玩与现有回放测试完全兼容。
3. **文档与测试同步**：
   - 更新 `guide.md`，简明说明 `steps` 与 `lead` 参数及动态分母行为，清理不必要的多余业务叙事。
   - 在 `tests/ui-motion.test.mjs` 补充提取片段断言：验证 `extract agent-progress-pill` 输出中不含写死的 `'/11'` 或 `'Claude'`。
   - 在 `tests/browser/agent-progress-pill.mjs` 的独立宿主挂载场景中，补充自定义步数（如 `[2, 5, 3]` 总计 `10`）与自定义/缺省 `lead` 的实测断言：确认渲染格数为 `2+5+3=10`、分母显示 `/10`、超上限输入按各自步数截断、`aria-label` 准确同步且默认无厂商硬编码。

## 验收

- [x] 运行 `node scripts/motion.mjs extract agent-progress-pill`：提取输出中不再出现写死的 `'/11'` 或 `'Claude'`，且 `mountAgentProgressPill` 正常导出。
- [x] 宿主挂载时传入自定义步数 `[2, 5, 3]` 与溢出进度（如 `9, 2.5, 4`）：页面渲染恰为 `2+5+3=10` 格、总分母显示 `/10`、合计整数进度按各路上限截断为 `7/10`、`aria-label` 同步反映 `7/10` 与实际 `lead`。
- [x] 宿主不传 `steps` 时默认退回 `4/3/4` 共 `11`，画廊离线演示、窄屏 `320/430/590`、暗色、强制对比度、减动效、键盘 `Escape` 焦点归还、XSS 纯文本与销毁重挂全部通过。
- [x] 运行 `node --test tests/ui-motion.test.mjs` 与 `node tests/browser/ui-motion.mjs`，全部通过且零外部请求、零控制台错误。

## 验证入口

在仓库根执行：
- `node --test tests/ui-motion.test.mjs`
- `node tests/browser/ui-motion.mjs`（或在开发期单独定向验证后再于票 05 做完整复跑）
- `npm run check`
