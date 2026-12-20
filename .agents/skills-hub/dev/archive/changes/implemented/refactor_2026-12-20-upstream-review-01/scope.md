# 本轮范围

开轮时有 18 个仓库，26 个来源单元，2607 份来源文件。1379 份有运行映射，展开后 1455 条关系。
共 84 个运行包，60 个有映射，其中 23 个涉及多个来源单元。24 个无直接映射。

完成时有 2,725 份原件，1,499 份有运行映射，展开为 1,575 条关系。8 个来源更新，18 个未变。所有来源已核对，无待处理组和落后复核。原来源单元、复核落后与依据缺失三列记录开轮状态，逐包意见号对应[实施结果](recommendations.tsv)。

## 来源

| 来源单元 | 同步组 | 原提交 | 候选提交 | 正式提交 | 结果 | 依据与接续 |
| --- | --- | --- | --- | --- | --- | --- |
| pstack | pstack | 04a5bf5f4f06732e9802b35828ba074a2c94676c | 6e5454d3122958dd6a90e7299668a37cf2440ec3 | 6e5454d3122958dd6a90e7299668a37cf2440ec3 | 已更新 | 提交前移，选定目录字节与模式一致。 |
| mattpocock-skills | mattpocock-skills | 26fa27ad68141638ee4bc87a99b37dbca79a13da | 6634aff3416b6cd9cc6ac825ab68349096ff35eb | 6634aff3416b6cd9cc6ac825ab68349096ff35eb | 已更新 | 新增 2，修改 13，删除 4。A01、A02、A03 和原映射。 |
| deepseek-harness | deepseek-harness | 741a7ae1a55f760398cf93ae3fd9dbd97cb07e90 | 9e7a0955611d0ce6ad198b8b750cbb90ee1d120b | 9e7a0955611d0ce6ad198b8b750cbb90ee1d120b | 已更新 | 新增 0，修改 11，删除 0。A01、A02 及保留判断。 |
| ai-design-skills | ai-design-skills | 456d9e0d3e2d84c748bb143c6ca3d90c45e16213 | 456d9e0d3e2d84c748bb143c6ca3d90c45e16213 | 456d9e0d3e2d84c748bb143c6ca3d90c45e16213 | 无变化 | 远端提交与原记录一致。 |
| speculo | speculo | 994a64427a6784053dd092a86713870062cfde2f | 994a64427a6784053dd092a86713870062cfde2f | 994a64427a6784053dd092a86713870062cfde2f | 无变化 | 远端提交与原记录一致。 |
| herdr | herdr | fc0f99a5c54e40e60270c4f91c20ebaef03bb924 | fc0f99a5c54e40e60270c4f91c20ebaef03bb924 | fc0f99a5c54e40e60270c4f91c20ebaef03bb924 | 无变化 | 远端提交与原记录一致。 |
| herdr-core | herdr-core | fd5e917f8dc5d55c4a62d2c976c58f54c41346a4 | 87897769d249586853732804463d7932d8b5fcde | 87897769d249586853732804463d7932d8b5fcde | 已更新 | 提交前移，选定目录字节与模式一致。 |
| oncall-triage | oncall-triage | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | 无变化 | 远端提交与原记录一致。 |
| oncall-templates | oncall-triage | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | 无变化 | 远端提交与原记录一致。 |
| oncall-replay | oncall-triage | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | c03282cd5381a5a2e12e32bfb3c8957d52ce01f1 | 无变化 | 远端提交与原记录一致。 |
| openai-sentry | openai-sentry | 49f948faa9258a0c61caceaf225e179651397431 | 49f948faa9258a0c61caceaf225e179651397431 | 49f948faa9258a0c61caceaf225e179651397431 | 无变化 | 远端提交与原记录一致。 |
| openai-pdf | openai-sentry | 49f948faa9258a0c61caceaf225e179651397431 | 49f948faa9258a0c61caceaf225e179651397431 | 49f948faa9258a0c61caceaf225e179651397431 | 无变化 | 远端提交与原记录一致。 |
| archify | archify | 0533457447cf40c351ac2a1744ab642053b88a01 | fdca69ddb12499a0f1c9264f1857a8410bf3df49 | fdca69ddb12499a0f1c9264f1857a8410bf3df49 | 已更新 | 新增 119，修改 230，删除 1。A08 跟随独立包验证。 |
| modern-web-guidance | modern-web-guidance | 583b65a74d801452949eee62242c1e432b804b1e | f86bda736bdb4cf7391e097b74adb0c2c8b700d0 | f86bda736bdb4cf7391e097b74adb0c2c8b700d0 | 已更新 | 新增 2，修改 14，删除 0。A07 核对全部指南 ID。 |
| dashboard-design-skill | dashboard-design-skill | 16253ae8fdb9a04c397baa3f58afc1de90b82d06 | 16253ae8fdb9a04c397baa3f58afc1de90b82d06 | 16253ae8fdb9a04c397baa3f58afc1de90b82d06 | 无变化 | 远端提交与原记录一致。 |
| nanobot-memory | nanobot-memory | a7c06ad336fbadc7100c45dab7ebe361ecfaa51f | 14dce195876e3d56b8dccc633aaacc47d8fac9b2 | 14dce195876e3d56b8dccc633aaacc47d8fac9b2 | 已更新 | 提交前移，选定目录字节与模式一致。 |
| anthropic-pdf | anthropic-pdf | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | 无变化 | 远端提交与原记录一致。 |
| anthropic-docx | anthropic-pdf | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | 无变化 | 远端提交与原记录一致。 |
| anthropic-xlsx | anthropic-pdf | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | 无变化 | 远端提交与原记录一致。 |
| anthropic-pptx | anthropic-pdf | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | c82f95bc9d46711013adb11f692bcd915f559ce0 | 无变化 | 远端提交与原记录一致。 |
| minimax-pdf | minimax-pdf | 02853d885acb1abc157477ce00c4d98a8ed14a71 | 02853d885acb1abc157477ce00c4d98a8ed14a71 | 02853d885acb1abc157477ce00c4d98a8ed14a71 | 无变化 | 远端提交与原记录一致。 |
| minimax-xlsx | minimax-pdf | 02853d885acb1abc157477ce00c4d98a8ed14a71 | 02853d885acb1abc157477ce00c4d98a8ed14a71 | 02853d885acb1abc157477ce00c4d98a8ed14a71 | 无变化 | 远端提交与原记录一致。 |
| docling | docling | b7d528cc60cfd43866ffe592d7de0eb7e258e50d | f3fc4a6b0b9ee10b50decbf555454975cfb5cb8f | f3fc4a6b0b9ee10b50decbf555454975cfb5cb8f | 已更新 | 新增 0，修改 3，删除 0。A06 核对三处提取契约。 |
| glm-ocr | glm-ocr | 2ecd31c37e75671a4767342ba3a68a84c8f1b848 | 2ecd31c37e75671a4767342ba3a68a84c8f1b848 | 2ecd31c37e75671a4767342ba3a68a84c8f1b848 | 无变化 | 远端提交与原记录一致。 |
| designskills-poster-design | designskills-poster-design | a2196abf00ec9a2ef149b745fb74025ddd64fc6e | a2196abf00ec9a2ef149b745fb74025ddd64fc6e | a2196abf00ec9a2ef149b745fb74025ddd64fc6e | 无变化 | 远端提交与原记录一致。 |
| designskills-infographic | designskills-poster-design | a2196abf00ec9a2ef149b745fb74025ddd64fc6e | a2196abf00ec9a2ef149b745fb74025ddd64fc6e | a2196abf00ec9a2ef149b745fb74025ddd64fc6e | 无变化 | 远端提交与原记录一致。 |

## 技能

| 技能 | 原来源单元 | 复核落后 | 依据缺失 | 核对深度、结论和意见号 |
| --- | --- | --- | --- | --- |
| dev-architecture | pstack、mattpocock-skills | 0 | 0 | 入口与引用。对照模块设计来源和 dev-intake。保留按业务概念命名的设计，用“订单接收模块”解释边界，避免从处理器类名推断业务职责。A02。 |
| dev-archive | mattpocock-skills、deepseek-harness、speculo | 0 | 0 | 入口与引用。深读收尾、历史索引和归档来源。建议分项对照原计划、实际使用者和证据。保留隔离演练的有效结果，防止将其写成正式仓库已更新。A01、K01。 |
| dev-benchmark | pstack | 0 | 0 | 入口与引用。核对 dev-debug 分流。保留固定负载下的前后延迟比较。单次崩溃交诊断，不能用一次耗时判断回退。沿用现状。 |
| dev-breakthrough | 无直接映射 | 0 | 0 | 入口与引用。核对 dev-workflow 调用。保留固定资源下探索能力上限的入口。常规调慢查询无须重做系统路线。沿用现状。 |
| dev-build | pstack、mattpocock-skills | 0 | 0 | 入口与引用。对照实现来源和 dev-plan。保留获选票范围，收尾审查覆盖本次相关改动，避免只看最后一个文件或顺带提交用户改动。A02。 |
| dev-debug | pstack、mattpocock-skills、deepseek-harness | 0 | 0 | 入口与引用。对照错误处理来源和 dev-build。保留原因链与副作用核验。依赖返回错误先定位转换处，不给所有项目增加专用错误基线清理命令。K01。 |
| dev-formal-verify | pstack | 0 | 0 | 入口与引用。核对 dev-statechart。保留属性、假设及代码映射。重试不变量的模型结果不能证明应用重试已实测。沿用现状。 |
| dev-grill | mattpocock-skills | 0 | 0 | 入口与引用。核对 dev-plan 探路。保留冲突目标访谈。可从仓库查实的接口上限先查代码，避免让用户重复查证。沿用现状。 |
| dev-guardrails | pstack | 0 | 0 | 入口与引用。核对 dev-reflect 调用。保留根据真实违规加检查的判断。重复漏测可查门禁，单次措辞偏好不升级为全仓规则。沿用现状。 |
| dev-handoff | pstack、mattpocock-skills | 0 | 0 | 入口与引用。核对 dev-recall 和 dev-plan。保留未完任务的现场恢复。汇报进度不等于主动暂停或另建一份计划。沿用现状。 |
| dev-help | pstack | 0 | 0 | 入口与引用。核对 dev-setup 和 dev-learn。保留按目标说明入口的能力。用户只问“怎么查上次决定”时给查找路径，避免启动实施。A01。 |
| dev-intake | mattpocock-skills | 0 | 0 | 入口与引用。核对 dev-issue 和 dev-restate。保留多来源简报。截图与报告冲突时标出来源，不把单方猜测写成已确认规则。沿用现状。 |
| dev-issue | mattpocock-skills | 0 | 0 | 入口与引用。对照远端跟踪来源和 dev-plan。保留已决答案的摘要与回链。写草稿时不推断已有关闭远端问题的授权。A02。 |
| dev-issue-fix | 无直接映射 | 0 | 0 | 入口与引用。核对 dev-issue-triage 和 dev-debug。保留可信分诊与双次 UI 证据。缺适配器时不能把命令行输出当作两次界面验证。沿用现状。 |
| dev-issue-setup | 无直接映射 | 0 | 0 | 入口与引用。核对 dev-intake 和 dev-issue-triage。保留持续来源的配置入口。单份手工报告可直接处理，无须开监控。沿用现状。 |
| dev-issue-triage | 无直接映射 | 0 | 0 | 入口与引用。核对 dev-issue 和 dev-issue-fix。保留查重、分流和依据。同一症状需核对版本与复现条件，避免仅凭标题合并。沿用现状。 |
| dev-learn | pstack、speculo | 0 | 0 | 入口与引用。核对 dev-why 和 dev-architecture。保留按实际业务路径讲解。当前调用链能说明如何工作，历史取舍另查原决定。沿用现状。 |
| dev-merge-conflict | 无直接映射 | 0 | 0 | 入口与引用。核对 dev-worktree 和 dev-pr。保留指定检出中的双边核对。重命名冲突需检查引用，避免整侧覆盖或擅自续跑其他操作。沿用现状。 |
| dev-parallel | pstack | 0 | 0 | 入口与引用。核对 dev-workflow。保留分工和独立候选两种方式。可分包审查并由一人合并共享索引，避免多个执行者同写清单。沿用现状。 |
| dev-personalize | pstack | 0 | 0 | 入口与引用。核对 dev-reflect 和 dev-recall。保留有来源的稳定偏好。单个项目的归档目录约定不能外推为个人通则。沿用现状。 |
| dev-plan | pstack、mattpocock-skills、speculo | 0 | 0 | 入口与引用。深读接续旧计划、探路来源和 dev-spec。建议把同一未完任务的接续与相似历史方案的借鉴分开。复用旧切片的依赖理由，重新按本轮目标定票。A01。 |
| dev-pr | pstack、mattpocock-skills、deepseek-harness | 0 | 0 | 入口与引用。对照 PR 说明来源和 dev-verify。建议在正文交代已发布输入失效的范围。旧值仅影响一条记录时，若整批失败须说明原因。A02。 |
| dev-program | speculo | 0 | 0 | 入口与引用。核对 dev-workflow 和 dev-handoff。保留跨 Change 依赖判断。同一规格内的两张票继续由 dev-plan 组织。沿用现状。 |
| dev-prototype | pstack、mattpocock-skills、speculo | 0 | 0 | 入口与引用。核对 dev-spec 和 dev-build。保留确认版本与设计章节。候选演示可验证交互意图，不能据此宣称业务写入已生效。沿用现状。 |
| dev-recall | pstack | 0 | 0 | 入口与引用。深读历史检索及 dev-handoff 调用。建议按原任务、交付物和别名追到实际归档位置，返回计划与最终结果的差异，避免只摘最近会话的拟议结论。A01。 |
| dev-reflect | pstack、mattpocock-skills | 0 | 0 | 入口与引用。深读 dev-archive 调用及经验去向。建议复用归档时核出的成功、放弃和返工原因。重复经验更新原条，防止批量归档按目录重复计数。A01。 |
| dev-restate | pstack | 0 | 0 | 入口与引用。核对 dev-intake 和 dev-sharpen。保留按最新更正复述目标。用户要求先核对理解时，不把推测写成已批准范围。沿用现状。 |
| dev-review | pstack、mattpocock-skills、deepseek-harness | 0 | 0 | 入口与引用。对照双轴审查来源和 dev-build。保留规格缺漏、范围外行为、实现错误及规范争议的区分。风格偏好不能作为硬性违规。A02。 |
| dev-session-history | pstack | 0 | 0 | 入口与引用。核对 dev-recall 和 dev-reflect。保留会话与工作区归属检查。只读定位相关消息，避免把同名目录的其他会话带入结论。沿用现状。 |
| dev-setup | pstack | 0 | 0 | 入口与引用。核对入口与开发环境评估说明。保留按主机实测可用容量。上次远端并发值不能直接用作本机上限。沿用现状。 |
| dev-sharpen | pstack | 0 | 0 | 入口与引用。核对 dev-restate 和 dev-workflow。保留提示词改写边界。可补可复查的验收方法，不擅自运行提示词中的发布动作。沿用现状。 |
| dev-skill-authoring | pstack | 0 | 0 | 入口与引用。深读入口和 dev-workflow 衔接。保留用真实正反请求验证触发。仅目录和名称匹配不足以证明能正确处理旧计划。沿用现状。 |
| dev-spec | mattpocock-skills | 0 | 0 | 入口与引用。深读入口及 dev-plan 调用。建议区分已采纳约束与旧提案。保留当前调用方仍依赖的兼容条件，已弃方案只作为取舍依据。A01。 |
| dev-statechart | pstack | 0 | 0 | 入口与引用。核对 dev-formal-verify 和 dev-verify。保留模型实跑及反例说明。固定样本回放只能证明投影路径，不能替代当前模型实跑。沿用现状。 |
| dev-status | pstack | 0 | 0 | 入口与引用。核对 dev-handoff 和 dev-status-video。保留书面证据范围。已生成候选与已应用至正式目录分开报告。K02。 |
| dev-status-video | pstack | 0 | 0 | 入口与引用。核对 dev-status。保留真实素材、字幕与时长核对。只有脚本或分镜时不报告成片已交付。K02。 |
| dev-tdd | pstack、mattpocock-skills | 0 | 0 | 入口与引用。核对 dev-debug 和 dev-build。保留可复现回归先失败再修复。已有正确行为补测时不人为破坏实现。沿用现状。 |
| dev-ui-design | deepseek-harness、ai-design-skills | 0 | 0 | 入口与引用。深读入口和 dev-ui-motion 衔接。保留同一操作的紧凑布局。随机码字段与生成按钮同排，空间不足时按实际可用宽度换行，避免为装饰分区拆散动作。K02。 |
| dev-ui-motion | 无直接映射 | 0 | 0 | 入口与引用。核对 dev-ui-design 和 dev-prototype。保留局部交互动效提取。只调整提交按钮反馈时避免重做整页。K02。 |
| dev-verify | pstack、deepseek-harness | 0 | 0 | 入口与引用。深读入口和 dev-build 调用。保留真实应用入口、副作用和证据。隔离副本演练可证明回滚机制，正式目标是否改变需另核实。沿用现状。 |
| dev-why | pstack | 0 | 0 | 入口与引用。核对 dev-learn 和 dev-recall。保留按原始记录追查理由。当前默认值能说明取值，不能单独说明当初选择的原因。沿用现状。 |
| dev-workflow | pstack、mattpocock-skills | 0 | 0 | 入口与引用。核对 dev-build、dev-plan 和 dev-program。保留按目标与授权推进。明确要求执行的批次复用现有决定，历史授权不带入新任务。沿用现状。 |
| dev-worktree | pstack | 0 | 0 | 入口与引用。核对 dev-parallel 和 dev-archive。保留向直接父分支整合及清理前核验。归档任务时不能据目录名判定工作树可回收。沿用现状。 |
| dev-writing | pstack、mattpocock-skills | 0 | 0 | 入口与引用。深读入口与 dev-skill-authoring。保留按证据校准措辞。精简时删去重复导航，保留影响下一次决定的失败条件。A04。 |
| home-doctor | 无直接映射 | 0 | 0 | 入口与引用。保留缺入口也能查的只读诊断。登记修复交 home-setup，项目整体升级才交 tools-doctor。 无直接映射。沿用现状。 |
| home-history | mattpocock-skills、nanobot-memory | 0 | 0 | 入口与引用。保留按事件键去重、时间不明留空及来源排除。chief-of-staff 旧映射待按事件职责重核，防止历史覆盖现行结论。 开轮来源 mattpocock-skills、nanobot-memory。A03。 |
| home-integrate | 无直接映射 | 0 | 0 | 入口与引用。保留组合验收。参与仓分开通过后仍查真实消费版本、环境与接口，关系查询交 home-map。 无直接映射。沿用现状。 |
| home-knowledge | mattpocock-skills、nanobot-memory | 0 | 0 | 入口与引用。保留主题、候选和排除清单的不同写入边界。核对 ea 的结论更新，沿用已有原件和入链。 开轮来源 mattpocock-skills、nanobot-memory。A03。 |
| home-map | 无直接映射 | 0 | 0 | 入口与引用。保留生产者、消费者、方向与证据。共用标签不能建立运行依赖，不代替联合验收。 无直接映射。沿用现状。 |
| home-project-changelog | 无直接映射 | 0 | 0 | 入口与引用。保留逐仓 JSON 和成功游标。只查看不访问网络，重开历史区间与补采贡献分开。 无直接映射。沿用现状。 |
| home-route | 无直接映射 | 0 | 0 | 入口与引用。保留稳定 ID、别名消歧与真实 checkout 核验。身份冲突只停该目标，不读分仓正文。 无直接映射。沿用现状。 |
| home-setup | 无直接映射 | 0 | 0 | 入口与引用。保留单独点名先盘点、明确初始化后续办的区别。改名后只刷新已启用站点，勿重建所有配置。 无直接映射。沿用现状。 |
| home-tasks | 无直接映射 | 0 | 0 | 入口与引用。保留 list 只读、reserve 占用和回执核对。投递状态未知时不得释放或重复派发。 无直接映射。沿用现状。 |
| home-website | 无直接映射 | 0 | 0 | 入口与引用。保留 audit、refresh、activate 的不同写入范围。排行只查公开数据，无需重建。单装联带日志与路由。 无直接映射。沿用现状。 |
| home-workflow | mattpocock-skills | 0 | 0 | 入口与引用。核对 ea 的任务交接和提炼方法。保留原主题、原会话、项目当地执行、直接验收，不强制新会话。 开轮来源 mattpocock-skills。A03。 |
| offices-docx | anthropic-docx | 0 | 0 | 入口与引用。建议将描述中泛指报告、合同的触发限定为 Word 产物。保留批注锚点、接受修订复核及物理分页转 PDF。 开轮来源 anthropic-docx。沿用现状。 |
| offices-human | 无直接映射 | 0 | 0 | 入口与引用。保留只审稿和直接交定稿的范围差异。只润色中文报告无需启动文档工具，指定格式后才交接。 无直接映射。沿用现状。 |
| offices-ocr | docling、glm-ocr | 0 | 0 | 入口与引用。Docling 新版提取接口需复核三个参考。保留本地优先、逐页覆盖、未授权不上传，区分识字与字段提取。 开轮来源 docling、glm-ocr。A06。 |
| offices-pdf | anthropic-pdf、minimax-pdf、openai-pdf | 0 | 0 | 入口与引用。收窄泛触发，保留三源共享的一套入口、表单限制及视觉复核。旋转走高级操作，识字交 OCR。 开轮来源 anthropic-pdf、minimax-pdf、openai-pdf。A05。 |
| offices-poster | designskills-poster-design、designskills-infographic | 0 | 0 | 入口与引用。保留静态海报与系列知识。预览不写正式版本，交互分析屏按仪表盘任务另选。 开轮来源 designskills-poster-design、designskills-infographic。沿用现状。 |
| offices-pptx | anthropic-pptx | 0 | 0 | 入口与引用。按实际演示文稿目标选择。保留复制幻灯片的关联部件审计、独立输出和渲染，纯文稿润色不触发。 开轮来源 anthropic-pptx。沿用现状。 |
| offices-xlsx | anthropic-xlsx、minimax-xlsx | 0 | 0 | 入口与引用。保留公式、缓存、实际重算三种证据和 xlsm 限制。只查公式不触发 PDF 或另存原表。 开轮来源 anthropic-xlsx、minimax-xlsx。沿用现状。 |
| ops-deploy | speculo | 0 | 0 | 入口与引用。保留制品、配置、迁移和真实入口验收。单装只能准备方案，实际执行依赖 ops-execute。 开轮来源 speculo。沿用现状。 |
| ops-diagnose | oncall-triage | 0 | 0 | 入口与引用。保留时间线、证伪假设和六项交接。重启恢复不能确认根因，换版本交 ops-deploy。 开轮来源 oncall-triage。沿用现状。 |
| ops-execute | 无直接映射 | 0 | 0 | 入口与引用。保留同一 run、分目标结果和断线回查。建议写清明确禁止落盘且仅查历史时的例外，现场操作仍需记录。 无直接映射。A09。 |
| ops-history | 无直接映射 | 0 | 0 | 入口与引用。补仅查既有记录且禁止写入的分支。保留查询截点、历史身份和已获准查询的轻量记录。 无直接映射。A09。 |
| ops-inspect | openai-sentry | 0 | 0 | 入口与引用。保留主别名先核身份、只读查版本和逐台未知。部署超时后只查现状不得重发发布。 开轮来源 openai-sentry。沿用现状。 |
| ops-inventory | 无直接映射 | 0 | 0 | 入口与引用。保留稳定资源 ID 与多项目共用服务的双向关系。清单归属不推定健康或操作权限。 无直接映射。沿用现状。 |
| ops-maintain | 无直接映射 | 0 | 0 | 入口与引用。保留维护窗口与受影响消费者核验。系统升级夹带数据库换版时分流到部署。 无直接映射。沿用现状。 |
| ops-recover | 无直接映射 | 0 | 0 | 入口与引用。保留同制品、有效配置和恢复点判断。相同 tag 的不同 digest 不按普通重启处理。 无直接映射。沿用现状。 |
| ops-runbook | oncall-templates、oncall-replay | 0 | 0 | 入口与引用。保留历史证据筛选和独立留出复验。一次缓解不生成生产操作规则，项目专属技能不吸收部署职责。 开轮来源 oncall-templates、oncall-replay。沿用现状。 |
| ops-workflow | 无直接映射 | 0 | 0 | 入口与引用。保留跨机协调与共享服务单执行者。纯历史查询不触发全网巡检，执行中断沿原 run。 无直接映射。A09。 |
| personal-daily-insight | 无直接映射 | 0 | 0 | 入口与引用。限定追问和再来一篇的上下文。保留 today、回看只读及明确追加时的 --extra，防止普通改稿触发持久化。 无直接映射。A09。 |
| system-clash-proxy-config | speculo | 0 | 0 | 入口与引用。保留主机身份、订阅来源与当前活动配置核对。只查地区不改路由，管理通道受保护。 开轮来源 speculo。沿用现状。 |
| system-cleanup | speculo | 0 | 0 | 入口与引用。保留逐项授权与同卷空间复测。审计不删文件，保护工作树、备份和未知链接。 开轮来源 speculo。沿用现状。 |
| system-inspect | speculo | 0 | 0 | 入口与引用。保留只读基线、目标主机和采样窗口。开发机空间紧张先取证，不自动清理或修改代理。 开轮来源 speculo。沿用现状。 |
| tools-doctor | 无直接映射 | 0 | 0 | 入口与引用。保留点名升级与只检查分支。只解释 CLI 版本不运行升级，不代替 Home 结构诊断。 无直接映射。沿用现状。 |
| tools-gitea | speculo | 0 | 0 | 入口与引用。保留平台身份、多实例和查询写入边界。只建 PR 不合并，非 GitHub 远端不推定为 Gitea。 开轮来源 speculo。沿用现状。 |
| tools-herdr-core | herdr-core | 0 | 0 | 入口与引用。选定树内容不变。保留明确选用、完整终端地址和 task/report 验收，泛称后台不启动 Core。 开轮来源 herdr-core。沿用现状。 |
| tools-playbook | 无直接映射 | 0 | 0 | 入口与引用。保留创建、只读预览和执行的分界。先查 --section，继续原工作时比对 --compare。设计月报不产出当月报告。 无直接映射。沿用现状。 |
| zh-archify | archify | 0 | 0 | 入口与引用。3.4.0 新版涉及工具、示例与声明，整包核对后联动。自动检查和视觉审阅分开，图表角色不承担仪表盘。 开轮来源 archify。A08。 |
| zh-chrome-extensions | modern-web-guidance | 0 | 0 | 入口与引用。同仓另一个包有变化，本包资源未变。保留 Manifest V3、商店审核和 Prompt API 交接，勿与普通网页合包。 开轮来源 modern-web-guidance。沿用现状。 |
| zh-dashboard-design | dashboard-design-skill | 0 | 0 | 入口与引用。保留构建与评审两条路径，先核已知总数再看截图。无数据不显示为零，静态宣传图另选。 开轮来源 dashboard-design-skill。沿用现状。 |
| zh-modern-web-guidance | modern-web-guidance | 0 | 0 | 入口与引用。新版新增评分和非矩形轮廓，并改 14 份指南。按同版对照与运行包联动，保留原 CLI 和空搜索回退。 开轮来源 modern-web-guidance。A07。 |
