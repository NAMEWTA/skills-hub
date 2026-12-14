# 集成升级与分发

Windows，Node 24.21.0，基线 06f1d40。按 [原始选择](../source/report.md) 创建隔离样本，以本次源码预置前 22 个技能，给 ops-history 添加自定义文件，并在 .agents/home、.agents/ops、temp/home、temp/system 各放一份自定义内容。此样本复现选择和目录状态，无法代表原机未提交的定制。

预览、安装、再次预览均退出 0。首次预览报告四项移动且快照不变。实装 28 个本体，四个目录的自定义文件原样可读，备份包含 ops-history 原文件，版本为 0.1.63。忽略项为运行根、Home local.json 与 ops env.md。28 个 Claude 新链接均因 EPERM 标记 skipped。再次预览无移动或替换，快照不变。过程原件在项目根 temp/skills-hub/dev/2026-12-14-windows-install-and-herdr-tui/。

## 最终复验

npm run check、npm run check:full、npm run check:package 退出 0。658 项中 631 通过，27 跳过，无失败。实际 tarball 安装和重装通过，74 个技能、1727 个文件，Windows EPERM 跳过全部 74 个 Claude 相对链接。跳过项含平台、链接权限和外部工具条件。未验证本机 Claude 实际发现。

首次回归暴露导航预算、Herdr 历史协议、Home 旧工作树保护和独立上游替换时新建忽略文件的预期差异，修正后全量复跑。首次打包期间修改了初始化模块，包与源码比对失败，固定源码后重打通过。

## 修复后的发布候选

[6ce9160 三平台验证](https://github.com/NAMEWTA/skills-hub/actions/runs/49208427138)全部通过。Windows 复验同仓、外仓、孤立链接恢复与真实 tarball 的 74 个相对链接。保留[未发布的 0.1.63 标签](../../../../../deploy/npm/releases/0.1.63.md)，修复后使用 0.1.64。新版本本机复跑 22 → 28 升级、旧 Core 联接回滚及三项门禁，631 通过、27 跳过、0 失败，包内 74 个技能、1727 个文件。
