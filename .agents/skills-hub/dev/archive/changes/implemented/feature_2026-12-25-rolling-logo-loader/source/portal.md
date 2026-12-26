# 门户加载动效来源

用户于 2026-12-25 指定本机项目中的“正在加载门户”截图。图中可见红蓝标志、浅色球壳、渐隐轨道、状态文字和底部蓝色波纹。截图只用于核对构图，周期和运动方向来自同日查阅的项目源码。

参考版本为 `cde-token` 提交 `366a06d6f0fa64fa276c759b9b0ffc508f9b1982`。以下路径相对于该版本的 `frontend/`。

| 依据 | 用于核对 |
| --- | --- |
| `apps/home-web/src/components/PortalAvailability.vue` 的 `portal-travel`、`portal-roll` | 等待时球心在 0、1.2、2.4、3.6、4.8 秒分别到达中心、右端、中心、左端、中心。每段用 ease-in-out。外圈和标志在两端分别转到正负一圈，高光不转。 |
| `apps/home-web/src/layout/HomeShell.vue` 的 `loadingCanton`、`apps/home-web/src/App.vue` 和 `apps/home-web/src/assets/portal/loading-waves.svg` | 主门户提供标志、轨道色和静态背景。示例用两组贝塞尔曲线插值重画波纹，中间线条和透明度近似。 |
| `e2e/home-portal/portal-presentation.spec.ts` 的加载球用例 | 逐帧核对球心、旋转同步、标志对角线、减少动效与窄屏。 |

[独立示例](../../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/rolling-logo-loader/index.html)以原生 HTML、CSS 和 JavaScript 实现。公开分发包使用可替换的红蓝几何标志。原图标 `apps/home-web/public/apple-touch-icon.png` 只在本机对照，截图、原图标、门户页头和业务请求均不进入组件。暂停、重播和 7.2 秒慢速用于演示。
