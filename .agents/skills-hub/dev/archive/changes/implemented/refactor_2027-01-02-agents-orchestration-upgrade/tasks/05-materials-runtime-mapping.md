# 05 回填 Noodle 材料运行映射并更新 materials/methods.md

规格：[S1 `materials/` 规范跟踪 `poteto/noodle`](../spec.md#s1-materials-规范跟踪-potetonoodle)；映射策略见 [design.md 第 5 节](../design.md#5-materials-跟踪-potetonoodle-方案) 与 [decisions.md D6](../decisions.md#d6-对-potetonoodle-的吸收与拒绝边界)。
共享上下文：[materials/README.md](../../../../../../../../materials/README.md)、[docs/reference/resources.md](../../../../../../../../docs/reference/resources.md)。
影响关系：按本仓材料规范“只有完成真实对照、确认无需改变或完成适配与验证后才更新 `runtime_reviewed_blob`”，在 02、03、04 落地实际运行包后，逐文件核实 `materials/noodle-*/manifest.tsv` 的 `runtime_paths`、`runtime_reviewed_blob` 与 `adaptation`，并更新 `materials/methods.md`。
交付：6 份逐文件准确核对运行映射的 `materials/noodle-*/manifest.tsv` 与更新后的 `materials/methods.md`。
直接依赖：
- [01](01-materials-noodle.md) 的 6 个 `materials/noodle-*/` 原件、中文对照与初版清单；
- [02](02-team-setup-upgrade.md) 落地后的 `skills/agents/agents-team-setup/` 实际文件；
- [03](03-dispatch-schema-and-cli.md) 与 [04](04-dispatch-orchestration-methods.md) 落地后的 `skills/agents/agents-dispatch/` 实际文件。
边界：仅写入 `materials/noodle-*/manifest.tsv` 与 `materials/methods.md`。不得改动 `upstream/` 字节，不得把未实际采用的来源文件硬凑到 `runtime_paths`，不得在运行包写入材料链接。
可选导航：以 `ae22945e` 为基线，核对 [materials/methods.md](../../../../../../../../materials/methods.md#从技能选择到会话派遣)（约第 238–292 行及顶部索引表第 9 行）。

## 实施要点

1. 逐一核对 6 个单元全部 36 份 `materials/noodle-*/` 文件与实际落地后的 `skills/agents/` 文件：
   - 凡已在运行包落地吸收的机制，在对应行的 `runtime_paths` 填写真实存在的 `skills/agents/<技能名>/...` 路径（多项用 `;` 分隔），将 `runtime_reviewed_blob` 更新为当前 `source_git_blob`，在 `adaptation` 写清：原文要点、吸收的判断、本地适配方式与未采用原因。
   - 凡明确拒绝或仅作研究背景未进入运行包的文件（如 `docs/concepts/adapters.md`、`docs/concepts/brain.md`、`brain/principles/` 中与 `agents` 编排无关的条目、`model-routing.md` 硬编码模型表等），保持 `runtime_paths` 与 `runtime_reviewed_blob` 为空，在 `adaptation` 明确写出拒绝/暂缓理由和重查条件。
2. 更新 `materials/methods.md`：
   - 顶部速查表与“从技能选择到会话派遣”章节去掉旧句“来源仅供研究，不列入同步”，改为链接到 6 份正式子清单 `materials/noodle-*/manifest.tsv`。
   - 补充本轮结合 `yanbench` 实测（120 次派遣、盲审退回与 `blocked` 冲突、31 轮无熔断循环、`topic.md` 膨胀）与 Noodle 编排对照后，对信任旋钮、默认阻断、熔断、通道能力契约和 `dispatch.mjs status` 的取舍证据与重查边界。

## 验收

- [x] `node scripts/validate-materials.mjs` 退出 `0`，确认全部非空 `runtime_paths` 指向真实存在的 `skills/agents/` 文件，全部非空 `runtime_reviewed_blob` 与对应行的 `source_git_blob` 格式一致且无孤立映射。
- [x] 使用 `scripts/materials-manifest.mjs` 的 `readMaterials` / `queryMaterials` 反向查询 `skills/agents/agents-dispatch/references/dispatch.md`、`persistence.md`、`delivery.md`、`assets/report.md` 与 `skills/agents/agents-team-setup/references/configure-team.md`、`team-examples.md`，均能准确返回对应的 `noodle-*` 来源条目。
- [x] `materials/methods.md` 中新增的全部相对链接通过 `node scripts/validate.mjs`，无死链。
- [x] 反例检查：确认 `noodle-principles` 中未直接采用的条目与 `docs/concepts/brain.md` 等未采用文件均保持 `runtime_paths` 和 `runtime_reviewed_blob` 为空，未被强行凑满映射。

## 验证入口

- `node scripts/validate-materials.mjs`
- `node scripts/validate.mjs`
- `node --test tests/materials.test.mjs`
