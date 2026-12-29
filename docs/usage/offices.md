# offices 文档、图文与视频

在目标项目根运行以下命令，将安装器路径换成本地检出的位置。也可以按技能名单装。

```sh
node /path/to/skills-hub/install.mjs list --domain offices
node /path/to/skills-hub/install.mjs install --domain offices --dry-run
node /path/to/skills-hub/install.mjs install --domain offices
node /path/to/skills-hub/install.mjs install --skill offices-human
node /path/to/skills-hub/install.mjs install --skill offices-status-video
node /path/to/skills-hub/install.mjs install --skill offices-pdf
```

## 按任务选择

| 任务 | 技能 | 运行前核对 |
| --- | --- | --- |
| 起草、润色或审阅中文报告、文章、纪要、业务消息，去掉 AI 味 | [offices-human](../../skills/offices/offices-human/SKILL.md) | 准备原稿或事实材料，有样稿可附上。纯文字编辑无需额外依赖 |
| 做主题宣讲、产品宣传、课程或项目汇报视频 | [offices-status-video](../../skills/offices/offices-status-video/SKILL.md) | [制作与检查](../../skills/offices/offices-status-video/references/production.md)中的浏览器、中文字体、编码与播放环境 |
| 做活动海报、产品全景、数据战报和周期长图 | [offices-poster](../../skills/offices/offices-poster/SKILL.md) | [海报环境](../../skills/offices/offices-poster/references/runtime.md)中的 Node、Playwright、浏览器和本地字体 |
| 修改 Word 模板、批注或修订，核对分页 | [offices-docx](../../skills/offices/offices-docx/SKILL.md) | [Word 环境](../../skills/offices/offices-docx/references/runtime.md)中的 Node 依赖、字体、LibreOffice 和宏能力 |
| 扫描件转文字、提取表格或按语义切块 | [offices-ocr](../../skills/offices/offices-ocr/SKILL.md) | [OCR 环境](../../skills/offices/offices-ocr/references/runtime.md)中的语言数据、Poppler 和可选 Docling 模型 |
| 拆分、合并、填写 PDF，生成报告或逐页检查 | [offices-pdf](../../skills/offices/offices-pdf/SKILL.md) | 按[PDF 环境](../../skills/offices/offices-pdf/references/runtime.md)选择页面工具或设计工具，封面渲染另需浏览器 |
| 编辑演示文稿、复用主题、调整顺序或检查版式 | [offices-pptx](../../skills/offices/offices-pptx/SKILL.md) | [演示环境](../../skills/offices/offices-pptx/references/runtime.md)中的 Node 依赖、转换工具和字体 |
| 分析表格、修改工作簿、校验公式或重算 | [offices-xlsx](../../skills/offices/offices-xlsx/SKILL.md) | [表格环境](../../skills/offices/offices-xlsx/references/runtime.md)中的 Python 库和重算引擎 |

例如，要把扫描合同按每 25 页拆卷并转成文字，先用 `offices-pdf` 的[页面操作](../../skills/offices/offices-pdf/references/page-operations.md)生成分卷和原页映射，再用 `offices-ocr` 的[本地识别](../../skills/offices/offices-ocr/references/local-ocr.md)逐页处理。交付时按原页号列出空白、失败和待复核页。缺少本地模型或语言数据时说明缺口。仅在用户或既有工作流明确选择并授权相应服务和文件时才使用云端。

## 中文写作与编辑

只需要文字时，在目标项目运行 `npx @namewta/skills-hub install --skill offices-human`。把材料贴在请求后，或指定文件和段落。有旧稿时，说明哪一份提供事实、哪一份只供参考语气。

- `$offices-human 把记录写成一段给客户确认的话。说清周四能演示什么、哪些还没接通。只给可直接转发的正文。`
- `$offices-human 用上期月报的口吻写本期摘要。数字只用本期表格，保留抽样范围，原因未定的地方别推断。`
- `$offices-human 轻改这篇随笔，保留开头和人物原话。去掉空泛比喻、装饰性引号和逐句加粗。`
- `$offices-human 只审稿。指出这份纪要里哪些建议被写成了决定，并列出需要核对的原句。`

[文体选择](../../skills/offices/offices-human/references/genres.md)决定先说什么。[逐段编辑](../../skills/offices/offices-human/references/editing.md)列出常见错误和保留条件。[改稿实例](../../skills/offices/offices-human/references/examples.md)展示同一份材料写给不同读者的差别。对外使用前按[事实复核](../../skills/offices/offices-human/references/review.md)检查数字、引语与承诺。

只改 Word 样式或拆 PDF 时直接选文件技能。既改文字又交文件时，先由文件技能读取内容和位置，文字改好后再写回并检查成品。涉及代码、命令和接口契约的技术文档由 `dev-writing` 核实。单装中文写作不会连带安装这些技能，也不会初始化海报资料。

## 制作演示与汇报视频

在目标项目执行 `npx @namewta/skills-hub install --skill offices-status-video`。单装即可使用，不要求海报系列、开发域或线上账户。可只给一个主题，也可以指定实际资料和使用范围。

| 请求 | 重点核对 |
| --- | --- |
| “向初中生讲清雨是怎样形成的，做一条有字幕的横屏短片。” | 原创示意与事实分开，依次呈现蒸发、凝结和降雨 |
| “用这段产品演示做一条竖屏宣传片，结尾请观众申请试用。” | 重点操作在手机上可见，截图保持比例，删去无法证实的收益 |
| “按课本第 12 页和这段代码做教学视频，讲到分支时暂停，让学生预测。” | 逐行演算、页码、练习与答案一致。长课按章节展开 |
| “根据这组差异、截图和测试记录做进展汇报，说明还有什么没验。” | 短进展最多十幕，保留待决项和失败证据，逐幕测量字幕可读时间 |

只写脚本或分镜时不必准备编码工具。制作 MP4 需要 Node.js 22.14+、能加载 Playwright 的工具目录、Chromium 系浏览器、合适的字体、FFmpeg 和 ffprobe。依赖由使用者按需准备。默认烧录字幕，可配合已获准的本地旁白。缺少关键工具时交付现有分镜和补齐步骤。

从安装包的 `assets/` 复制 `storyboard.md` 与 `water.svg` 到本次制作目录，按[制作与检查](../../skills/offices/offices-status-video/references/production.md)运行预检、渲染和验片。生成同名 MP4 与 SRT 后检查每个镜头、最后一帧和实际声音。已生成脚本或静态预览时，应说明离成片还缺哪一步。

## 制作和复用海报

从目标项目执行 `node /path/to/skills-hub/install.mjs install --skill offices-poster`。按海报环境准备依赖后，可直接要求“根据九月借阅记录做手机长图，系列名 library-service，月底突出各站点自提次数”。下次提供新数据并说明“沿用 library-service 已确认的风格制作十月月报”。也可以直接提供活动文案和参考图。

默认交付可编辑 HTML 与高清 PNG。项目的 `.agents/skills-hub/offices/posters/` 按系列保存已确认规则、本期记录和可复用纠错，重装保留。只有认可具体版式后才保存空白版式。正式成品默认与系列知识同存。例如 `library-service/editions/2026-09/v01/` 下放 `poster.png`、`poster.html` 和正式附录，旁边的 `v01.md` 链接本版成品。草稿、试渲染和检查截图放项目根 `temp/skills-hub/offices/library-service/<运行批次>/`。详见[系列知识](../../skills/offices/offices-poster/references/knowledge.md)。用户明确选用生图时才制作主视觉，数据和中文保持本地排版。

## 准备环境

安装器将每个包复制到 `.agents/skills/offices-<类别>/`。宿主可按名称调用，也可直接读该目录的 `SKILL.md`。单装某项不会自动安装其他类别。成品和临时副本放在技能包外，保留输入原件。

中文写作无需额外运行环境。视频和海报按各自章节准备。其他五个文件处理技能按所需能力准备 Python 3.10+ 和包内 `requirements.txt`。Word、PDF、PPT 另有各自的 `package.json`。系统程序、字体、语言数据、浏览器和模型按上表准备。安装器不会运行这些工具或下载依赖。升级替换技能目录时需重新核对包内虚拟环境、依赖和模型，原目录的备份规则见[安装契约](installation.md#更新与冲突)。

文件处理包的环境说明提供 Bash 示例。没有 WeKnora 的宿主也可在终端中将 `WEKNORA_SKILL_DIR` 设为当前技能的绝对路径，将 `WEKNORA_SKILL_OUTPUT_DIR` 设为本次输出目录。切换类别时同步切换环境。PDF 设计脚本使用 Bash 和 `.venv/bin/python`，在 Windows 上应使用配置好这些路径的环境。

## 更新

[中文写作](../../materials/methods.md#中文写作与编辑)与[演示视频](../../materials/methods.md#演示与汇报视频)分别记录方法依据与取舍。其他六个技能从[十一个上游清单](../../materials/README.md#办公文档来源)追溯原始文件和运行映射，许可见[第三方声明](../../THIRD_PARTY_NOTICES.md#办公文档技能)。使用者更新后按任务检查输入、输出和渲染结果。
