# X 帖子与复查路径

2026-12-25 检索。先用站点限定和中英文关键词找设计技能、动效和像素细节，再用作者、状态编号、公开文章和 [Vercel 指引](https://vercel.com/design/guidelines)中的原帖链接反查。网页工具无法直接展开部分 x.com 页面。下列 10 条均通过公开的 FxTwitter 返回值核过作者、编号、日期及正文或长文片段。日期用 UTC。复查可将原帖域名换成 `api.fxtwitter.com`，读 `tweet.text` 或 `tweet.article.content.blocks`。原帖改名、删除或转录变化都可能影响复查。

| 公开来源 | 文字能支持的判断 | 回到项目怎么试 |
| --- | --- | --- |
| X1 [@dingyi，2026-03-16](https://x.com/dingyi/status/2033679210766843928) | 把 Impeccable、UI Skills、Taste 等不同用途放在同一候选清单。 | 依次查维护者仓库，分开创作、审计与性能。清单中的历史命令数不当作现行接口。 |
| X2 [@aoaoao，2026-04-23](https://x.com/aoaoao/status/2047301246114296042) · [公开转载](https://www.jxxy.net/ai/articles/aoaoao-2047301246114296042/) | 用同一道产品介绍页题目对比不同技能的生成结果。 | 借用固定题目的思路。观潮台的两个版本还共享同一份状态。作者主观排名和转载截图不作为本项目测量。 |
| X3 [@neethanwu，2026-03-20](https://x.com/neethanwu/status/2034786360356204934) · [中文转述](https://rrust.org/posts/Design-Without-Designing/) | 工程师把设计参照、变量和多次迭代接在一起。工具细节从中文对照复查。 | 每次把一个视觉判断落到 CSS 或操作。保留项目值源，运行不要求设计工具账号。 |
| X4 [Steve Schoger，2017-09-19](https://x.com/steveschoger/status/910162010754748416) | 文字层级可以由色彩、字重等共同表达。 | 在现有常规字重的工作台先调分组、位置和对比。对照已经有多字重的品牌再看字重。 |
| X5 [Steve Schoger，2018-08-01](https://x.com/steveschoger/status/1024720091546562560) | 多属性单选可以使用可选卡面。 | 两个短名称用原生单选，带样张与配送时限的方案才比较卡面。保持键盘与整组语义。 |
| X6 [Steve Schoger，2019-07-16](https://x.com/steveschoger/status/1151160261170126850) | 深色视觉也要区分靠近用户的面和远处底层。 | 在同一时刻切换外观，检查弹层、选中、输入边界与图表。地理时间保持不变。 |
| X7 [Emil Kowalski，2025-09-01](https://x.com/emilkowalski/status/1962500739336462340) | 一组提示先延时，进入连续浏览时邻项立即出现。 | [Radix Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip)有首次延迟和跳过延迟的配置。另验键盘、Esc、悬停和移出。本站主要动作直接显示文字，不强加 Tooltip。 |
| X8 [John Pham，2023-05-12](https://x.com/JohnPhamous/status/1657083267299028992) | 斜向移入子菜单时可以按移动方向避免误选。 | 只有多级悬停菜单才试，保留点按、方向键与关闭。观测站选择器是单层，不需要此推断。 |
| X9 [John Pham，2024-02-21](https://x.com/JohnPhamous/status/1760444698857230360) | 数学对中和感知对中可能不同，颜色和形状也能表达含义。 | 把图标框、可见轮廓和命中区分开量。对照 [Vercel](https://vercel.com/design/guidelines) 的微调建议，仅移动绘制层。不可从帖子倒推出具体偏移。 |
| X10 [John Pham，2024-09-04](https://x.com/JohnPhamous/status/1831380516509278561) | 作者描述部署完成后出现极光，说明用了重复渐变和混合模式。 | 区分一次完成和连续读数。高频筛选不需要庆祝，低频庆祝也要衡量遮挡和减少动效。作者说明不能代替项目性能测量。 |

另查 [Emil 的多层弹窗实验](https://x.com/emilkowalski/status/1793339341311201556)、[Toast](https://x.com/emilkowalski/status/1818747624088125509) 与 [Gavin Nelson 的 Dock](https://x.com/Gavmn/status/1751994621511831623)。短正文仅能识别演示主题。未按视频逐帧分析，没用它们推断源码、时间或曲线。没有下载或分发帖内媒体，未把社交讨论计作用户确认。
