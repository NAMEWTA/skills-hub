# 门户滚动加载球收录验收

2026-12-25 已将[门户滚动加载球](../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/rolling-logo-loader/guide.md)加入加载与进度分类，更新画廊、检索表和本仓安装副本。[参考版本及取舍](source/portal.md)记录图标和波纹差异。按文件名排序后连续读取组件的四个文件，SHA-256 为 `629d43cb765a34b1fe61cd0621f073485f7c8b88dd1ec9b9412678e8596ef79c`。尚未收到用户对这一版的视觉确认。

## 画面与交互

本机以项目原图标分别渲染原组件的加载样式和新组件。在 1512×764、390×844、320×640 下各取 12 帧。轨道宽度、球径、相对中心的水平位移、标志和外圈的旋转矩阵全部一致。320px 宽下轨道已校准为 272px。比对范围不含整页、字体和背景像素。

重播测试覆盖跨过一轮后回到零点。浏览器在倒回时也派发循环事件，现已区分首轮仍在播放的情况。切速测试等待 CSS 暂停生效后比对进度。首屏含导航与截图的轨迹有 6 个掉帧事件。页面就绪后单独采集 4.8 秒，得到 289 个绘制帧，未记录掉帧、重新布局或重绘。触摸由浏览器模拟，未测实体设备或读屏软件。

## 验证结果

在 `skills-hub` 根目录使用 Windows、Node.js 24.21.0、Playwright 1.57.0 和 Chrome 159。下列最终检查退出码均为 0。运行原件在本机 `temp/skills-hub/dev/2026-12-25-rolling-logo-loader/`。

| 命令 | 结果 |
| --- | --- |
| `node .agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs` 和 `node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs` | 39 个组件。搜索“正在加载门户”命中整件，“滚动加载球”命中纯 CSS 片段，“滚动加载球 上传速度”无匹配。 |
| `node --test tests/ui-motion.test.mjs` | 4 项通过，覆盖隔离安装、检索和提取。 |
| `node tests/browser/ui-motion.mjs` | 最终独立运行 39 项通过。三个片段可独立提取。覆盖双实例、重挂、暂停、重播、切速和减少动效。无外部请求、加载失败、控制台或页面错误。 |
| `npm run check` 和 `npm run check:full` | 完整运行 747 项通过、29 项跳过、0 项失败。跳过项包括平台、符号链接和可选运行环境用例。 |
| `npm run check:package` | 使用本机 npm 缓存离线重打包，85 个技能、2349 个文件，完整资源与重复安装通过。 |
| `node install.mjs install --skill dev-ui-motion --dry-run` 和去掉 `--dry-run` 实装 | 源包和安装本体 183 个文件逐字节相同。Windows 因 EPERM 跳过 Claude 兼容链接。 |

最初打包期间调整了窄屏样式，旧包比对失败后已按最终源码重打包。并行检查曾遇到临时文件重命名失败、天气卡等待超时和日常微交互脚本请求中断。临时目录移到另一 Git 工作树又影响了 Home 测试。恢复系统临时目录，限定全量检查进程使用 6 个逻辑处理器，并单独运行浏览器专项后通过。未修改其他组件或放宽断言。
