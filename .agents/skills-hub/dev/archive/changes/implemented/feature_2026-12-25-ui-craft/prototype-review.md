# 原型版本与走查

2026-12-25。本轮已自检，**尚未获得用户对以上任何布局或交互的确认**。本记录与[规格](spec.md)、[设计定位](design.md)和[原始需求](source/request.md)一起阅读。原型版本指纹用于今后检查内容是否改变。

## 两个入口

| 版本 | 文件和使用方法 | 本次 SHA-256 |
| --- | --- | --- |
| P1 | [汐序](prototype/index.html)。整个 `prototype/` 共 5 个文件，一起保留，可直接用本地浏览器打开，无网络和构建要求。 | `0f1b321c17cd6b6c56776dc6fc90d6cf5e420eef3b51f6b2c8f9308d496ed79d` |
| L1（移动前） | 按操作选动效。`lab/` 共 2 个文件。另从仓库基线 `f6ec922da084c396eb26df88f2c56abb0f989e4b` 只读引用 [catalog.js](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/catalog.js) 和 [components](../../../../../../../skills/dev/dev-ui-motion/assets/components/)。保持本 Change 相对位置。 | `f286115aeb455e7619f6bb7e97e9156424a0a861a16b3cd30b216d9ef28848cc` |

归档后使用 [L1a 选型实验](lab/index.html)。目录指纹 `6854234108ee998e032a596dae442e2fd2a0afc9f3001b6cdeba51a36d113a8c`。仅将 `lab/index.html` 和 `lab/select.js` 内指向 `skills/dev/dev-ui-motion/` 的路径从 6 层上级改为 8 层，反向替换即可复原 L1。两版指纹只覆盖选型页。初稿读取上述基线，L1a 复查时读取本仓已更新的指南索引。正式查询以[离线画廊](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/index.html)为准。P1 五个文件未改动。P1 使用系统字体，其他平台的字形与渲染可能不同。没有上传或发布到外部。

## 建议走查路线

1. P1 初始为白礁灯塔 16:40。拖到中午再滑向深夜，观察图景、潮位和日出日落文字。点击一次低潮，聚焦曲线用方向键微调。按下拖动后用 Esc 撤回。切右上的月亮开关，确认选择的时刻不变。[定位](design.md#昼夜与像素)
2. 打开“设计对照”，手机点右上的分栏图标。切换“等权分块”和“推荐版”，观察曲线可见高度和左右对齐。勾选“对齐线”，在“昼夜对照”拖动分界线。再试“减少动效”。[定位](design.md#观潮台与观测簿)
3. 更换地点和日期，点“记一笔”。空白保存后写入内容，勾选“模拟一次保存失败”，保存两次。第一次失败时检查草稿和按钮位置，第二次成功会打开观测簿。尝试搜索、筛选、编辑、取消、删除、撤销和点记录时间回看。点“重置演示”恢复起点。[定位](design.md#时间与保存)
4. L1 先搜“保存 重试”，确认定位第 11 格和 `submit-ring`。再搜“第11格 点赞”，应停止错误推荐。试“第03格 点赞”“像素”和“减少动效”。选“全部”返回完整目录。选择组件，再选取片段看命令。[定位](design.md#选型页)

## 实际检查结果

Windows，Node.js 24.21.0，Playwright 1.62.1，本机 Chrome 159.0.8154.108 无头模式。通过 `file:` 打开。使用[复验脚本](review.mjs)和独立浏览器走查，查看桌面、手机宽度和状态切换画面。浏览器图像在内存中检查，不落盘调试截图或用户资料。

| 范围 | 操作与观察 |
| --- | --- |
| P1 选择与返回 | 地点选择后变更站名。Esc 关闭回到触发器。日期最早边界禁用“前一天”。按键检查 Home、PageUp、左键、End，对应 00:00、01:00、00:55、23:55。 |
| P1 输入 | 鼠标按下移动后 Esc 还原到 23:55。释放在中点得到 12:00。模拟触摸点按四分之三处得到 18:00，后续触摸取消回到该值。点第二个极值为 06:30。 |
| P1 动态偏好 | 连切外观三次后将系统模拟偏好改为 reduce，深色开关已选中，等待 180ms 后运行中动画为零。强制颜色下 End 仍可调到 23:55。 |
| P1 对照 | 保持选中地点、日期、06:30 和米数，切换版式无数据变化。对照滑杆右移一格从 50 到 51，Esc 返回“昼夜对照”。 |
| P1 记录 | 空白保存聚焦笔记。长中文与连续英文混排，双击保存触发一次模拟失败。草稿保留，计数仍为 2。成功重试后计数为 3。保存中 Esc 取消，等过模拟响应期未覆盖原值。再编辑生效。删除后为 2，撤销恢复到 3，焦点回到同一条的编辑。 |
| P1 列表 | 无匹配可清除筛选，选松岬渔港只见一条。时间排序后点最早一条回到这一站。重置后恢复两条样例。 |
| P1 视口 | 320、375、390、430、720、820、1024、1366、1920 CSS px 下两种观潮版式与观测簿未出现文档横向溢出。320px 下另试根字号 200% 与编辑入口。 |
| P1 采样 | 390px 视口的 DPR 1.25、2 下，主题字形的后备位图分别宽 68、102 像素，插画均为 205 个逻辑列。两次 Home 都得到 00:00，文档未横向溢出。这里只检验位图和布局，未逐物理像素比对。 |
| L1 选型 | 核对前述格号、保存、拖动时间与条件提示。38 个组件均逐项切换，检查目标 iframe URL 和有效内容尺寸。另看过描边、时间、提交等预览。独立调用现有 CLI 提取 106 个片段，全部正常退出并返回对应名称与源码区段，未逐个挂载或穷举其内部交互。 |
| 范围 | 主测试页与组件预览未观察到未捕获脚本错误或外部 HTTP 请求。源库只读校验通过。全量安装、分发和正式技能的自动选择不属于本轮原型结果。 |

### 实测取舍

1366×850，白礁灯塔 06:30，深色外观，减少动效，设计对照已展开。`getBoundingClientRect()` 结果按 CSS px 四舍五入。

| 比较对象 | 推荐版 | 等权分块 |
| --- | --- | --- |
| 地区画面宽 × 高 | 1366 × 369 | 1184 × 142 |
| 日照文字组与读数的左端 | 91、91 | 108、100 |
| 图表绘图区顶边与宽度 | 621、1136 | 445、1102 |
| “记一笔”左端与宽度 | 1161、114 | 1161、114 |

分块版的绘图区早 176px 出现。推荐版把站点图景和读数对齐，曲线有更多横向空间。选择前者还是后者，取决于先辨认岸线或先看多组数据。没有做用户效率实验。

同一窗口里，提交前、等待和失败后，`#save` 的矩形均约为 `(771.41, 570.28, 120, 46)`。此项仅约束本例同窗口的提交过程。

### 修正后复验

- 初稿的导航遍历取了单个元素，初始化中断。改为遍历全部导航链接，再验首页、回看、重置和浏览器日志。
- 早期移动端月亮接近站名，山脊靠近日照文字。调整取景、山脊和文字区。早期夜间衬底被画布覆盖，过渡临界点还会出现字色滞后。调整图层顺序，给夜色和晨昏单独衬底，站名切换时取消颜色过渡。
- 根字号放大后导航及刻度拥挤。窄容器改为换行、减少刻度、站名与插画分排。保存提示移入列表上方，避免固定提示压住操作。滚动条留位只用于打开前已有占位滚动条的窗口。
- 复验文字背景时，场景固定白礁灯塔与默认日期，暂隐文字并保留实际占位。在地区、站名和两组日照文字框中按每两像素抽样，按相对亮度比对实际前景。时刻为 00:00、05:50、06:10、06:15、06:40、12:00、16:40、18:15、18:20、19:20。320、390、720、820、1366、1920px 对应最低抽样值为 6.62、6.62、6.62、6.62、6.64、5.31 比 1。此取样只能代表上述背景、文字与环境。

## 在仓库根复查

```powershell
$change = '.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft'
node .agents/skills/dev-prototype/scripts/fingerprint.mjs "$change/prototype" --expect 0f1b321c17cd6b6c56776dc6fc90d6cf5e420eef3b51f6b2c8f9308d496ed79d
node .agents/skills/dev-prototype/scripts/fingerprint.mjs "$change/lab" --expect 6854234108ee998e032a596dae442e2fd2a0afc9f3001b6cdeba51a36d113a8c
node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs
```

要复查全部提取结果，在仓库根运行以下只读命令。源码仅在内存中核对。

```powershell
@'
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const root = 'skills/dev/dev-ui-motion/';
const raw = fs.readFileSync(root+'assets/gallery/catalog.js','utf8').trim();
const items = JSON.parse(raw.slice('const motionCatalog = '.length,-1));
let count = 0;
for (const entry of items) for (const part of entry.parts) {
  const args = [root+'scripts/motion.mjs','extract',entry.id,part.id];
  const r = spawnSync(process.execPath,args,{encoding:'utf8'});
  if (r.status !== 0 || !r.stdout.includes('### ') || !r.stdout.includes(part.id)) {
    throw Error(entry.id+' '+part.id);
  }
  count++;
}
console.log(count);
'@ | node --input-type=module -
```

复跑浏览器检查需要可解析的 Playwright 与本机 Chrome 或 Chromium。本机已具备下列路径。打开 HTML 本身无需这些工具。

```powershell
$env:NODE_PATH = "$env:USERPROFILE/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules"
$env:CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
node .agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/review.mjs
```

## 用户确认与未测范围

P1 和 L1 都是候选，未获得用户确认。没有把审计结论、脚本通过或网页里的操作记成认可。后续修订需保留实际确认的文件与范围，不能只保留指纹。初稿时没有新运行包。后续[正式实施结果](evidence.md)单独记录。没有模型对比实验、真实输入法候选窗、屏幕阅读器、实体触摸设备、Safari、Firefox、跨屏移动、浏览器原生 400% 缩放或性能轨迹结论。真实后台与海况也未接入。
