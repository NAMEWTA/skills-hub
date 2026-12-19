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
  }
];
