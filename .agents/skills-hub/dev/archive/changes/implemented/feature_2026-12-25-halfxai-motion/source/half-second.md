# 半秒动效的来源与对照

2026-12-25 核对 [half（@halfxai）的帖子](https://x.com/halfxai/status/2136105369546207293)。发布于 2026-12-24 14:23:01 UTC。公开嵌入数据返回完整长帖、10 个 GitHub 链接和[一段视频](https://x.com/halfxai/status/2136105369546207293/video/1)。作者建议把整组交给 Muse，用来处理操作后的短反馈、数字、加载、图标和边框。原片页脚注明为重绘。没有证据表明画面直接使用其中任一仓库源码。帖子是设计参考，未执行帖中安装建议。公开回复列表未取得。

## 研究范围与取舍

以当天 GitHub 默认分支的提交定位文件。逐项核对提交号和引用文件的 Git blob。下表链接固定到该提交。十份 README、十份许可及所选实现共 69 份文件，下载到本机后仅作对照。十个仓库的许可文件均标注 MIT。各仓库说明与示例的限制另行核对。没有运行来源脚本或把第三方实现带入组件。对应[逐项接法](../../refactor_2026-12-25-motion-review/components.md#半秒动效)和[集成指南](../../../../../../../../skills/dev/dev-ui-motion/references/integration.md#按反馈时机选组件)。

| 固定来源 | 核对内容 | 采用与调整 |
| --- | --- | --- |
| [ddoemonn/interior](https://github.com/ddoemonn/interior/blob/a353ed1cf512c928e5c6fa724b3a0d42e5c332b0/components/interior/reorder-list.tsx) | interior 把行为和示例外观分开，提出点击后要预留空间，允许中断。另查 loading-button、otp-input、skeleton-swap、tooltip-group 和 README 的 MCP 用法。 | 把行为放入可销毁实例，动作层与热区分离。07 放下才提交，12 采用单框输入。沿用本地查找与提取，不增加远程服务。 |
| [barvian/number-flow](https://github.com/barvian/number-flow/blob/c5906cf35c86583e756a6b91e043291c10b416e0/packages/number-flow/src/formatter.ts) | NumberFlow 把数值按格式拆开，整数由右向左标位，小数由左向右标位。正文列出 React、Vue、Svelte。 | 02、17 共用 half-digits。按值决定方向，保留分组与币种。用拉丁数字，按位重定向，框架由宿主挂载。 |
| [thedevelobear/react-rewards](https://github.com/thedevelobear/react-rewards/blob/94708703d165dacae519f3cfa418e6367006b09c/src/effects/confetti/effect.ts) | react-rewards 从触发元素发射纸片或表情。纸屑默认 100 个，角度 90°，扩散角 60°，速度 1500，阻力 3，重力 900，寿命 3000ms。另查 emoji 与 fire。 | 01 在约 202px 宽的格内取 28 片或 10 个表情，700–900ms。按时间采样抛物线和横向减速，不随帧率累计。减少动效时保留结果。 |
| [tobiasahlin/SpinKit](https://github.com/tobiasahlin/SpinKit/blob/742a71277c49b69053b5beb9fad80d720840a2ab/spinkit.css) | SpinKit 把形状、周期和相位分开。wave 的五条负延迟从 −1.2s 到 −0.8s，间隔 0.1s。 | 09 改为四个原片色点，共用 CSS 周期、错相起跳。未知进度只表示等待。 |
| [pqoqubbw/icons](https://github.com/pqoqubbw/icons/blob/c7324af9a2c391b3f9e99694ba6e2b9650603e44/icons/bell.tsx) | lucide-animated 以移入、离开和显式控制驱动图标。铃铛在 0.5s 内左右摆回原位。README 单列教程及演示的使用限制。 | 11 眼睛和 14 纸片独立画线，用悬停、焦点、操作结果驱动。没有复制图标路径、教程或示例。 |
| [basmilius/meteocons](https://github.com/basmilius/meteocons/blob/70dfb1d6e30dc9e791cfb0e4c5b5e5e60e972aa0/animations/partials/sun.json) | Meteocons 分层控制天气。sun 的光线 6s 旋转一圈，clouds 在 3s 内纵移 0、−3、0，rain 周期 1s，三组延迟 0、0.4、0.8s。 | 10 重画太阳、云和雨。保留分层、周期及错峰，按原片换成横移云层，静止时暂停循环。 |
| [webkul/micron](https://github.com/webkul/micron/blob/c46d1bd8f0cadddc635692bd61a1a0b2effaf987/dist/css/micron.css) | Micron 用属性选择抖动、弹跳或果冻，脚本支持改时长、曲线和指定目标。 | half-impulse 只驱动指定子节点。04 校验失败抖动，01 领取果冻，24 标签弹跳。重入取消旧动画。 |
| [magicuidesign/magicui](https://github.com/magicuidesign/magicui/blob/278d890b2f76defd6a3313b5c24e82c307f802e5/apps/www/registry/magicui/shimmer-button.tsx) | Magic UI 以锥形渐变、裁切和按钮内层分离亮边。另查 border-beam 的偏移路径、反向和起始位置。 | 24 旋转渐变，焦点时加外晕，文字与点击区不转。单束描边沿用 border-trail，多色光晕沿用 glow-effect。 |
| [educlopez/smoothui](https://github.com/educlopez/smoothui/blob/dae24ee330d27f40a10ab0be364de278bba5eed1/packages/smoothui/components/expandable-cards/index.tsx) | SmoothUI 用选中标识、回调和减少动效组织卡片。另查 rich-popover、button-copy 与 dot-morph-button。 | 16 用外部 set 与用户 onChange 区分状态来源。按钮反馈、卡片详情及弹窗沿用库内已有的 copy-roll、disclosure 与 morphing-dialog，接法写入集成指南。 |
| [romboHQ/tailwindcss-motion](https://github.com/romboHQ/tailwindcss-motion/blob/da5ffc26d3243ddc20ed6792ec7e0c3e7ecc7d3a/src/baseAnimations.ts) | tailwindcss-motion 用各通道的变量组合平移、缩放、旋转、滤镜、透明度和颜色。预设和时长修饰符另行组织。 | half-enter 为 08 和 15 提供可组合的位移、缩放、淡入、延迟和缓动。不引入 Tailwind 或构建步骤。 |

## 视频观察与实现

视频 ID `2136105331377987585`，1600 × 1200，30 fps，361 帧，视频轨约 12.03 秒。原件 SHA-256 为 `f9d8b788f1eacca5ad415a2476be56d4ef431c7341141eb16f9365564d39a736`。先用本机 Chrome 解码，每秒对照三轮，首轮每 0.25 秒逐格核对，另看 0.28、1.15、3.65 秒全幅。视频工具重试成功后复核时长、画幅与全片音轨。听到配乐，没有补充口述。原件、帧、外部源码对照与性能轨迹保留在本机 `temp/skills-hub/dev/2026-12-25-halfxai-motion/`。

再对每帧的 24 个演示区计算相邻帧差及相隔 120 帧的差异。按原画左上角 (64, 214) 起裁，缩至一半，每格比较中间的 100 × 76 像素。相隔一轮的红通道平均绝对差在 0.09 到 0.31 之间，支持约 4 秒的重复周期。结合绿像素出现时间定位确认态。首轮上传绿勾约在 0.97–2.47 秒，面容识别约在 1.27 秒退出笑脸、3.33 秒回到笑脸。压缩、边缘裁切和取样误差会影响测量，表中时间为近似值。

参考画面横向约 64px 留白，格宽约 230px，格高约 212px，间距约 18px。保留浅米色画布、四行六列、左上编号和底部双语标题。用试玩工具替换作者标志，用本地提示替换页脚。回放对齐各动作的顺序和停顿，约 4.1 秒后交还原状态。触发时间、缓动和粒子轨迹按交互需要调整。下面按首轮秒数描述。键盘、真实输入、取消、回退和减少动效均为本仓补足。

| 编号 | 片段 | 画面与适配 |
| --- | --- | --- |
| 01 撒花 | `claim-burst` | 约 0.75 秒纸屑从领取按钮向外上抛，1.25 秒分散，2 秒消失。补表情和确认后触发。 |
| 02 数字滚动 | `flow-counter` | 0.5 秒 1,289 进位至 1,290。2 秒升到 1,312 附近，3.25 秒回落。保留逐位滚动，去掉金额超调。 |
| 03 提交变形 | `submit-morph` | 起点胶囊收圆，0.25–1.25 秒转圈，1.75 秒橙底白勾，3 秒回到提交。另加失败重试。 |
| 04 输错抖动 | `error-shake` | 起点有错态位移，提示保留至约 2.25 秒，2.5 秒清除。改为输入后清除。 |
| 05 点击水波 | `tap-ripple` | 约 1 秒右下角、3.5 秒左上角出现紫色水波。由实际触点决定半径。 |
| 06 上传进度 | `upload-circle` | 起点 99%，0.25 秒 100%，1 秒绿勾，2.5 秒归零再涨。回放保留报满和完成之间的等待，手动从零开始。 |
| 07 拖拽排序 | `drag-reorder` | 0.5 秒橙行抬起，0.75 秒经过紫行，1.5 秒落下。约 3 秒换回。补键盘、失焦和取消。 |
| 08 骨架屏 | `skeleton-swap` | 0 秒占位，0.25 秒显色，1.75 秒回占位并扫光。宿主按真实数据替换。 |
| 09 弹跳加载 | `bounce-loader` | 四色点按橙、紫、黄、黑依次跳起，约 1 秒一轮。点按可暂停。 |
| 10 天气切换 | `weather-icon` | 太阳雨转晴，约 0.5 秒云左退，2.25 秒云回，约 3 秒开始下雨。补点击切换。 |
| 11 显示密码 | `reveal-password` | 约 0.25 秒遮住，2–2.5 秒恢复可见。真实输入整串切换并保留选区，避免额外复制密码。 |
| 12 验证码 | `otp-entry` | 0.5 秒清空，1.25–2.5 秒逐格填入 2046，约 3 秒描边转绿。演示填满即变色，未调用校验服务。 |
| 13 步骤条 | `step-track` | 初段重置，1 秒第二步已勾，约 2 秒第三步已勾。补回退。 |
| 14 归档 | `archive-drop` | 0.25 秒纸片斜悬，0.75 秒下落，1.25 秒归入盒中。成功才落箱。 |
| 15 气泡提示 | `hint-bubble` | 0.75 秒气泡从问号上方显现，约 3 秒收起。补触摸、焦点和 Esc。 |
| 16 头像展开 | `avatar-fan` | 0.25 秒头像散开并出现 +3，约 2.75 秒收叠。改用中性首字母。 |
| 17 价格切换 | `price-switch` | 0.25 秒切到年付 290 并显示节省 17%，约 2.25 秒回月付 29。按实际单价算折扣。 |
| 18 选日期 | `date-range` | 9 至 13 日先高亮，2.5 秒清空，3 秒重选 9 日，随后延伸。补反选与跨行。 |
| 19 倒计时 | `deadline-ring` | 约 2 秒归零，2.75 秒重置后紫环缩短，3 秒以下变橙。原片压缩计时，实际操作按截止时间。 |
| 20 折线绘制 | `spark-draw` | 折线完成后显示填充及端点，约 2 秒清空，2.75 秒重新绘制。支持等值序列。 |
| 21 柱状生长 | `bar-growth` | 约 1.75 秒收为基线，2.5 秒由左向右长高。按实际最大值强调。 |
| 22 面容识别 | `face-scan` | 初段绿笑脸，1.5 秒回扫描框，2–3 秒橙线纵向扫过，3.5 秒回笑脸。只提供反馈视图。 |
| 23 打字机 | `typewriter` | 0.25–0.5 秒删除，停留光标，1.75–2.25 秒逐字写回。文案替换，按字素切分。 |
| 24 流光边框 | `shine-upgrade` | 橙、金、紫沿圆角边缘轮换，标签及徽章固定。回放连续转动，手动只转一轮。 |
