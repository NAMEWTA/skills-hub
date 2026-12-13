# 15 同步迁移 Web 指南和检索版本

用户可按新版本检索正确指南，旧 Tooltip 路径不再造成查找失败。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/15-web.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

将 20 改、1 新增、1 迁移作为一个交付。安装名保留 `zh-`，真实工具名保留 `modern-web-guidance`。搜索参数改为 `--skill-version 2026_12_03-43a3eefc`。弱匹配只改写一次，再按分类检索。移走 `ui-behaviors/interest-triggered-tooltips.md`，使用 `ui-components/tooltip.md`，同步 single-line-overflow、hovercard、natural-interactions 的 ID。增加 skeleton 的占位、减少动效与播报。

其余 16 篇分成两组。表单、Shadow DOM、PWA、净化器、锚点、菜单、颜色核对示例和回退。流式 HTML、组件主题、二维平移、设备形态、深色模式、等宽行和易读性核对兼容条件。Chrome Extensions 24 份保持原内容。

## 验收

- 核实 Web 216 份和扩展 24 份。新 ID 唯一，旧 ID 与断链为零。按名安装、混装、复装，各自可读。Chrome 指向中文同伴包。
- 在受控安装环境验证直接命中、弱命中、无匹配、超长返回和离线。保留真实 CLI 响应与静态译文差别。用浏览器检查键盘菜单、焦点、颜色回退与占位播报，注明浏览器版本。
- 更新使用说明及声明。迁移旧路径、登记新增和 20 行改动，核实所有引用后再前移依据。

## 核对入口

[materials/modern-web-guidance/zh/modern-web-guidance/SKILL.md](../../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/SKILL.md) · [materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-components/skeleton.md](../../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-components/skeleton.md) · [materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-components/tooltip.md](../../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-components/tooltip.md) · [upstream-skills/zh-modern-web-guidance/SKILL.md](../../../../../../../../upstream-skills/zh-modern-web-guidance/SKILL.md) · [upstream-skills/zh-chrome-extensions/SKILL.md](../../../../../../../../upstream-skills/zh-chrome-extensions/SKILL.md) · [docs/usage/upstream-skills.md](../../../../../../../../docs/usage/upstream-skills.md)
