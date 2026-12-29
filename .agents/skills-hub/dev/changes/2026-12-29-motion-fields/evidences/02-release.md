# 0.1.97 候选包检查

发布前核对 main、标签、GitHub Release 和 npm，基线为 0.1.96。使用 `npm version patch --no-git-tag-version --ignore-scripts` 同步版本和锁文件，`npm ci --ignore-scripts --no-audit --no-fund` 成功。

`npm run check`、`npm run check:statechart`、`npm run check:upstream` 和 `npm run check:package` 通过。实际 tarball 安装与重装覆盖 95 个技能、2708 个文件。Windows 因 `EPERM` 跳过 95 个 Claude 兼容链接。

Windows Node.js 24.21.0 执行 `npm run check:full`，815 项中 787 项通过、28 项跳过、0 项失败。有限状态示例和故障注入通过。单独的[画廊与组件复验](01-components.md)完成。候选包通过隔离单装、检索与提取，运行包文件与源目录比对一致。

另用公开的 0.1.96 安装原有微动效库并写入一份模拟项目笔记。切换到 0.1.97 候选包，选装 `dev-ui-motion` 和 `dev-ui-design`。原入口的备份与旧文件字节一致，笔记保留，两个新条目均可从安装目录查找和提取。
