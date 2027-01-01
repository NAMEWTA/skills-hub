# 01 办公域单装与原有进展短片

[用户第 1 项](../source/request.md#本轮指令) · [规格](../spec.md#1-任意主题的视频) · [视频设计与样片](../video-design.md)

**交付**　将原短片完整迁入办公域，保留旧场景并移除开发域依赖。

**直接依赖**　无。

## 实施边界与调用方

将 `skills/dev/dev-status-video/` 的入口、宿主卡片、`references/status-video.md` 和 `assets/storyboard.md` 迁入 `skills/offices/offices-status-video/`。先保证给定真实素材时仍能制作原有短片。进展短片以用户指定范围为准，未指定时从本次请求前最后一条用户消息起算。成片、可继续事项与待决选项一起交付。对分镜补齐[统一字段](../video-design.md#从一句话到交付)，给出可单独渲染的最小样例。保留原有时间范围推断的适用前提，通用主题不按上一次消息截取。

更新 `dev-status`、`dev-workflow`、帮助示例、README、`docs/development/{workflow,method-ownership}.md`、`docs/usage/{offices,installation}.md` 和相关索引。文字汇报可输出已获准的证据与待决项，视频包只接收任务输入。去掉旧开发域保存位置及对同伴技能的硬依赖。

同步 `materials/pstack/manifest.tsv` 的实际方法去向、`materials/README.md` 的办公技能组成说明和 `tests/fixtures/dev-resource-moves.tsv` 的两条现行目标。`tests/offices.test.mjs` 以映射到入口本身的项目判定来源，当前这处映射指向参考文件，不能据此登记为整包导入。更新 `tests/skill-composition.test.mjs` 对分镜及原短片方法的归属断言。

核对 `skills/tools/tools-doctor/scripts/doctor.mjs` 的 `split`、`retired` 以及 `history.mjs` 中已核实的指纹。删除从普通 `dev-status` 推断安装旧视频包的规则。只有实际识别出原独立视频包时才提出办公包替代。

## 验收

- 只安装新包，提供进展证据和待决选项，能在不读取开发资料或安装别的办公技能时完成短片。只有文字汇报的请求不会触发渲染。
- 旧场景保留每页一个要点、最多 10 页、字幕条、术语一致、实际停留测量、失败说明与待决项。截图缺失时指出证据缺口。用户只授权回顾时不启动应用补拍。
- 隔离项目预览旧视频包、仅文字包、自定义同名目录三种升级，分别得到明确替代、保持文字和保留待核对。

## 验证入口

执行 `node --test tests/offices.test.mjs tests/skill-composition.test.mjs tests/tools-doctor.test.mjs tests/persistence-roots.test.mjs`。用原短汇报的两页样例实际播放并抽帧，核对输出与临时目录。此票可用现有本地工具完成基线，通用渲染由后续票承担。

[实施结果与验证边界](../evidences/01-video-move.md)
