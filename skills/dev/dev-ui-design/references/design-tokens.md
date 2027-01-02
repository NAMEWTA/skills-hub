# 按用途命名设计变量

从渲染元素反查，记录角色、变量或 theme key、各主题解析值、组件状态和源码位置。提取用项目原名，新建按[极简预设](minimal-style.md)补实际缺口。

| 角色 | 核对位置 |
| --- | --- |
| 主次文字、表面、边界、遮罩 | 对照标题、表格与弹层的真实背景。遮罩单独给透明度，保持子内容清晰。 |
| 操作、选中、焦点、错误 | 正常和失败时检查前景、背景、名称和状态。 |
| 字体、密度、圆角 | 检查中英文实渲、行距、槽位、热区和内外边缘。 |
| 进入、退出、重排 | CSS 和 JS 共用[动效参数](motion.md)。 |

## 按用途命名，按调用方迁移

哪些组件应该一起变？原始色板可用 `--purple-600`，按钮读 `--action-primary-bg`、`--action-primary-fg`，焦点读 `--focus-ring`。即使同色，也可分别换主题。避免 `--purple-button` 或 `--color-1`。只在组件有独立变体时加一层。

若列表和详情都读 `--ink-muted`，仅列表禁用态太淡，先查整行 opacity。迁移前找齐 CSS 覆盖、脚本写入、主题和预览。按用途切换，复验各主题的选中、禁用、失败、焦点与布局。无调用再删旧键，导出物从同一来源再生。

## 区分状态和数据强调

给每种业务状态配对文字色和底色，列表、看板和详情共用。已有状态词和色义优先。下面用同一批工单示范，值按前景、背景排列。只取实际存在的角色。

| 状态 | 浅色主题 | 深色主题 |
| --- | --- | --- |
| 已完成 | `#165E3B`、`#E7F6ED` | `#B1EBC6`、`#173A2B` |
| 待处理 | `#814800`、`#FFF3DA` | `#FFDB91`、`#402E13` |
| 已逾期 | `#9B1C32`、`#FDEBEE` | `#FFBDC6`、`#451E27` |

用状态词说明结果。静态标签不加按钮的悬停与按压反馈。用 `--status-overdue-fg` 和 `--status-overdue-bg` 表达逾期，图中选定时段另用 `--series-focus`。选中逾期行时，行底可变，逾期和键盘焦点仍须同时可辨。按[实际背景](minimal-style.md#用实际几何与背景核对)复测。

涨跌方向与业务好坏分开。耗时下降可能是改善，订单量下降未必。只知道方向时写清比较基准和带符号的变化量，用中性色。对比基期为零时给出前后原值，不标增长百分比。

## 复核队列示例

```css
:root {
  --text-primary: #181818;
  --text-secondary: #545c65;
  --surface-content: #fff;
  --action-primary-bg: #245b9b;
  --action-primary-fg: #fff;
  --focus-ring: #245b9b;
  --font-ui: Geist, system-ui, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
  --type-title: 1.125rem;
  --type-body: 1rem;
  --type-support: .875rem;
  --gap-related: .5rem;
  --gap-section: 1.5rem;
}
[data-theme="dark"] {
  --text-primary: #f0f2f5;
  --text-secondary: #bec5ce;
  --surface-content: #1e232a;
  --action-primary-bg: #a4c8f5;
  --action-primary-fg: #152d48;
  --focus-ring: #a4c8f5;
}
.queue {
  display: grid;
  gap: var(--gap-section);
  color: var(--text-primary);
  background: var(--surface-content);
  font: 400 var(--type-body)/1.6 var(--font-ui);
}
.queue h2 { font-size: var(--type-title); line-height: 1.5; font-weight: 400; }
.queue .owner { color: var(--text-secondary); font-size: var(--type-support); }
.queue .actions { display: flex; flex-wrap: wrap; gap: var(--gap-related); }
.queue .primary { font: inherit; color: var(--action-primary-fg); background: var(--action-primary-bg); }
.queue :focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
```
