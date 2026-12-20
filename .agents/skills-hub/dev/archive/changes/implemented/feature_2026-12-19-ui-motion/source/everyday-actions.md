# 36 个日常微交互的观察依据

用户指定 [Max 的帖子](https://x.com/maxinspo/status/2133856551832093171/video/1)。公开元数据（FxTwitter，2026-12-19 读取）标明 @maxinspo 于 2026-12-18 09:27 UTC 发布。正文推荐下表 14 个仓库供智能体做动画。视频的页脚为 UI Moments、Everyday micro-interactions · Episode 11 和 [guanmo-ai/ui-moments](https://github.com/guanmo-ai/ui-moments/blob/a82d4693aa965034e676f0abf3bd4fcbdac8243c/README.md)，该项目列观默为维护者。署名与转发分开记录。未确认原片的实现、配乐来源或是否用了表中某个库。未取得评论正文。

## 视频版本与观察

[原视频](https://video.twimg.com/amplify_video/2133856506265153536/vid/avc1/1080x1350/MiF7a0KPjtpHxpHr.mp4?tag=29) 的媒体 ID 为 `2133856506265153536`。1080×1350，60 fps，视频约 12.067 秒，SHA-256 为 `242320e9122702ef6e535d30cda6f042713c0398f547548693d0760ef651190c`。全程每秒取帧并听过音轨。音乐有短促节拍，未听到口述说明，无法把每个音符归因于一次操作。前 4 秒每 10 帧比较六行，再看第 2 行 4.07 至 6.42 秒的过渡与 12.03 秒末帧。时间取样有误差，表中时点不代表实际输入时刻。

黑背景的 6×6 等距网格。左上角从约 (30,116) 开始，每格约 160×186，间隔约 12。编号和底部名称不动，交互图形在中心上方约 11 像素处变化。开场就见到完成态，12 秒附近回到近似构图。各格节奏不同，画面中未见操作指针。

| 编号 | 可读变化和代表时点（秒） |
| --- | --- |
| 01–06 | 01 轨道两点相对转动。02 在 0.33 白色滑块居中拉长，0.67 左端变灰。03 实心 129，0.33 缩小下滚，0.50 空心 128，1.00 外散点，1.17 数字上滚，1.33 实心 129。04 双竖线经楔形变三角，外环消退。05 方框轻斜，勾和填充先后变化，文字位置固定。06 实线弧长变化，暗虚线圈保留。 |
| 07–12 | 07 箭头上扬离开，1.50 标签上滚，1.67 Sent。08 分段外框跨越两项后收短。09 书签上下移并从顶部填满。10 搜索框收为镜片，4.33 出现插入点，4.67 到 5.25 逐字显示 Search。11 在 0.33 显示 Continue，0.83 开始收缩和旋转，1.50 圆内见勾，1.83 Done 展开。4.07 再见勾，4.15 挤出文字，4.33 恢复全宽。12 三线转叉，中线淡出。 |
| 13–18 | 13 两纸片先错开，1.17 到 1.50 文案上滚换勾。14 把手在途中变大，0.83 左端，1.67 右端。15 月牙负形缩小，太阳光芒展开。16 线框立方体旋转，0.33 接近正面。17 小块落入袋，0.67 附近穿过袋口，约 1.00 角标 1 恢复。18 加号与关注文字一起切到带勾状态。 |
| 19–24 | 19 支点固定，摆锤两端减速。20 约 1.00 从顶部绕箭头描边，1.67 接近满环，1.83 内部换勾。21 细线向交点收束再展开。22 星形转动，1.00 外射短线，1.33 填满。23 环形点阵循序增亮。24 声波由小到大显露，与叉号互换。 |
| 25–30 | 25 在 0、0.50、1.00、1.50、2.00 读到 3、4、5、4、3，增减方向和按键亮边对应。26 四个点中的亮条从第三项到第四项再移至第一项，途中拉长。27 星形轮廓局部亮线随旋转推进。28 铃身摆动，铃舌与角标错时。29 刷新箭头转一圈时先缩后放。30 锁梁绕一侧闭合，锁身位置略动。 |
| 31–36 | 31 九点沿对角线逐批点亮。32 加号的两笔旋转折入对勾，伴随扩散环。33 节点改变位置，连线跟随。34 图钉拔起倾斜，底线缩短，再下落。35 约 0.83 拇指倾斜，+1 上浮，1.17 实心。36 一段亮边沿圆角方框移动。 |

## 采用边界

既有开关以日食为主，数字滚动按整列数字执行。此次按「提示与反馈」收录一组可独立提取的小控件，保留对比关系。实用模式按真实输入和请求结果推进。原片演示按测得的阶段和周期近似，不逐帧还原曲线。补入窄屏重排、键盘、异步失败、取消、减少动效和中途接管。示例不修改剪贴板、发消息、下载文件或控制真实设备。设计审计沿用同一组观察，单独识别控件、业务结果与纯图形。原片、元数据、取帧和试验保留在本机 `temp/skills-hub/dev/2026-12-19-ui-motion/maxinspo-2133856551832093171/`。

## 原帖完整顺序与选型依据

下表分别核对默认分支提交和该提交的 README。只核对用途和交付边界，没有安装、执行或引入第三方实现。原帖的推荐不能证明提效幅度。

| 顺序 | 固定说明 | 对本任务的意义 |
| --- | --- | --- |
| 1 | [affectUI](https://github.com/flohoeller/affectui/blob/1fef27176b74ae2e7791e5a1a4db83c777201dff/README.md) | 单文件 React 组件及内含样式。先核对组件边界和所需状态，公开示例与 Pro 分开。 |
| 2 | [Remotion Skills](https://github.com/remotion-dev/skills/blob/5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a/README.md) | 供 Remotion 项目选用的技能。视频合成和预览归视频交付。 |
| 3 | [Motion](https://github.com/motiondivision/motion/blob/95c12c662dafdc03a923567d930a132b33e585f4/README.md) | JavaScript、React、Vue 的动画实现。核对宿主已有的布局和手势支持。 |
| 4 | [Lottie Web](https://github.com/airbnb/lottie-web/blob/bede03d25d232826e0c9dca1733d542d8a7754fb/README.md) | 播放已导出的动画数据。核对资源、循环和播放器生命周期。 |
| 5 | [Anime.js](https://github.com/juliangarnier/anime/blob/271ec6787976305647d63cb4d406a8b3ca4fe447/README.md) | 按目标编排 HTML、SVG 或绘图对象。先划清属性写入者。 |
| 6 | [Motion Canvas](https://github.com/motion-canvas/motion-canvas/blob/7b91435c301d530351dcf5ebb91dd139c002e405/README.md) | 生成器、编辑器及旁白同步。适合有解说的矢量演示。 |
| 7 | [Manim Community](https://github.com/ManimCommunity/manim/blob/637c86fd63af247eee6adde55fb9280a8e2ac422/README.md) | 按程序制作数学解释视频。 |
| 8 | [Two.js](https://github.com/jonobr1/two.js/blob/47dc4f43974fc439a5f74bb800362a17bd5779e4/README.md) | 同一二维绘图接口可选择 SVG、Canvas 或 WebGL。 |
| 9 | [Konva](https://github.com/konvajs/konva/blob/0a1b70a32e51314f42290b98bc5d500528b91297/README.md) | 带图形事件、拖动和变换的二维场景。 |
| 10 | [TweenJS](https://github.com/CreateJS/TweenJS/blob/6df2b9ce7e68d3d824cc490b67cab2bc3204810a/README.md) | 串接属性插值及回调。已有相应运行环境时再用。 |
| 11 | [LUME](https://github.com/lume/lume/blob/6336e365f1c02af6316017bcd6d7f79bd2efe13b/README.md) | 用 HTML 元素组织二维或三维场景。 |
| 12 | [gifenc](https://github.com/mattdesl/gifenc/blob/27db5b982dba701ca440b55ea36fad3999040973/README.md) | 逐帧调色板、索引与 GIF 编码。只处理输出。 |
| 13 | [Shifty](https://github.com/jeremyckahn/shifty/blob/cfef1157a8f9278e7ca4d4e5723c53faad8ed31e/README.md) | 由上层控制补间的播放和生命周期。 |
| 14 | [Ola](https://github.com/franciscop/ola/blob/b269059c570405421acfcc55c84b3347cbeb0674/readme.md) | 实时更新数值目标，按需读取中间值。 |
