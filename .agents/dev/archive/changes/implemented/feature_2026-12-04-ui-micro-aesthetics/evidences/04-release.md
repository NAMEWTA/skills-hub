# 04 GitHub 与发布

## 已执行的 Git 操作

2026-12-04，使用用户授权的GitHub连接器创建Git对象并以非force、expected_sha方式推送。由于本机GitHub直连受到网络策略限制，未尝试绕过该限制。工作区从基线的原始Git对象恢复，树及提交均以Git对象SHA校验。

- 基线main：`12fe5b8152d34fb54cbef3a4506cac22f6927557`，版本0.1.52。
- 验证分支：`dev-ui-refinement-20261204`。
- 实施提交：[622dadfd9ae077f2759915c3844af1a47bc27d60](https://github.com/NAMEWTA/skills-hub/commit/622dadfd9ae077f2759915c3844af1a47bc27d60)。
- 对应树：`d4667c5bb17bd86148c1b88c6ce612a2c4eb68f3`；本地与远端一致。
- [验证CI](https://github.com/NAMEWTA/skills-hub/actions/runs/47255238984)已触发，本条记录时仍在运行。

## 固定提交与待发布范围

验证分支首轮20/21，引出了三处截图可见的问题与焦点测试初始状态问题；修正提交 `1617e1a7020d13227138df46ce0b1fddf2a37918` 后的真实按键测量进一步定位到纵向双示例展开会挤走当前按钮。`b111075c3a7aebe7e63d92002634b1192dd5619e` 保持当前触发器位置并通过安装后浏览器21/21。[最终验证运行](https://github.com/NAMEWTA/skills-hub/actions/runs/47257033381) · [浏览器事实](../verification/final-browser-results.json)。

终轮验证分支CI已回读为 `completed/success`：Ubuntu / Node 22.14、Windows / Node 24、macOS 26 Intel / Node 24 全部通过完整检查、状态图捕获回放与真实 npm tarball 消费端安装。Linux 的安装后案例、上游 Archify、实际 Claude Code 技能发现也全部通过。

## 主分支与 Issue 核查

实施和验收记录推送到 [main@77a5e64f](https://github.com/NAMEWTA/skills-hub/commit/77a5e64f183e625b73b119dfe942f64ea6acb0ee)，远端完整SHA回读一致。该提交保留0.1.52，未提前建立标签或Release。

逐票回读后，[#24](https://github.com/NAMEWTA/skills-hub/issues/24)、[#26](https://github.com/NAMEWTA/skills-hub/issues/26)、[#27](https://github.com/NAMEWTA/skills-hub/issues/27) 均为 `closed/completed`，各有一条核查说明。#24 为既有UI技能整体实现；#26 的原Markdown契约已在v0.1.46交付，随后由明确请求改为每项目JSON；#27 为本次增量。再次查询 open 列表只剩 [#25](https://github.com/NAMEWTA/skills-hub/issues/25)：`tree-select.mjs` 在编辑态直接返回，仍以 `/` 进入搜索。已有两个其他开发分支分别落后基线36个提交、以及仅超前一个上游资料同步提交，没有发现已交付的TUI修复。

接下来按授权将版本从0.1.52提升至0.1.53，先验证和发布同一个tarball；公开状态单独核验。

## 正式发布完成

[0.1.53 发布核验](../../../../../deploy/npm/releases/0.1.53.md)：发布提交 `1454e666574600131fad837074e4ee858ee0897f`，标签一致，三平台发布门禁与 npm 公开版本完整性核验成功，GitHub 正式发布了匹配的 tarball 和 SHA256SUMS。
