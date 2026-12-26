# 复验与同步

按[本仓收录验收](../../../../../../../skills/skills-hub-ui-motion/references/quality-review.md)执行。以下命令均从仓库根运行，属于实施后的检查。

## 更新用例

- [结构测试](../../../../../../../../tests/ui-motion.test.mjs)当前固定检查 119 件、80 个原例及改编清单。[原例顺序](../../../../../../../../tests/ui-motion-ids.mjs)继续保留来源对应关系，区分现役、已并入、已移出。检查 15 个旧标识去处与新标识，按实际采纳数调整，禁止仅放宽条数断言。
- [改编用例](../../../../../../../../tests/browser/motion-primitives.mjs)当前固定检查 28 件。重新核对实际携带许可的条目。[半秒动效](../../../../../../../../tests/browser/half-second-actions.mjs)和[仪表盘](../../../../../../../../tests/browser/dashboard-motion.mjs)随对应功能调整。把仍有用的断言迁入融合主体。
- 对每个采纳的主体执行检索、整件提取和双实例重挂。检查无依赖的单片段、11 个联动组件的依赖关系、旧标识提取失败与新增路径提取成功。用[十二组反例](../decisions.md#十二组值得并存的近似项)检查两边都还可以单独使用。

## 验证与交付

浏览器用例使用 `UI_BROWSER_PREFIX` 指向已装 Playwright 的目录，`CHROME_PATH` 指向 Chrome 可执行文件。将 `UI_MOTION_OUTPUT` 指向本 Change 在 `temp/skills-hub/dev/` 下的独立输出目录。运行过程中不覆盖上一轮的样本。

```sh
node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs
node --test tests/ui-motion.test.mjs
node tests/browser/ui-motion.mjs
npm run check
npm run check:full
npm run check:package
```

按 590 × 393、430 × 287 卡片和 320 像素宽手机视口检查独立页与画廊，覆盖正常速度、慢速、快速反向、键盘、触摸、减少动效和强制颜色。回放不代替真实操作。无法验证的设备或浏览器列出边界。

通过隔离安装后，按仓库既有方式用 `node install.mjs install --skill dev-ui-motion` 刷新本仓副本。比对源包、安装副本、兼容链接与分发内容，单独记录符号链接权限问题。确认评审页和过程材料没有进入运行包。只在任务实际执行后按票据记结果。
