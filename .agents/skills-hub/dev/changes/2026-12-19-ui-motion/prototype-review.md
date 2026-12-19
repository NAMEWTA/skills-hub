# 交互预览

从[离线画廊](../../../../../skills/dev/dev-ui-motion/assets/gallery/index.html)直接操作各项演示，核对原片节奏、实用节奏和局部提取入口。画廊从独立页自动生成每项预览。

## 首批开关和时间选择器

开发包内容指纹为 `4672e14d39cca1358da0020683feb4bbb947cdc1a4a1c8588235eee03d2d3b4e`。在 dev-ui-motion 目录按正斜杠相对路径排序全部普通文件，各取路径、零字节、统一 LF 的 UTF-8 内容和零字节，连续计算 SHA-256。

用户已确认实施计划，在首版画廊反馈两个预览区均呈纯黑。现已修复并按[同路径复验记录](evidences/library.md)核对。用户尚未确认此版在原窗口的显示和交互。

## 增补调灯面板

[打开独立页](../../../../../skills/dev/dev-ui-motion/assets/components/sliders/scene-lighting-panel/index.html)，选择原片回放。在 Read 亮起后上下拖动任一推子，查看输入接管和液面收束。切到 Sleep，连续两次按总开关，再检查五路亮度能否恢复。对照[浏览器验证](evidences/lighting-panel.md)。

按上面的算法，增补后的开发包指纹为 `ddc411f7773c2957e20bc7d4a79bf6278300b93cd590834936a93c258837220d`。此版本尚无用户走查结论。

## 日常微交互 36 例

[独立试玩](../../../../../skills/dev/dev-ui-motion/assets/components/feedback/everyday-actions/index.html)中选择原片回放。对照第 03 格心形与数字、第 11 格收成圆环再打勾和第 25 格的正反向步进。按下任一控件接管演示。在画廊搜索“第34格”，检查定位、高亮及提取命令。演示只使用本地状态，和原片的差异见[验收记录](evidences/everyday-actions.md)。

按上面的算法，动效包指纹为 `71522136526ce49e8674055439195cb9d4234a52f0764dc32ea91ecb1ea28d46`。尚无此版本的用户走查结论。
