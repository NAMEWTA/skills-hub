# 发布与跨平台路径复验

0.1.92 的[标签运行](https://github.com/NAMEWTA/skills-hub/actions/runs/52217441339)在 macOS 上把临时项目内草稿拒为外部路径，发布步骤跳过。保留 v0.1.92 标签和历史。使用目录联接模拟上层目录别名，原实现重现“草稿或记录路径必须位于当前项目内”。修复后本机 `node --test tests/learning-tutor.test.mjs` 通过 20 项，项目内部的链接、项目外草稿仍被拒绝。

Windows Node.js 24.21.0 执行 `npm ci --ignore-scripts --no-audit --no-fund`、`npm run check`、`npm run check:full`、`npm run check:statechart`、`npm run check:upstream` 通过。完整回归共 805 项，776 通过、29 跳过、0 失败。未将跳过的符号链接和外部程序用例计为成功。

本机用修正后的 0.1.93 包在空项目单装动效库，检索和提取通过，未附带学习资料目录。再明确组合安装学习包，原项目笔记保留，修改过的示例已备份。通过项目别名传入学习草稿能落盘，复装后记录仍在。

`npm run check:package` 复验通过，包内 96 个技能、2685 个分发文件。Windows 因 EPERM 跳过 96 个目录符号链接，未用目录联接代替安装器链接。其余平台以发布提交的 Actions 结果为准。
