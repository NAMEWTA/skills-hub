const motionCatalog = [
  {
    "id": "sunrise-time-picker",
    "category": "date-time",
    "title": "日出弧形时间选择器",
    "group": "日期与时间",
    "summary": "沿日出曲线拖动发光节点，数字逐位滚动，窗帘、床头灯与铃声时间同步变化。",
    "tags": "日期 时间 闹钟 卡片 智能家居 滑块 拖拽 拖动 跟手 曲线 调节器 辉光 渐变 暂停 呼吸 计数 价格 倒计时 滚动数字 sunrise alarm range slider time picker",
    "ratio": "1016/956",
    "adapt": "用分钟数驱动显示和设备时间。数字滚动可独立取用，调节器可以换成音量、亮度或进度。",
    "parts": [
      {
        "id": "shell",
        "label": "卡片布局 字号 间距",
        "needs": [],
        "usage": "保留 section.wake 作为容器，设置 --wake-width。仅取某部分时用对应片段名。"
      },
      {
        "id": "rolling-digits",
        "label": "数字滚动 数字翻滚 价格变化 计数器 odometer",
        "needs": [],
        "usage": "调用 rollDigits(node, '129.00', 0) 初始化，再调用 rollDigits(node, '135.00', 1, 220)。方向按总值增减传 1 或 -1，字号由 --digits-size 控制。"
      },
      {
        "id": "glowing-orb",
        "label": "发光节点 光晕 光点 呼吸",
        "needs": [],
        "usage": "放进已定位的容器，给 --x、--y 传百分比，--slope 传角度，--orb-gold 控制主光色。"
      },
      {
        "id": "arc-slider",
        "label": "弧形滑块 拖动吸附 刻度 跟手",
        "needs": [
          "glowing-orb"
        ],
        "usage": "设置父容器定位和尺寸，调用 mountArc(arc, onValue)，回调接收分钟数。返回对象的 draw(value) 控制显示，destroy() 清理监听。"
      },
      {
        "id": "light-sweep",
        "label": "扫光 流光 分隔线",
        "needs": [],
        "usage": "将 .wake-beam 放入定位容器，父级添加 is-active 启动扫光，去掉即可停止。"
      },
      {
        "id": "linked-values",
        "label": "多值联动 设备时间",
        "needs": [],
        "usage": "调用 linkWakeValues(root, 435, true)，data-offset 是提前的分钟数。关闭时传 false。"
      },
      {
        "id": "resting-transition",
        "label": "暂停恢复 启停联动 状态切换",
        "needs": [
          "shell",
          "rolling-digits",
          "arc-slider",
          "light-sweep",
          "linked-values"
        ],
        "usage": "调用 mountWake(root)，返回 replay() 和 destroy()。开关在暂停时禁用调节，保留原值。"
      }
    ]
  },
  {
    "id": "everyday-actions",
    "category": "feedback",
    "title": "日常微交互 36 例",
    "group": "提示与反馈",
    "summary": "逐格试玩点击、选择、输入和异步结果，或回放 6×6 动作对照。用编号找到需要的反馈。",
    "tags": "日常微交互 按钮 反馈 状态切换 单色 线条 图标 微动效 micro interactions 6×6",
    "ratio": "4/5",
    "adapt": "提取一格即可。对该格的 .mx 调用 mountMoment(el, options)，返回对象在卸载时调用 destroy()。异步操作必须传 run(signal) 并按业务结果兑现或拒绝，演示时钟不随片段导出。",
    "parts": [
      {
        "id": "orbit-pair",
        "label": "双星轨道 双点环绕 轨迹 Orbit Pair",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 01 格。按下按钮播放一次。"
      },
      {
        "id": "stretch-switch",
        "label": "拉伸开关 弹性滑块 变宽 Switch",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 02 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "like-burst",
        "label": "点赞 爱心 喜欢 计数联动 粒子 Like",
        "needs": [
          "moment-toggle",
          "number-roll"
        ],
        "usage": "第 03 格。value 为是否已赞，base 为不含本人点赞的计数，默认 128。"
      },
      {
        "id": "play-pause",
        "label": "播放暂停 图标变形 播放器 Play Pause",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 04 格。true 呈现暂停图标，接入播放器时跟随实际播放状态。"
      },
      {
        "id": "check-mark",
        "label": "记住选择 复选框 勾选 Checkbox",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 05 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "dash-ring",
        "label": "虚线圆环 加载 旋转 Dash Ring",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 06 格。按下按钮播放一次。"
      },
      {
        "id": "send-arrow",
        "label": "发送 箭头飞出 Send Sent",
        "needs": [
          "moment-task",
          "label-roll"
        ],
        "usage": "第 07 格。run 等待发送结果。"
      },
      {
        "id": "segment-glide",
        "label": "分段选择 分段切换 列表 网格 Segmented",
        "needs": [
          "moment-choice"
        ],
        "usage": "第 08 格。value 为列表 0 或网格 1。"
      },
      {
        "id": "bookmark-fill",
        "label": "书签 收藏 填充 Bookmark",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 09 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "search-expand",
        "label": "展开搜索 搜索框 输入框 Search",
        "needs": [
          "moment-core"
        ],
        "usage": "第 10 格。onChange 接收文字，Esc 收起并还原焦点。"
      },
      {
        "id": "submit-ring",
        "label": "提交 按钮收缩 转圈 等待 成功 失败 Submit Done",
        "needs": [
          "moment-task"
        ],
        "usage": "第 11 格。run 返回提交操作的 Promise，拒绝后原位重试。"
      },
      {
        "id": "menu-cross",
        "label": "菜单 汉堡菜单 关闭 Menu",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 12 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "copy-roll",
        "label": "复制 复制成功 双纸片 上滚 Copy Copied",
        "needs": [
          "moment-task",
          "label-roll"
        ],
        "usage": "第 13 格。run 等待实际剪贴板写入。"
      },
      {
        "id": "track-slider",
        "label": "水平滑块 拖动 滑杆 Slider",
        "needs": [
          "moment-core"
        ],
        "usage": "第 14 格。value 为 0 到 100 的整数。"
      },
      {
        "id": "sun-moon",
        "label": "深色模式 日月切换 Dark Mode",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 15 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "wire-cube",
        "label": "线框立方体 旋转立方体 Wire Cube",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 16 格。按下按钮播放一次。"
      },
      {
        "id": "cart-drop",
        "label": "加入购物车 加购 落袋 角标 Add to Cart",
        "needs": [
          "moment-task"
        ],
        "usage": "第 17 格。角标 1 仅演示单件加入。"
      },
      {
        "id": "follow-tick",
        "label": "关注 关注状态 Follow Following",
        "needs": [
          "moment-toggle",
          "label-roll"
        ],
        "usage": "第 18 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "pendulum",
        "label": "摆锤 单摆 Pendulum",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 19 格。按下按钮播放一次。"
      },
      {
        "id": "download-ring",
        "label": "下载 完成环 下载进度 Download",
        "needs": [
          "moment-task"
        ],
        "usage": "第 20 格。等待期间环不表示百分比。"
      },
      {
        "id": "twist-lines",
        "label": "扭转线束 交叉 扭转 Twist Lines",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 21 格。按下按钮播放一次。"
      },
      {
        "id": "favorite-star",
        "label": "收藏 星标 星形 收藏夹 Favorite",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 22 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "dot-ring",
        "label": "点状环 加载 追光 Dot Ring",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 23 格。按下按钮播放一次。"
      },
      {
        "id": "mute-wave",
        "label": "静音 音量 声波 Mute",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 24 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "count-stepper",
        "label": "数量步进 步进器 加减 计数滚动 Stepper",
        "needs": [
          "moment-core",
          "number-roll"
        ],
        "usage": "第 25 格。value 为 0 到 99 的整数，默认 3。"
      },
      {
        "id": "page-dots",
        "label": "分页指示 轮播页码 指示点 Page Dots",
        "needs": [
          "moment-choice"
        ],
        "usage": "第 26 格。value 为 0 至 3 的页下标。"
      },
      {
        "id": "star-trace",
        "label": "星形描边 路径追踪 Star Trace",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 27 格。按下按钮播放一次。"
      },
      {
        "id": "bell-notify",
        "label": "消息提醒 通知 铃铛 红点 角标 Notify",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 28 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "refresh-turn",
        "label": "刷新 重新加载 旋转箭头 Refresh",
        "needs": [
          "moment-task"
        ],
        "usage": "第 29 格。run 等待新数据提交。"
      },
      {
        "id": "hinge-lock",
        "label": "解锁 锁定 锁梁 Lock",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 30 格。true 呈现开锁，权限结果由宿主决定。"
      },
      {
        "id": "dot-grid",
        "label": "九点波纹 点阵 对角线 Dot Grid",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 31 格。按下按钮播放一次。"
      },
      {
        "id": "add-check",
        "label": "添加 加号 对勾 Add",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 32 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "constellation",
        "label": "星座 节点连线 Constellation",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 33 格。按下按钮播放一次。"
      },
      {
        "id": "pin-lift",
        "label": "置顶 图钉 固定 Pin",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 34 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "thumb-plus",
        "label": "赞同 大拇指 点赞 加一 Thumbs Up",
        "needs": [
          "moment-toggle"
        ],
        "usage": "第 35 格。按下切换，外部变更调用 set(boolean)。"
      },
      {
        "id": "square-trace",
        "label": "方框描边 圆角方形 沿边流动 Square Trace",
        "needs": [
          "moment-loop"
        ],
        "usage": "第 36 格。按下按钮播放一次。"
      },
      {
        "id": "moment-core",
        "label": "共享绘图和挂载",
        "needs": [],
        "usage": "随具体片段提取。对外层 .mx 调用 mountMoment(el, options)，卸载调用返回对象的 destroy()。"
      },
      {
        "id": "moment-toggle",
        "label": "二态切换",
        "needs": [
          "moment-core"
        ],
        "usage": "为开关和按压按钮接收 value、onChange，set(boolean) 只同步结果。"
      },
      {
        "id": "moment-loop",
        "label": "单次图形演示",
        "needs": [
          "moment-core"
        ],
        "usage": "按下运行一轮，也可调用 play()。"
      },
      {
        "id": "moment-task",
        "label": "异步操作反馈",
        "needs": [
          "moment-core"
        ],
        "usage": "传 run(signal)，成功时兑现，失败时拒绝。可调用 cancel()。"
      },
      {
        "id": "moment-choice",
        "label": "选项联动",
        "needs": [
          "moment-core"
        ],
        "usage": "传 value 和 onChange，set(index) 同步选中下标。"
      },
      {
        "id": "number-roll",
        "label": "双行计数过渡",
        "needs": [
          "moment-core"
        ],
        "usage": "在片段内部用 mxNumber(scene, 横坐标, 字号) 创建按当前显示值更新的函数。"
      },
      {
        "id": "label-roll",
        "label": "胶囊文案滚动",
        "needs": [
          "moment-core"
        ],
        "usage": "在片段内部用 mxLabel(scene, 原文, 结果, 宽度)，调用 render(进度)。"
      }
    ]
  },
  {
    "id": "shape-hop-404",
    "category": "feedback",
    "title": "404 图形跳跃换位",
    "group": "提示与反馈",
    "summary": "四个图形轮流越过邻居。悬停收成两行，移开重新起跳。点击可把图形固定在方阵中。",
    "tags": "404 错误页 空状态 页面不存在 加载标志 图标 排列 弹跳 鼠标 悬浮 logo empty state page not found hop shuffle hover",
    "ratio": "43/27",
    "adapt": "只取标志时保留四个子元素及其顺序。错误页标题、解释和返回入口在动画区域之外，换位时保持原位。",
    "parts": [
      {
        "id": "shape-hop",
        "label": "跳跃换位 悬停聚合 四格方阵 图形重排 logo hover grid",
        "needs": [],
        "usage": "用 const mark = mountShapeHop(button) 挂载 .sh-mark。给父级设 --sh-width。卸载调用 mark.destroy()。"
      },
      {
        "id": "missing-page",
        "label": "404 错误页 返回首页 空状态 page not found",
        "needs": [
          "shape-hop"
        ],
        "usage": "挂载 .sh-mark。将 .sh-home 换成项目的首页链接，或给按钮绑定路由。离开页面调用标志实例的 destroy()。"
      }
    ]
  },
  {
    "id": "fluid-tab-bar",
    "category": "navigation",
    "title": "流体胶囊标签栏",
    "group": "导航与标签",
    "summary": "点击三个图标切换当前页。荧光胶囊先拉长，尾部随后收拢。跨过中间项时，尾部会分成一滴再并回胶囊。只有选中项展开文字。",
    "tags": "底部导航 底栏 标签栏 选项卡 分段控件 切换 相邻 跨项 回弹 荧光绿 胶囊 流动导航 液态导航 tab bar fluid tabs gooey navigation",
    "ratio": "16/9",
    "adapt": "保留三项和 922 比 238 的轨道。每个按钮放一个图标和一段短文字。替换页面内容和路由时用选中下标，经过中间项的尾滴只负责显示。",
    "parts": [
      {
        "id": "liquid-pill",
        "label": "液态胶囊 拉伸 水滴分离 尾滴 黏连 融合 跨格 回弹 荧光指示器 liquid pill metaball",
        "needs": [],
        "usage": "给父级设宽，调用 const pill = mountLiquidPill(canvas) 挂载 .ft-ink。用 pill.draw(0,2,1) 画到第三项。卸载调用 pill.destroy()。"
      },
      {
        "id": "fluid-tabs",
        "label": "流体标签栏 底部导航 文字展开 图标变色 快速反向 tab bar",
        "needs": [
          "liquid-pill"
        ],
        "usage": "调用 const tabs = mountFluidTabs(node,{index,onChange}) 挂载 .ft-tabs。用 tabs.select(2) 选中第三项。卸载调用 tabs.destroy()。"
      }
    ]
  },
  {
    "id": "matrix-upload",
    "category": "progress",
    "title": "点阵粒子上传进度",
    "group": "加载与进度",
    "summary": "按 Upload 点亮蓝色点阵，前沿拖出粒子。确认成功后面板展开，光点写出青色对勾。再次按进度数字可取消模拟上传。",
    "tags": "点阵上传 文件上传 进度条 传输速度 剩余时间 完成 成功反馈 点击 取消 重试 粒子拖尾 upload progress bar file transfer particle burst",
    "ratio": "1/1",
    "adapt": "保留进度、文件大小和成功事件的对应关系。允许光晕越出面板。单用点阵时移除文件信息、按钮和模拟时间线。",
    "parts": [
      {
        "id": "dot-progress",
        "label": "点阵进度条 上传粒子拖尾 发光前沿 扩展面板 dot matrix progress",
        "needs": [
          "matrix-check"
        ],
        "usage": "给父级设宽度，调用 const dots = mountDotProgress(grid) 挂载 .mu-grid。用 dots.draw(.68,5.2) 绘制进度，卸载调用 dots.destroy()。"
      },
      {
        "id": "matrix-check",
        "label": "点阵打勾 成功勾选 青色波纹 checkmark ripple",
        "needs": [],
        "usage": "将画布原点移到中心，宽度缩放到 64 个单位。清屏后调用 drawMatrixCheck(ctx,seconds)，时间用确认成功后的秒数。"
      },
      {
        "id": "upload-card",
        "label": "上传卡片 取消 重试 文件大小 传输速度 upload retry",
        "needs": [
          "dot-progress"
        ],
        "usage": "给 .mu-card 的父级设 --mu-width。调用 const task = mountMatrixUpload(node,{sizeMB,run})，取消用 task.cancel()，卸载用 task.destroy()。"
      }
    ]
  },
  {
    "id": "scene-lighting-panel",
    "category": "sliders",
    "title": "光感场景调灯面板",
    "group": "滑块与调节",
    "summary": "上下拖动五路灯光，看光束落在起伏的液面上。左右拖动色温光点，或点选场景，让五路亮度依次变化。",
    "tags": "灯光面板 智能家居 调光器 亮度滑块 光感 玻璃 液态 滑杆 推子 混音器 控制台 场景预设 色温 灯光控制 触摸 拖拽 反向 错峰 lighting panel dimmer fader brightness vertical slider smart home",
    "ratio": "1800/1200",
    "adapt": "保留光束、液面、读数与滑块的同一取值。单路可改作音量推子。场景保存只在当前实例有效，黑底与演示工具栏可以去掉。",
    "parts": [
      {
        "id": "glass-rim",
        "label": "玻璃边缘 冷暖反光 glass",
        "needs": [],
        "usage": "给有尺寸和圆角的元素加 lc-glass，可用 --lc-tint 叠加渐变。"
      },
      {
        "id": "light-drag",
        "label": "拖动捕获 指针取消 键盘调节",
        "needs": [],
        "usage": "mountLightRange(node, config, onInput) 连接子元素 canvas、span 和 range。config 提供 width、height、unit、project(x,y) 和 paint(ctx,value,glow,wave,phase)。卸载调用 destroy()。"
      },
      {
        "id": "light-beam",
        "label": "锥形光束 聚光灯 光锥 spotlight beam",
        "needs": [],
        "usage": "在 224×592 坐标系调用 drawLightBeam(ctx,'#91c5ff',196,1)。后两项为落点高度和光强。每帧先清屏。"
      },
      {
        "id": "liquid-level",
        "label": "液面波纹 水波 反射高光 liquid fill",
        "needs": [],
        "usage": "在 224×592 坐标系调用 drawLiquidLevel(ctx,'#91c5ff',196,1,.7,2)。后三项是光强、振幅和弧度相位。"
      },
      {
        "id": "light-fader",
        "label": "垂直亮度滑块 单路调光 音量推子",
        "needs": [
          "glass-rim",
          "light-drag",
          "light-beam",
          "liquid-level"
        ],
        "usage": "用有宽度的容器包住 .lc-fader。调用 const lamp = mountLightFader(node, onInput)，用 lamp.draw(65) 设亮度，卸载调用 lamp.destroy()。"
      },
      {
        "id": "kelvin-arc",
        "label": "弧形色温条 冷暖渐变 发光滑块 color temperature kelvin",
        "needs": [
          "glass-rim",
          "light-drag"
        ],
        "usage": "给 .lc-kelvin 的父级设宽度。调用 const arc = mountKelvinArc(node, onInput)，用 arc.draw(4500) 设色温，卸载调用 arc.destroy()。"
      },
      {
        "id": "scene-switch",
        "label": "场景切换 多路联动 错峰回弹 总开关 保存反馈 lighting scenes",
        "needs": [
          "light-fader",
          "kelvin-arc"
        ],
        "usage": "调用 const panel = mountLighting(section) 挂载 .lc-panel。用 panel.replay() 回放，卸载调用 panel.destroy()。"
      }
    ]
  },
  {
    "id": "eclipse-theme-switch",
    "category": "switches",
    "title": "日食玻璃主题开关",
    "group": "开关与切换",
    "summary": "月牙在轨道中央闭合为日食，光环长出日芒，玻璃滑块与环境亮度同步切换。",
    "tags": "开关 主题切换 日夜 深浅色 暗黑模式 玻璃拟态 液态玻璃 月亮 太阳 渐变 高光 点击 丝滑 反转 toggle switch glass dark mode eclipse",
    "ratio": "1168/604",
    "adapt": "保留图标、滑块、光晕的共用进度。业务主题读开关状态，缎面背景可以整个移除。",
    "parts": [
      {
        "id": "glass-track",
        "label": "毛玻璃轨道 液态边框",
        "needs": [
          "glass-thumb"
        ],
        "usage": "保留 button.em-track 的两个图标与滑块。只要玻璃外壳可替换其内容。"
      },
      {
        "id": "glass-thumb",
        "label": "透明滑块 反光 内阴影",
        "needs": [
          "eclipse-morph"
        ],
        "usage": "放入具有定位和容器宽度的轨道，用 --em-shift 控制横移，0% 在左，100% 在右。"
      },
      {
        "id": "eclipse-morph",
        "label": "日月变形 月牙 日食光环 太阳",
        "needs": [
          "rim-highlight"
        ],
        "usage": "放入有尺寸的定位容器，按 theme-transition 内 paint 的变量驱动，图标直径取父宽 25.5%。"
      },
      {
        "id": "rim-highlight",
        "label": "环形高光 辉光 闪烁",
        "needs": [],
        "usage": "在定位圆形 .em-orbit 中使用，给 --em-totality 设 1，将 --em-angle 从 -130deg 转到 140deg。"
      },
      {
        "id": "theme-transition",
        "label": "主题切换 双向反转 联动",
        "needs": [
          "glass-track"
        ],
        "usage": "调用 mountEclipse(button, onLight)，按 change 事件读取 aria-checked。销毁时调用返回对象的 destroy()。"
      }
    ]
  },
  {
    "id": "dither-weather",
    "category": "visualization",
    "title": "抖色点阵天气卡",
    "group": "图表与数据",
    "summary": "切换京都示例的六个预报时段，观察日照、云雨、日落和星月逐点变化。点击大号温度，在摄氏和华氏之间切换主读数、最高最低温和逐时温度。",
    "tags": "天气卡 天气预报 天气组件 逐小时预报 小时切换 温度计 数字变化 像素天气 点阵天气 抖动着色 网点 半色调 dither weather forecast halftone",
    "ratio": "4/3",
    "adapt": "天空、温度和小时选择可以拆开。原始数据以摄氏度保存，使用同一时段驱动场景、温度和降水概率。示例不联网，Back to live 回到 09h。",
    "parts": [
      {
        "id": "weather-scene",
        "label": "抖色天气 点阵换景 多云 晴天 太阳雨 彩虹 日落倒影 雷暴 闪电 雨滴 星月 流星 dither weather",
        "needs": [],
        "usage": "父级设宽。调用 const sky = mountWeatherScene(canvas) 挂载 .dw-sky，sky.show('shower') 显示太阳雨。卸载调用 sky.destroy()。"
      },
      {
        "id": "dot-temperature",
        "label": "点阵温度 点阵数字 摄氏 华氏 度数 金色闪点 dot matrix digits",
        "needs": [],
        "usage": "调用 const digits = mountDotTemperature(canvas) 挂载 .dw-digits，digits.show(19) 显示 19°。卸载调用 digits.destroy()。"
      },
      {
        "id": "hourly-weather",
        "label": "逐时天气 天气卡 切换时段 温度换算 单位切换 hourly forecast",
        "needs": [
          "weather-scene",
          "dot-temperature"
        ],
        "usage": "调用 const card = mountDitherWeather(node,{index,unit,onChange}) 挂载 .dw-card。用 --dw-width 调宽度。卸载调用 card.destroy()。"
      }
    ]
  },
  {
    "id": "pixel-water-tracker",
    "category": "visualization",
    "title": "像素饮水记录卡",
    "group": "图表与数据",
    "summary": "每次记入或撤销 250 ml。水柱落到水面，读数随波倾斜并翻动，达到 2 L 时一条鱼跃出水面。左右晃动卡片只改变波形。",
    "tags": "喝水 饮水量 打卡 水杯 用水量 进度卡 水位图 数据可视化 目标完成 连按 加水 撤销 拖动 像素风 hydration water tracker pixel art",
    "ratio": "1/1",
    "adapt": "保留 9 比 10 卡面、每杯刻度和按钮下方的注水点。替换容量单位时同步修改刻度与读数。可单独移植水箱或鱼跃。",
    "parts": [
      {
        "id": "pixel-tank",
        "label": "像素水位 水面波浪 注水 水柱 漏斗 回吸 抖色 pixel water",
        "needs": [
          "waterline-digits"
        ],
        "usage": "给父级设宽度。调用 const tank = mountPixelTank(canvas) 挂载 .pw-tank，tank.draw(1.25) 设置升数，卸载调用 tank.destroy()。"
      },
      {
        "id": "waterline-digits",
        "label": "水线分色 水下反色 数字翻滚 漂浮读数 rolling digits",
        "needs": [],
        "usage": "在 900×1000 坐标系中调用 drawWaterDigits(ctx,liters,line,clip)。line 是 90 列水面高度，每格 10 单位。clip 为水下的 Path2D。"
      },
      {
        "id": "fish-jump",
        "label": "小鱼跃出水面 像素鱼 达标庆祝 鱼跃 水花 fish jump",
        "needs": [],
        "usage": "调用 drawFishJump(canvas,t) 在 .pw-fish 上绘制第 t 秒。0 至 2.4 秒为一次跳跃，传 -1 清屏。"
      },
      {
        "id": "water-tracker",
        "label": "饮水记录 加杯 撤销 晃动卡片 达标反馈 hydration tracker",
        "needs": [
          "pixel-tank",
          "fish-jump"
        ],
        "usage": "用 const tracker = mountWaterTracker(node,{cups,onChange}) 挂载 .pw-card。父级用 --pw-width 调宽度，卸载调用 tracker.destroy()。"
      }
    ]
  }
];
