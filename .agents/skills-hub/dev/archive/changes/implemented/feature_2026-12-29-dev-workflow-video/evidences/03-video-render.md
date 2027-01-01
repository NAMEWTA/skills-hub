# 03 把分镜制成可复验的 MP4 验证

[对应票据](../tasks/03-video-render.md)

在 Windows、Node 24.21.0、Chrome、本地 playwright-core、FFmpeg 及 ffprobe 下运行随包脚本。分镜数据只读，实际检查包含稳定帧、音轨长度、尾帧和字幕。`tests/status-video.test.mjs` 的 4 项均通过。SVG 示例命名空间与外部引用边界由 `tests/offices.test.mjs` 验证。

用只有首幕的 MP4、错误参考画面、超长字幕、短于录音的时间表和丢失的编码器验证拒绝路径。首次缺字探测漏掉 U+10FFFF，已补字形与字符检查，复验能定位第 1 幕。12 个新增词的 4 秒对照通过，3960 毫秒未通过。
