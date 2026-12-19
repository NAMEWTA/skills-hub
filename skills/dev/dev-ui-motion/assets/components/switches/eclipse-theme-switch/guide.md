# 日食玻璃主题开关

分类｜开关与切换
用途｜月牙在轨道中央闭合为日食，光环长出日芒，玻璃滑块与环境亮度同步切换。
检索｜开关 主题切换 日夜 深浅色 暗黑模式 玻璃拟态 液态玻璃 月亮 太阳 渐变 高光 点击 丝滑 反转 toggle switch glass dark mode eclipse
画幅｜1168/604
适配｜保留图标、滑块、光晕的共用进度。业务主题读开关状态，缎面背景可以整个移除。

[直接试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| glass-track | 毛玻璃轨道 液态边框 | glass-thumb | 保留 button.em-track 的两个图标与滑块。只要玻璃外壳可替换其内容。 |
| glass-thumb | 透明滑块 反光 内阴影 | eclipse-morph | 放入具有定位和容器宽度的轨道，用 --em-shift 控制横移，0% 在左，100% 在右。 |
| eclipse-morph | 日月变形 月牙 日食光环 太阳 | rim-highlight | 放入有尺寸的定位容器，按 theme-transition 内 paint 的变量驱动，图标直径取父宽 25.5%。 |
| rim-highlight | 环形高光 辉光 闪烁 | - | 在定位圆形 .em-orbit 中使用，给 --em-totality 设 1，将 --em-angle 从 -130deg 转到 140deg。 |
| theme-transition | 主题切换 双向反转 联动 | glass-track | 调用 mountEclipse(button, onLight)，按 change 事件读取 aria-checked。销毁时调用返回对象的 destroy()。 |

## 迁移和交互

复制 `.em-track`、标记范围内的样式和 `mountEclipse`。变量 `--em-width` 默认 12rem，`--em-blur` 9px，`--em-shine` 控制光色，`--em-duration` 为毫秒数值。按项目配置以上变量，轨道后面需要有可见层次。预览使用的 `canvas`、`satin`、舞台和控制栏可独立删除。全局主题由宿主写入，`onLight(light, dim)` 的两个 0–1 参数仅用于视觉反馈。

深色对应开关打开。点击或键盘激活时立即改变语义状态，再从当前进度接续。实用时长默认 320ms，`data-tempo="show"` 为 4450ms。`replay()` 复位后延迟 650ms，按演示时间轴运行。约 2.5 秒闭合，3.6 秒出现日芒，5.1 秒到达左侧。反向沿用相同路径。减少动效直接显示目标。复验连续点击、键盘焦点、明暗终态及多个实例。
