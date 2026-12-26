# 两个运行包的差距与取舍

2026-12-25 在 `f6ec922da084c396eb26df88f2c56abb0f989e4b` 只读核对。下面的“现状”来自源码、既有决定和注明的操作。“建议”均未写入运行包。没有比较现行与未来模型各自生成的真实产品，也没有把反例页面归到旧技能名下。

## 先区分已有能力和待补的判断

[设计入口](../../../../../../../skills/dev/dev-ui-design/SKILL.md)已经要求真实任务、同状态对照、组件复用和失败恢复。[整屏判断](../../../../../../../skills/dev/dev-ui-design/references/workspace-review.md)已经有风险台、团队会话与校样，[布局审查](../../../../../../../skills/dev/dev-ui-design/references/layout-review.md)已经量端点、检查混排、缺位、数字进位、重排和输入后偏移。再写一章泛泛的“少装饰、多留白”，会把同一套知识分散到更多文件里。

[动效入口](../../../../../../../skills/dev/dev-ui-motion/SKILL.md)已经支持整件、片段、工具提取与离线回放。[接入方法](../../../../../../../skills/dev/dev-ui-motion/references/integration.md)已有“只取第 11 格”、宿主状态、失败与销毁。[动效决策](../../../../../../../skills/dev/dev-ui-design/references/motion.md)已有即时反馈、频率、中断、旧请求、减少动效和性能证据。现在最需要补的是从整屏判断走到可复用片段时，如何挡住误选和不合用的演示行为。

## 可复现的问题

在仓库根运行下列只读命令。再打开[当前画廊](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/index.html)，逐个输入相同查询。对照[候选选型页](lab/index.html)。

```powershell
node skills/dev/dev-ui-motion/scripts/motion.mjs search "第11格 点赞"
node skills/dev/dev-ui-motion/scripts/motion.mjs search "第03格 点赞"
node skills/dev/dev-ui-motion/scripts/motion.mjs search "保存 重试"
node skills/dev/dev-ui-motion/scripts/motion.mjs search "提交 失败"
node skills/dev/dev-ui-motion/scripts/motion.mjs search "减少动效"
node skills/dev/dev-ui-motion/scripts/motion.mjs extract sunrise-time-picker rolling-digits
node skills/dev/dev-ui-motion/scripts/motion.mjs extract pixel-particle-switch particle-glyph
```

| 输入 | 本轮在现有包的观察 | 影响与建议 |
| --- | --- | --- |
| 第11格 点赞 | 终端输出 `submit-ring`，画廊加载 `part=submit-ring` 并显示提交。 | 格号和动作矛盾。禁止自动推荐提交，告知第 03 格是点赞。 |
| 第03格 点赞 | 两端均指向 `like-burst`。 | 保留正确匹配，以及“第 03 格”的空格写法。 |
| 保存 重试 | 两端均无结果。换“提交 失败”终端能命中第 11 格。[原指南](https://github.com/NAMEWTA/skills-hub/blob/c1beb5f2819f4c7cd7e9280f36c99ca5c1b420f7/skills/dev/dev-ui-motion/assets/components/feedback/everyday-actions/guide.md)已写明提交拒绝后可重试。 | 在这个片段补已核实的保存语境。不能全局把保存、收藏、下载都当成提交。 |
| 减少动效 | 两端均无结果。 | 这是运行条件。只输入条件时给筛选建议和复验入口，不能把所有有媒体查询的例子都报成通过。 |
| 提取滚字和粒子 | 两条命令都输出 HTML、样式和真实脚本。 | 保留 `@part`、嵌套去重与依赖展开。本次主原型已使用这两段。 |

[终端脚本](../../../../../../../skills/dev/dev-ui-motion/scripts/motion.mjs)的 `entryText` 和[画廊](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/gallery.js)的 `searchable` 都把各片段信息合成整件文本。通过整件过滤后，`byCell` 和 `preferredPart` 优先取格号。因此一条查询可以在不同格里各满足一半。现行[目录生成器](../../../../../../skills/skills-hub-ui-motion/scripts/build-catalog.mjs)和只读校验通过，说明结构完整与语义匹配需要分开检验。

## 文件级建议

每行给出一个可验证收益。优先级按误操作风险、用户可见程度和现有覆盖排序。P0 优先解决直接误导和审美判断缺口，P1 补足组合与复验。文件名相对于各自技能。

| 优先级 | 归属与位置 | 动作及理由 | 最小复验 |
| --- | --- | --- | --- |
| P0 | design · `SKILL.md`、`references/workspace-review.md` | **增加**无基线时的构图判断，用对象、比较关系、重复频率决定首屏。保留已有分组、主次、含义三次对照。 | 一份潮位数据写观潮与查记录两个任务，能解释为何一个保留整幅画面，另一个首先展示可比列。 |
| P0 | design · `SKILL.md`、`references/design-system.md` | **删除**普通整屏任务中无条件“替换 Lucide”的读法。原入口将替换与无基线预设放在一起，参考页已有明确迁移前提。入口改为先查授权、项目图标适配和用途。 | 用户说“保留紫色、只查错位”。输出问题与测量，不新增依赖、不替换图标。明确要求替换时仍有完整迁移方法。 |
| P0 | motion · `scripts/motion.mjs`、`assets/gallery/gallery.js`、组件 `guide.md` | **重构**匹配逻辑。格号和动作必须落在同一片段。整件信息和片段命中分开展示。补 `submit-ring` 的已验证别名。 | 复跑上表前四个输入，比较终端名称、画廊选中项、复制的提取命令与独立试玩。 |
| P1 | design · `references/minimal-style.md`、`references/landing-page-guide.md`、`references/product-ui.md` | **保留并限定**极简产品默认。将字标、题材主视觉、嵌入控件和密集任务的边界写成具体例子。营销转化与产品操作分别判断。 | 新建极简任务页继续按 18、16、14px 与 400 起步。编辑封面允许展示字。一个页面内，两者的边界能定位。 |
| P1 | design · `references/layout-review.md`、`assets/ui-audit.md` | **增加**截图像素、CSS 坐标和画布位图的校准示例。审计只在相关场景记录参照轴、偏差、复验设备及误差原因。 | 同一颗指针在 1、1.25、2 倍 DPR 下回查中心与命中。窄屏、长串、放大后重新核对。 |
| P1 | motion · `references/integration.md`、`references/motion-techniques.md` | **调整**片段迁移。先判宿主语义与已有监听，指出哪些演示条件必须剥离。补画布尺寸和重绘策略，给出只选字形、放弃外壳的案例。 | 把只含按钮的示例换成含文本域和复选框的编辑弹层，能完整走 Tab 和 Esc。快速反转不把输入回退到旧值。 |
| P1 | design · `references/motion.md`、`assets/design.md` | **优化**同屏多动效的取舍。首次进入、连续操控、请求等待和一次完成分别选主反馈。已有数值与反例留在原处。 | 拖动时位置、时间和读数同源。等待时没有成功演出，关闭特效仍可判断保存结果。 |
| 保持 | design · `ux-writing.md`、`recording-review.md`、`interaction-review.md`；motion · 原有分类和片段 | **不删**真实标签、失败说明、用户原话、中文组合输入和源许可。保留独立试玩和所有有效条目。 | 长文件名、未授权、实际零值、缺失、草稿和编辑取消各留独立判断。 |

## 为什么保留极简预设

[12 月 20 日的用户原话](../refactor_2026-12-20-product-ui/source/request.md)与[对应规格](../refactor_2026-12-20-product-ui/spec.md)已选定单套无衬线、三档字号、常规字重和中性表面。[极简预设](../../../../../../../skills/dev/dev-ui-design/references/minimal-style.md)本就给品牌、编辑内容和主视觉留出例外。新方向保留这项选择。观潮台的站名视作封面题字，时钟视作读数图形，均为演示取舍。观测簿仍按任务组织。不能把宋体、夕阳、像素风换成所有产品的新默认。

[12 月 21 日的产品设计交付](../feature_2026-12-21-product-design-references/evidence.md)、[12 月 22 日的文案与动效来源](../feature_2026-12-22-ui-design-motion-upgrade/source/references.md)和[现行来源说明](../../../../../../../materials/methods.md#ui-设计交互与动效)分别提供整屏、动效和许可背景。旧记录的数量属于各自版本。当前 [catalog.js](../../../../../../../skills/dev/dev-ui-motion/assets/gallery/catalog.js) 有 15 类、38 件、106 个可提取片段，按下列命令复算。

```powershell
node -e "const a=JSON.parse(require('fs').readFileSync('skills/dev/dev-ui-motion/assets/gallery/catalog.js','utf8').trim().replace(/^const motionCatalog = /,'').slice(0,-1));console.log(new Set(a.map(e=>e.group)).size,a.length,a.flatMap(e=>e.parts).length)"
```

## 直接消费方

[方法归属](../../../../../../../docs/development/method-ownership.md)、[工作流](../../../../../../../skills/dev/dev-workflow/SKILL.md)、[原型](../../../../../../../skills/dev/dev-prototype/SKILL.md)与[实施](../../../../../../../skills/dev/dev-build/SKILL.md)均已区分整页设计、局部源码与完整原型。维持这个边界。后续改入口时核对[用法](../../../../../../../docs/development/ui-design.md)和两个 `agents/openai.yaml` 的真实触发描述。只在实际描述变化时改相应说明。终端和画廊的共同约束由[检索票](tasks/02-search.md)承担。
