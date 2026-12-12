# 15 个来源单元的固定提交与逐文件影响

> 本文保留 2026-12-12 规划时的源文件与安装范围。实施时合入 `dev-breakthrough`，共 73 个包。采用关系与最终验证见[集成报告](../evidences/27-integration.md)。

基线为 `30533da9bbfd533cc59f3438695f36261f1a01fb`。2026-12-12 08:05（台北）复查 13 个远端，15 项均与本次应用的 SHA 一致。版本链接指向该次提交，非默认分支的浮动页面。对应请求见[用户原文](request.md)，各编号见[计划](../plan.md)。

## 提交与范围

| 来源与跟踪点 | 同步前 | 固定目标 | 文件前后 | 新增 | 修改 | 移动 | 删除 | 本轮前待核 | 应用后待核 |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [pstack](../../../../../../../materials/pstack/manifest.tsv) main | [2c2c4f199](https://github.com/cursor/plugins/tree/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack) | [04a5bf5f4](https://github.com/cursor/plugins/tree/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack) | 629 → 630 | 1 | 7 | 0 | 0 | 0 | 4 |
| [mattpocock-skills](../../../../../../../materials/mattpocock-skills/manifest.tsv) main | [fe3b143d8](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills) | [26fa27ad6](https://github.com/mattpocock/skills/tree/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills) | 122 → 121 | 0 | 17 | 0 | 1 | 2 | 14 |
| [deepseek-harness](../../../../../../../materials/deepseek-harness/manifest.tsv) master | [841f76d3c](https://github.com/deepseek-ai/deepseek-harness/tree/841f76d3c51966375ebed9b25512ebce4ac02079/.agents/skills) | [741a7ae1a](https://github.com/deepseek-ai/deepseek-harness/tree/741a7ae1a55f760398cf93ae3fd9dbd97cb07e90/.agents/skills) | 50 → 51 | 1 | 5 | 0 | 0 | 2 | 6 |
| [ai-design-skills](../../../../../../../materials/ai-design-skills/manifest.tsv) main | [456d9e0d3](https://github.com/elayadesign/ai-design-skills/tree/456d9e0d3e2d84c748bb143c6ca3d90c45e16213/skills) | [456d9e0d3](https://github.com/elayadesign/ai-design-skills/tree/456d9e0d3e2d84c748bb143c6ca3d90c45e16213/skills) | 2 → 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| [speculo](../../../../../../../materials/speculo/manifest.tsv) HEAD（main） | [994a64427](https://github.com/NAMEWTA/Speculo/tree/994a64427a6784053dd092a86713870062cfde2f) | [994a64427](https://github.com/NAMEWTA/Speculo/tree/994a64427a6784053dd092a86713870062cfde2f) | 619 → 619 | 0 | 0 | 0 | 0 | 24 | 24 |
| [herdr](../../../../../../../materials/herdr/manifest.tsv) master | [e8d7d9705](https://github.com/herdrdev/herdr/tree/e8d7d9705a7a2c89cef4dd42079379f05685af87/skills/herdr) | [fc0f99a5c](https://github.com/herdrdev/herdr/tree/fc0f99a5c54e40e60270c4f91c20ebaef03bb924/skills/herdr) | 1 → 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| [herdr-core](../../../../../../../materials/herdr-core/manifest.tsv) master | [81a2cb67c](https://github.com/herdrdev/herdr-core/tree/81a2cb67c8bd6d3bb6cf777ce5eeab457aee8543/skills/herdr-core) | [fd5e917f8](https://github.com/herdrdev/herdr-core/tree/fd5e917f8dc5d55c4a62d2c976c58f54c41346a4/skills/herdr-core) | 1 → 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| [oncall-triage](../../../../../../../materials/oncall-triage/manifest.tsv) main | [c03282cd5](https://github.com/anthropics/oncall-kit/tree/c03282cd5381a5a2e12e32bfb3c8957d52ce01f1/skills/triage) | [c03282cd5](https://github.com/anthropics/oncall-kit/tree/c03282cd5381a5a2e12e32bfb3c8957d52ce01f1/skills/triage) | 5 → 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| [oncall-templates](../../../../../../../materials/oncall-templates/manifest.tsv) main | [c03282cd5](https://github.com/anthropics/oncall-kit/tree/c03282cd5381a5a2e12e32bfb3c8957d52ce01f1/templates) | [c03282cd5](https://github.com/anthropics/oncall-kit/tree/c03282cd5381a5a2e12e32bfb3c8957d52ce01f1/templates) | 5 → 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| [oncall-replay](../../../../../../../materials/oncall-replay/manifest.tsv) main | [c03282cd5](https://github.com/anthropics/oncall-kit/tree/c03282cd5381a5a2e12e32bfb3c8957d52ce01f1/eval) | [c03282cd5](https://github.com/anthropics/oncall-kit/tree/c03282cd5381a5a2e12e32bfb3c8957d52ce01f1/eval) | 1 → 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| [openai-sentry](../../../../../../../materials/openai-sentry/manifest.tsv) main | [49f948faa](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/sentry) | [49f948faa](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/sentry) | 5 → 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| [archify](../../../../../../../materials/archify/manifest.tsv) main | [3dccf8168](https://github.com/tt-a1i/archify/tree/3dccf81688933b5a019b2487c806ccf2c54e840b/archify) | [053345744](https://github.com/tt-a1i/archify/tree/0533457447cf40c351ac2a1744ab642053b88a01/archify) | 605 → 671 | 66 | 143 | 0 | 0 | 0 | 143 |
| [modern-web-guidance](../../../../../../../materials/modern-web-guidance/manifest.tsv) main | [9eb7c2884](https://github.com/GoogleChrome/modern-web-guidance/tree/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills) | [583b65a74](https://github.com/GoogleChrome/modern-web-guidance/tree/583b65a74d801452949eee62242c1e432b804b1e/skills) | 239 → 240 | 1 | 20 | 1 | 0 | 0 | 20 |
| [dashboard-design-skill](../../../../../../../materials/dashboard-design-skill/manifest.tsv) main | [57f966888](https://github.com/abdiraimov-otabek/dashboard-design-skill/tree/57f96688862668b482f647fa1e370efb5d3ddd31/skills/dashboard-design) | [16253ae8f](https://github.com/abdiraimov-otabek/dashboard-design-skill/tree/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design) | 14 → 15 | 1 | 8 | 0 | 0 | 0 | 8 |
| [nanobot-memory](../../../../../../../materials/nanobot-memory/manifest.tsv) main | [544f678fd](https://github.com/HKUDS/nanobot/tree/544f678fd8c86b3e397fae16023109546c54d8f7/nanobot/skills/memory) | [a7c06ad33](https://github.com/HKUDS/nanobot/tree/a7c06ad336fbadc7100c45dab7ebe361ecfaa51f/nanobot/skills/memory) | 1 → 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| 合计 | 13 个仓库 | 9 项前移 | 2299 → 2368 | 70 | 200 | 1 | 1 | 28 | 219 |

另有 0 项仅执行位变化。全部 2,368 个原件中，1,930 个有对照，438 个为中文原件。对照数量包含按原字节保留的程序、机器资源及法律文本。9 个提交前移的单元中，3 个选定目录未变。另有 6 个单元的提交相同。

## 读表与追溯

- 以下 272 个事件以选定根为基准。修改保留前后 blob 短标识，删除展示旧对象，同内容迁移只计一次。完整路径、模式、摘要、适配理由查上表链接。核对旧行使用 `git show 30533da:materials/<项目>/manifest.tsv`。
- “原运行文件”取自覆盖前的清单。`dev/`、`home/`、`ops/`、`system/` 前补 `skills/`，`zh-` 前补 `upstream-skills/`。空白以“无”表示。新增文件没有现成映射，点击票号可查建议做法和验收。标为“仅材料”的 9 项不改运行包，取舍见[优化清单](../optimization.md)。
- 192 行旧映射影响 193 个不同文件、17 个包。191 行变更对象加 28 行历史待核项得到 219 行，涉及 223 个不同文件。Tooltip 迁移的 blob 相同，旧路径另跟踪。不能用 219 推算尚未采用的所有文件。
- 采用关系共 1,118 行，指向 1,117 个不同文件。本轮没有替换任何旧复核依据。另一个 Change 将未变的 `in-your-own-words` 由 dev-intake 迁往 dev-restate，未计作材料变化。

## pstack（8）

| 事件 | 来源路径 | 旧 / 新 blob | 原运行文件 | 票 |
| --- | --- | --- | --- | --- |
| 修改 | `claude-code/.claude-plugin/plugin.json` | `1e3a08627 / 23a5e844c` | 无 | [仅材料](../optimization.md) |
| 修改 | `claude-code/docs/guide/09-make-it-yours.md` | `92ed39b6e / b43de185a` | `dev/dev-help/references/guide-personal.md` | [11](../tasks/11-instruction-audit.md) |
| 修改 | `claude-code/plugin.json` | `1e3a08627 / 23a5e844c` | 无 | [仅材料](../optimization.md) |
| 修改 | `claude-code/README.md` | `ac79b1fe8 / 8ef864b39` | 无 | [仅材料](../optimization.md) |
| 新增 | `claude-code/skills/no-prose/SKILL.md` | `— / 15af317b4` | 无 | [11](../tasks/11-instruction-audit.md) |
| 修改 | `claude-code/skills/poteto-help/references/recipes.md` | `cc7a4e682 / e2cebc3e0` | `dev/dev-help/references/recipes.md` | [11](../tasks/11-instruction-audit.md) |
| 修改 | `claude-code/skills/poteto-help/SKILL.md` | `1d42ed3de / e6bd086a2` | `dev/dev-help/references/help-method.md` | [11](../tasks/11-instruction-audit.md) |
| 修改 | `claude-code/skills/poteto-mode/playbooks/eval.md` | `5e5762500 / 89d25f58f` | `dev/dev-review/references/eval.md` | [10](../tasks/10-eval.md) |

## mattpocock-skills（18）

| 事件 | 来源路径 | 旧 / 新 blob | 原运行文件 | 票 |
| --- | --- | --- | --- | --- |
| 修改 | `engineering/ask-matt/SKILL.md` | `4bfeeb61d / 91909d289` | `dev/dev-workflow/references/workflow-routing.md` | [06](../tasks/06-ticket-contract.md) |
| 修改 | `engineering/code-review/SKILL.md` | `83183e0ad / 6a5906e2d` | `dev/dev-review/references/two-axis-review.md` | [03](../tasks/03-review-scope.md) |
| 修改 | `engineering/domain-modeling/SKILL.md` | `a4438c687 / 310b16e0b` | `dev/dev-architecture/references/domain-modeling.md` | [07](../tasks/07-domain.md) |
| 修改 | `engineering/implement-spec/SKILL.md` | `73d36c239 / df8aaa393` | `dev/dev-build/references/implement-task-graph.md` | [05](../tasks/05-pr-ready.md) |
| 修改 | `engineering/implement/SKILL.md` | `0ec4ea9e7 / 0bdad7612` | `dev/dev-build/references/implement-request.md` | [06](../tasks/06-ticket-contract.md) |
| 修改 | `engineering/improve-codebase-architecture/SKILL.md` | `f1eabb568 / db3607813` | `dev/dev-architecture/references/module-design.md` | [07](../tasks/07-domain.md) |
| 修改 | `engineering/prototype/SKILL.md` | `a0044501f / ef68f2420` | `dev/dev-prototype/references/prototype-method.md` | [09](../tasks/09-prototype.md) |
| 修改 | `engineering/retro/SKILL.md` | `12149acf2 / 9b22ff709` | `dev/dev-reflect/references/reflection-method.md` | [25](../tasks/25-knowledge.md) |
| 修改 | `engineering/setup-matt-pocock-skills/SKILL.md` | `2df0b0798 / 200b2da1d` | 无 | [仅材料](../optimization.md) |
| 修改 | `engineering/tdd/SKILL.md` | `01eadaa34 / 2b63efb42` | `dev/dev-tdd/references/tdd-method.md` | [12](../tasks/12-test-fidelity.md) |
| 修改 | `engineering/wayfinder/SKILL.md` | `975d6bf9c / ae9a3a388` | `dev/dev-plan/references/uncertainty-map.md` | [09](../tasks/09-prototype.md) |
| 修改 | `engineering/wizard/template.sh` | `081ed3da8 / 3373dc8f7` | 无 | [仅材料](../optimization.md) |
| 修改 | `in-progress/setup-ts-deep-modules/dependency-cruiser.config.cjs` | `54030ede7 / 6a9d9e540` | 无 | [仅材料](../optimization.md) |
| 修改 | `in-progress/setup-ts-deep-modules/SKILL.md` | `7e30047ea / 75d5b870d` | 无 | [仅材料](../optimization.md) |
| 修改 | `productivity/grilling/SKILL.md` | `d2f09a18e / bfbc297f1` | `dev/dev-grill/references/decision-interview.md` | [07](../tasks/07-domain.md) |
| 修改 | `productivity/handoff/SKILL.md` | `a224edc64 / d71825f2b` | `dev/dev-handoff/references/handoff-method.md`、`home/home-history/references/history-method.md` | [08](../tasks/08-handoff.md) |
| 修改 | `productivity/teach/LEARNING-RECORD-FORMAT.md` | `953c61422 / 885e6666a` | 无 | [仅材料](../optimization.md) |
| 删除 | `productivity/teach/GLOSSARY-FORMAT.md` | `fdd7e366a / —` | 无 | [仅材料](../optimization.md) |

## deepseek-harness（6）

| 事件 | 来源路径 | 旧 / 新 blob | 原运行文件 | 票 |
| --- | --- | --- | --- | --- |
| 修改 | `dsh-ci-test-reliability/SKILL.md` | `ba97a3774 / 2bd91eebe` | 无 | [12](../tasks/12-test-fidelity.md) |
| 修改 | `dsh-code-review/SKILL.md` | `0264219ad / 10f6372e7` | `dev/dev-review/references/review-baseline.md`、`dev/dev-review/references/host-parity.md` | [04](../tasks/04-public-content.md) |
| 修改 | `dsh-error-handling/SKILL.md` | `4312455be / f0269a042` | `dev/dev-debug/references/diagnostic-loop.md` | [13](../tasks/13-errors.md) |
| 修改 | `dsh-pr-description/SKILL.md` | `d36b7fc35 / 33f25b696` | `dev/dev-pr/references/pull-request-procedure.md` | [04](../tasks/04-public-content.md) |
| 修改 | `dsh-pre-push-checks/SKILL.md` | `81a98c473 / 9ef70ba13` | `dev/dev-review/references/host-parity.md`、`dev/dev-review/references/review-baseline.md` | [14](../tasks/14-preset-parity.md) |
| 新增 | `dsh-public-content-check/SKILL.md` | `— / b7a80345b` | 无 | [04](../tasks/04-public-content.md) |

## archify（209）

| 事件 | 来源路径 | 旧 / 新 blob | 原运行文件 | 票 |
| --- | --- | --- | --- | --- |
| 修改 | `assets/template.html` | `690113406 / 860ea3600` | `zh-archify/assets/template.html` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `bin/archify.mjs` | `f36348fed / c41264b00` | `zh-archify/bin/archify.mjs` | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/artifact-commands.mjs` | `— / e631cd27e` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/browser-evidence.mjs` | `— / 9b5291a21` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/compare-command.mjs` | `— / fe4a9296e` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-command.mjs` | `— / bdadc308b` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-journal.mjs` | `— / e65017713` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-ownership.mjs` | `— / 0054c6c91` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-paths.mjs` | `— / 3ba57a459` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-provenance.mjs` | `— / eab9dd99a` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-target-state.mjs` | `— / f5c53c694` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/delivery-transaction.mjs` | `— / 13b5addca` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/finalize-command.mjs` | `— / 97d5c207e` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/maintenance-commands.mjs` | `— / e161c9d8c` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/runtime.mjs` | `— / 6a8c3b086` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/cli/staging.mjs` | `— / a2904b6b3` | 无 | [17](../tasks/17-archify-delivery.md) |
| 修改 | `bin/finalize.mjs` | `aa6863389 / 3cf24146b` | `zh-archify/bin/finalize.mjs` | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-browser.mjs` | `— / a457625c7` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-constants.mjs` | `— / 094132cae` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-diagnostics.mjs` | `— / 66cf46845` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-failure.mjs` | `— / 1735c0840` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-metrics.mjs` | `— / 2e8012545` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-observation.mjs` | `— / b797212fa` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-paths.mjs` | `— / eac5ea886` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-run.mjs` | `— / 8e23ae841` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-state.mjs` | `— / 6066c6e36` | 无 | [17](../tasks/17-archify-delivery.md) |
| 新增 | `bin/visual-check-transaction.mjs` | `— / dbeab628a` | 无 | [17](../tasks/17-archify-delivery.md) |
| 修改 | `bin/visual-check.mjs` | `7af3e6f87 / 732152cc7` | `zh-archify/bin/visual-check.mjs` | [17](../tasks/17-archify-delivery.md) |
| 修改 | `delta/architecture-delta.mjs` | `fdf266112 / d10bac19a` | `zh-archify/delta/architecture-delta.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `examples/event-stream.dataflow.json` | `3f653daa2 / 31b69b47e` | `zh-archify/examples/event-stream.dataflow.json` | [19](../tasks/19-archify-render.md) |
| 修改 | `examples/product-analytics.dataflow.json` | `6cc4db677 / 5702f0f3a` | `zh-archify/examples/product-analytics.dataflow.json` | [19](../tasks/19-archify-render.md) |
| 修改 | `examples/web-app.architecture.json` | `f370a4126 / 688147447` | `zh-archify/examples/web-app.architecture.json` | [19](../tasks/19-archify-render.md) |
| 修改 | `explainer/browser-check.mjs` | `8522f4f73 / 12ff0de89` | `zh-archify/explainer/browser-check.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/charts.mjs` | `0900f8994 / 5988ccd04` | `zh-archify/explainer/charts.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/check.mjs` | `e4e45cd22 / 50f7f7cc4` | `zh-archify/explainer/check.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/diagrams.mjs` | `f3dd8d928 / 496bc1b62` | `zh-archify/explainer/diagrams.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/page-bundle.mjs` | `9bce090c2 / b6418dc1a` | `zh-archify/explainer/page-bundle.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/parse.mjs` | `b34f30c83 / d5fdc9b16` | `zh-archify/explainer/parse.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/patch.mjs` | `a07d0df69 / 6617c1709` | `zh-archify/explainer/patch.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/prepare.mjs` | `ab0619877 / 44bfe37d8` | `zh-archify/explainer/prepare.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/reader.js` | `b986ec964 / 4c49b3411` | `zh-archify/explainer/reader.js` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/render.mjs` | `b06203f1c / 84f2a4784` | `zh-archify/explainer/render.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/sources.mjs` | `3caff3488 / 22c6335bb` | `zh-archify/explainer/sources.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `explainer/validate.mjs` | `c7ae478a6 / e539245a3` | `zh-archify/explainer/validate.mjs` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `locales/manifest.json` | `ec7965876 / 5f24c5062` | `zh-archify/locales/manifest.json` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `locales/README.md` | `6c123724a / cfa7bda10` | `zh-archify/locales/README.md` | [20](../tasks/20-archify-viewer.md) |
| 新增 | `locales/th.json` | `— / 834354aa4` | 无 | [20](../tasks/20-archify-viewer.md) |
| 修改 | `modules/code-analysis/ARCHITECTURE.md` | `b06a9960e / 1962eaf20` | `zh-archify/modules/code-analysis/ARCHITECTURE.md` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/bin/check.mjs` | `7da7a4a39 / 12c929a8d` | `zh-archify/modules/code-analysis/bin/check.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/bin/serve.mjs` | `67cf2d448 / dcc2c815e` | `zh-archify/modules/code-analysis/bin/serve.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/bin/task.mjs` | `841573e7b / 7c495ddba` | `zh-archify/modules/code-analysis/bin/task.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/bin/verify-change.mjs` | `a6bff03ed / 55928f78f` | `zh-archify/modules/code-analysis/bin/verify-change.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/core/source-range.mjs` | `c1d8dfd70 / 7529e8d17` | `zh-archify/modules/code-analysis/core/source-range.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/docs/EXTERNAL-DIAGNOSTICS.md` | `18589e449 / 6056c427b` | `zh-archify/modules/code-analysis/docs/EXTERNAL-DIAGNOSTICS.md` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/docs/TECH-GUIDE.md` | `bf18f732d / b97fc491f` | `zh-archify/modules/code-analysis/docs/TECH-GUIDE.md` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/docs/USAGE.md` | `8ed289cea / 78ecbbcfb` | `zh-archify/modules/code-analysis/docs/USAGE.md` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/evaluate/index.mjs` | `f75fb4172 / d27a3302a` | `zh-archify/modules/code-analysis/evaluate/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/evaluate/rules/coupling/hub.mjs` | `e8aa25301 / 4b63d46ad` | `zh-archify/modules/code-analysis/evaluate/rules/coupling/hub.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/go/index.mjs` | `adede5c92 / aa3adf496` | `zh-archify/modules/code-analysis/extract/go/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/index.mjs` | `66578b375 / 9c0c46928` | `zh-archify/modules/code-analysis/extract/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/java/index.mjs` | `e42494bca / cd3b3565b` | `zh-archify/modules/code-analysis/extract/java/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/py/index.mjs` | `33e98869c / a99615d30` | `zh-archify/modules/code-analysis/extract/py/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/rust/index.mjs` | `042e3809a / 4c3bdbf3f` | `zh-archify/modules/code-analysis/extract/rust/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/ts/imported-calls.mjs` | `d416a8971 / 14674e0cf` | `zh-archify/modules/code-analysis/extract/ts/imported-calls.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/ts/index.mjs` | `4722277b8 / b36e4f14c` | `zh-archify/modules/code-analysis/extract/ts/index.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/extract/ts/snapshot-host.mjs` | `6feacfce4 / 6e8193faf` | `zh-archify/modules/code-analysis/extract/ts/snapshot-host.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/graphs/module.mjs` | `89581a593 / d620f7878` | `zh-archify/modules/code-analysis/graphs/module.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/analysis.mjs` | `31081d9cf / 42096d9c4` | `zh-archify/modules/code-analysis/lib/analysis.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/diagram-mapping.mjs` | `38ac3f008 / c94295b8e` | `zh-archify/modules/code-analysis/lib/diagram-mapping.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/question-calls.mjs` | `e9bc5494b / 5e368734b` | `zh-archify/modules/code-analysis/lib/question-calls.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/question-incoming.mjs` | `a2b3e0f36 / 4cfd562d0` | `zh-archify/modules/code-analysis/lib/question-incoming.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/review.mjs` | `d2fba1a09 / 4da30f2a6` | `zh-archify/modules/code-analysis/lib/review.mjs` | [18](../tasks/18-archify-evidence.md) |
| 新增 | `modules/code-analysis/lib/snapshot.mjs` | `— / d0b642d58` | 无 | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/task.mjs` | `86305dbe3 / a55bf0994` | `zh-archify/modules/code-analysis/lib/task.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/verification-context.mjs` | `5f853fc59 / 7fee6ef26` | `zh-archify/modules/code-analysis/lib/verification-context.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/lib/verification-history.mjs` | `8bed136df / eeb2ee133` | `zh-archify/modules/code-analysis/lib/verification-history.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/overlay/atlas.mjs` | `9ec5d1d94 / a4068b110` | `zh-archify/modules/code-analysis/overlay/atlas.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/overlay/client/overlay.js` | `56f26494c / a58eb8331` | `zh-archify/modules/code-analysis/overlay/client/overlay.js` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/overlay/i18n.mjs` | `baf72c29d / 0013e93fb` | `zh-archify/modules/code-analysis/overlay/i18n.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/overlay/inject.mjs` | `eb84dac70 / 99ed63d15` | `zh-archify/modules/code-analysis/overlay/inject.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/overlay/page.mjs` | `d1e953ef1 / 1b18fc2e6` | `zh-archify/modules/code-analysis/overlay/page.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/README.md` | `6f622d7ff / a68ccab44` | `zh-archify/modules/code-analysis/README.md` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/schemas/semantics.mjs` | `c4441960a / 831471cd8` | `zh-archify/modules/code-analysis/schemas/semantics.mjs` | [18](../tasks/18-archify-evidence.md) |
| 新增 | `modules/code-analysis/test/adapter-inventory.test.mjs` | `— / fc12d8e20` | 无 | [18](../tasks/18-archify-evidence.md) |
| 新增 | `modules/code-analysis/test/artifact-binding.test.mjs` | `— / 709bfada0` | 无 | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/atlas.test.mjs` | `4b3f4bcfd / 675c0753a` | `zh-archify/modules/code-analysis/test/atlas.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/calls.test.mjs` | `df7b04561 / 10d926cda` | `zh-archify/modules/code-analysis/test/calls.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/check-coverage.test.mjs` | `54f5cf1a7 / 720e32bb5` | `zh-archify/modules/code-analysis/test/check-coverage.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/comparability.test.mjs` | `3996b2279 / cc615633a` | `zh-archify/modules/code-analysis/test/comparability.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/duplicate-evidence.test.mjs` | `28dbba208 / 799c6aa5d` | `zh-archify/modules/code-analysis/test/duplicate-evidence.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/duplicates.test.mjs` | `a716267e4 / d79283f5e` | `zh-archify/modules/code-analysis/test/duplicates.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/evaluate.test.mjs` | `fc23b0eae / a3bdda5f2` | `zh-archify/modules/code-analysis/test/evaluate.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/external-serve-review.test.mjs` | `c42f86da4 / 4c02a66da` | `zh-archify/modules/code-analysis/test/external-serve-review.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/external-task.test.mjs` | `4661d8a0d / c68a5c5ff` | `zh-archify/modules/code-analysis/test/external-task.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/external-workflow.test.mjs` | `9ad388d93 / 991ffc317` | `zh-archify/modules/code-analysis/test/external-workflow.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/extract-self.test.mjs` | `ff23b5849 / 86f28af46` | `zh-archify/modules/code-analysis/test/extract-self.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/graphs.test.mjs` | `5cc54c160 / b9e595a8d` | `zh-archify/modules/code-analysis/test/graphs.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/import-semantics.test.mjs` | `493beca91 / 12dfe9c1e` | `zh-archify/modules/code-analysis/test/import-semantics.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/module-summary.test.mjs` | `2b23e5b39 / 595f216a7` | `zh-archify/modules/code-analysis/test/module-summary.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/overlay.test.mjs` | `f983c868d / 567874192` | `zh-archify/modules/code-analysis/test/overlay.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/question-incoming.test.mjs` | `48a867dec / 69767717a` | `zh-archify/modules/code-analysis/test/question-incoming.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 新增 | `modules/code-analysis/test/source-range.test.mjs` | `— / 7376b0113` | 无 | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/ts-snapshot.test.mjs` | `d59567f0d / d9e848e43` | `zh-archify/modules/code-analysis/test/ts-snapshot.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/verification.test.mjs` | `9e7bb5fda / c610d8f3f` | `zh-archify/modules/code-analysis/test/verification.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `modules/code-analysis/test/workbench.test.mjs` | `fa906d20f / c97699ec2` | `zh-archify/modules/code-analysis/test/workbench.test.mjs` | [18](../tasks/18-archify-evidence.md) |
| 修改 | `package-lock.json` | `108dfc18f / e079983ab` | `zh-archify/package-lock.json` | [21](../tasks/21-archify-package.md) |
| 修改 | `package.json` | `6992a85b2 / 1e496ed5f` | `zh-archify/package.json` | [21](../tasks/21-archify-package.md) |
| 修改 | `pr/attach-common.mjs` | `01d407470 / 21305b1d8` | `zh-archify/pr/attach-common.mjs` | [17](../tasks/17-archify-delivery.md) |
| 修改 | `pr/attach-gitlab.mjs` | `0139364f5 / 835e174f5` | `zh-archify/pr/attach-gitlab.mjs` | [17](../tasks/17-archify-delivery.md) |
| 修改 | `pr/attach.mjs` | `16cd6baf4 / 519560442` | `zh-archify/pr/attach.mjs` | [17](../tasks/17-archify-delivery.md) |
| 修改 | `pr/build.mjs` | `acf286bd6 / 2785c46f0` | `zh-archify/pr/build.mjs` | [17](../tasks/17-archify-delivery.md) |
| 修改 | `references/authoring-contract.md` | `e46aa73ed / 77f712164` | `zh-archify/references/authoring-contract.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `references/authoring-defaults.md` | `3adbe2f20 / 5a10a22ff` | `zh-archify/references/authoring-defaults.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `references/delivery-contract.md` | `080642ac3 / d4a329e60` | `zh-archify/references/delivery-contract.md` | [17](../tasks/17-archify-delivery.md) |
| 修改 | `references/explainer-authoring.md` | `5b6308e6c / 5b8dc3832` | `zh-archify/references/explainer-authoring.md` | [20](../tasks/20-archify-viewer.md) |
| 新增 | `renderers/architecture/architecture-boundaries.mjs` | `— / 2313adfb7` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-compiler.mjs` | `— / 5fc64db03` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-composition.mjs` | `— / ba41e989c` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-output.mjs` | `— / 832da0bd9` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-placement.mjs` | `— / 47e9b04df` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-repairs.mjs` | `— / 48f63b304` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-route-refinement.mjs` | `— / 01b060ba0` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/architecture-validation.mjs` | `— / 3b31cc926` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/automatic-placement-candidates.mjs` | `da143fe59 / 28d2f7f81` | `zh-archify/renderers/architecture/automatic-placement-candidates.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/automatic-placement.mjs` | `9fe67bd80 / 40666dcba` | `zh-archify/renderers/architecture/automatic-placement.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/crossed-leaf-placement.mjs` | `fa8c7296b / c92d6d0af` | `zh-archify/renderers/architecture/crossed-leaf-placement.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/frame-attachment-placement.mjs` | `fc94dd322 / c45ecbc5a` | `zh-archify/renderers/architecture/frame-attachment-placement.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/frame-lane-placement.mjs` | `5dbfd9a96 / 8d67d5dbf` | `zh-archify/renderers/architecture/frame-lane-placement.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/grid.mjs` | `807a1b860 / dd2833a9d` | `zh-archify/renderers/architecture/grid.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/junction-placement.mjs` | `ea158d6b5 / 3d2dc4eda` | `zh-archify/renderers/architecture/junction-placement.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/render-architecture.mjs` | `91e2699a0 / b7afeb91e` | `zh-archify/renderers/architecture/render-architecture.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/routing-finished.mjs` | `— / 62387d356` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/routing-geometry.mjs` | `— / b60c26cc5` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/routing-readability.mjs` | `— / f8ec139b3` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/architecture/routing.mjs` | `fbc019fdb / 7fbf3a89e` | `zh-archify/renderers/architecture/routing.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/architecture/structured-subtree-candidates.mjs` | `— / a6d66506a` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/class/README.md` | `efaea675a / 0a2ea2d07` | `zh-archify/renderers/class/README.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/class/render-class.mjs` | `f6e8ba6a4 / 8a65c66dc` | `zh-archify/renderers/class/render-class.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/dataflow/dataflow-compiler.mjs` | `63d005d7a / e95a256fa` | `zh-archify/renderers/dataflow/dataflow-compiler.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-labels.mjs` | `— / 779638134` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-layout.mjs` | `— / 5f3eb119e` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-proposals.mjs` | `— / a2293f8a1` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-repairs.mjs` | `— / 84f5928c2` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-routing.mjs` | `— / d36ee7b92` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-svg.mjs` | `— / e7d5908ae` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/dataflow-validation.mjs` | `— / 46cf86143` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/dataflow/joint-label-routing.mjs` | `1954204aa / d0ab55023` | `zh-archify/renderers/dataflow/joint-label-routing.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/dataflow/README.md` | `6388fcbbb / d050f4cf8` | `zh-archify/renderers/dataflow/README.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/dataflow/render-dataflow.mjs` | `d3973642f / 93349f6d1` | `zh-archify/renderers/dataflow/render-dataflow.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/dataflow/stage-rows.mjs` | `— / f92bc78eb` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/erd/erd-layout.mjs` | `— / 7235755e1` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/erd/erd-routing.mjs` | `— / bd5b5f6eb` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/erd/erd-svg.mjs` | `— / a5927efea` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/erd/erd-validation.mjs` | `— / 48c8c72ec` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/erd/render-erd.mjs` | `7b0d80528 / 4d5a05579` | `zh-archify/renderers/erd/render-erd.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/explainer/render-explainer.mjs` | `c83ace5f6 / 9ce1e5fed` | `zh-archify/renderers/explainer/render-explainer.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/lifecycle/render-lifecycle.mjs` | `f87c1e944 / c43da0208` | `zh-archify/renderers/lifecycle/render-lifecycle.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/sequence/render-sequence.mjs` | `74ec6ceff / 3100f83d7` | `zh-archify/renderers/sequence/render-sequence.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/arrowhead.mjs` | `de4b282fa / 66c67c63f` | `zh-archify/renderers/shared/arrowhead.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/atomic-output.md` | `67aac906b / 133ea02e0` | `zh-archify/renderers/shared/atomic-output.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/automatic-labels.mjs` | `899577a97 / 2b54964d6` | `zh-archify/renderers/shared/automatic-labels.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/brand-marks.mjs` | `671def2f3 / 7a5d2aa54` | `zh-archify/renderers/shared/brand-marks.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/cli.mjs` | `b0fae1df6 / 5050ed8e4` | `zh-archify/renderers/shared/cli.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/desktop-readability.mjs` | `d4d1d0ec5 / 2348a088a` | `zh-archify/renderers/shared/desktop-readability.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/diagnostics.mjs` | `9fbd25d55 / 098726d60` | `zh-archify/renderers/shared/diagnostics.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/diagram-semantics.mjs` | `— / 522238083` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/engineering-profiles.mjs` | `76e3166aa / 34113817d` | `zh-archify/renderers/shared/engineering-profiles.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/generated-validators.mjs` | `68f42b6ca / 151ecfe17` | `zh-archify/renderers/shared/generated-validators.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/geometry.mjs` | `011fd64b5 / 0a4a54e2f` | `zh-archify/renderers/shared/geometry.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/i18n.mjs` | `6eee0b506 / e657b84b9` | `zh-archify/renderers/shared/i18n.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/layout-report.mjs` | `ffaaa5701 / aa4bc3f97` | `zh-archify/renderers/shared/layout-report.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/legend.mjs` | `13bf15e9e / 60df57e34` | `zh-archify/renderers/shared/legend.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/node-collections.mjs` | `— / 4595409e9` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/reference-repair.mjs` | `— / e9263c9f4` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/repair-text.mjs` | `— / 7c99832dc` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/repository-evidence.mjs` | `9f9533b4a / 1b13993e0` | `zh-archify/renderers/shared/repository-evidence.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/route-crossings.mjs` | `6131a8d98 / 63f71a16b` | `zh-archify/renderers/shared/route-crossings.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/route-proposal-clearance.mjs` | `— / bf6068370` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/route-quality.mjs` | `01f585f7c / ae5e61cf4` | `zh-archify/renderers/shared/route-quality.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/spatial-grid.mjs` | `d2eb43961 / b88fc7d1f` | `zh-archify/renderers/shared/spatial-grid.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/svg-bake.mjs` | `2600c7a93 / d5e264013` | `zh-archify/renderers/shared/svg-bake.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/svg-export.mjs` | `13f4cb2db / f88c05afd` | `zh-archify/renderers/shared/svg-export.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/svg-path-analysis.mjs` | `359d47d60 / e7c5bc2b8` | `zh-archify/renderers/shared/svg-path-analysis.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/svg-semantics.mjs` | `— / 4c815ac2f` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/shared/svg-tags.mjs` | `— / 453f706c3` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/shared/text-fit.mjs` | `860356a4c / c046d1a57` | `zh-archify/renderers/shared/text-fit.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/timeline/render-timeline.mjs` | `30714d718 / 764119d27` | `zh-archify/renderers/timeline/render-timeline.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/tree/render-tree.mjs` | `cf24bb994 / 29d819b69` | `zh-archify/renderers/tree/render-tree.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/waterfall/render-waterfall.mjs` | `3b0065b7d / 71f11e540` | `zh-archify/renderers/waterfall/render-waterfall.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/workflow/README.md` | `1701ae33e / d5cfe475c` | `zh-archify/renderers/workflow/README.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/workflow/render-workflow.mjs` | `7f997c062 / 1398299bd` | `zh-archify/renderers/workflow/render-workflow.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/workflow/workflow-compiler.mjs` | `71fb923c6 / 673ce2348` | `zh-archify/renderers/workflow/workflow-compiler.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/workflow/workflow-layout.mjs` | `— / 8069cec8a` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/workflow/workflow-pins.mjs` | `— / ff7e02537` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `renderers/workflow/workflow-placement-repair.mjs` | `ff43b50d0 / 099cd7d9d` | `zh-archify/renderers/workflow/workflow-placement-repair.mjs` | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/workflow/workflow-route-candidates.mjs` | `— / 63c2d65f2` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/workflow/workflow-routing.mjs` | `— / 28dcb4005` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/workflow/workflow-svg.mjs` | `— / 689bd4a19` | 无 | [19](../tasks/19-archify-render.md) |
| 新增 | `renderers/workflow/workflow-validation.mjs` | `— / 2e27b360c` | 无 | [19](../tasks/19-archify-render.md) |
| 修改 | `schemas/dataflow.schema.json` | `5f8438fe9 / 7a1afb283` | `zh-archify/schemas/dataflow.schema.json` | [19](../tasks/19-archify-render.md) |
| 修改 | `schemas/README.md` | `8605e3440 / 003f3f1bf` | `zh-archify/schemas/README.md` | [19](../tasks/19-archify-render.md) |
| 修改 | `scripts/check-render-output.mjs` | `304228b7d / 50d5afd15` | `zh-archify/scripts/check-render-output.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `scripts/update-contract.mjs` | `b35d0f8d6 / deb45b5c3` | `zh-archify/scripts/update-contract.mjs` | [21](../tasks/21-archify-package.md) |
| 修改 | `skill-release.json` | `70c030627 / 1969385a2` | `zh-archify/skill-release.json` | [21](../tasks/21-archify-package.md) |
| 修改 | `SKILL.md` | `9053729e9 / 614676316` | `zh-archify/SKILL.md` | [20](../tasks/20-archify-viewer.md) |
| 修改 | `story/choreography-plan.mjs` | `ffe8fdee5 / 77dc9aee7` | `zh-archify/story/choreography-plan.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `story/cli.mjs` | `f7664604a / 465723189` | `zh-archify/story/cli.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `story/output.mjs` | `df24dd6a6 / 787017524` | `zh-archify/story/output.mjs` | [19](../tasks/19-archify-render.md) |
| 修改 | `story/tool.mjs` | `3df675ef2 / 8130c29dd` | `zh-archify/story/tool.mjs` | [19](../tasks/19-archify-render.md) |

## modern-web-guidance（22）

| 事件 | 来源路径 | 旧 / 新 blob | 原运行文件 | 票 |
| --- | --- | --- | --- | --- |
| 修改 | `modern-web-guidance/guides/forms/autofill-payment-form.md` | `7bbb76695 / 739d31141` | `zh-modern-web-guidance/guides/forms/autofill-payment-form.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/forms/custom-select-picker-layouts.md` | `324bec62e / 12cdcaf65` | `zh-modern-web-guidance/guides/forms/custom-select-picker-layouts.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/html/shadow-dom.md` | `5fd05d4ec / cf902f839` | `zh-modern-web-guidance/guides/html/shadow-dom.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/performance/out-of-order-html-streaming.md` | `b89e1a9b8 / 7a7a714a8` | `zh-modern-web-guidance/guides/performance/out-of-order-html-streaming.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/pwa/install-web-app.md` | `e99d14f97 / 68aefd1a7` | `zh-modern-web-guidance/guides/pwa/install-web-app.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/security/sanitize-untrusted-html.md` | `a1a051bbe / b5160da51` | `zh-modern-web-guidance/guides/security/sanitize-untrusted-html.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-atoms/component-specific-light-dark-theme.md` | `0b7c41317 / 94c518c2a` | `zh-modern-web-guidance/guides/ui-atoms/component-specific-light-dark-theme.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-atoms/single-line-overflow.md` | `07f04ceaa / 3b000e5ef` | `zh-modern-web-guidance/guides/ui-atoms/single-line-overflow.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-behaviors/2d-panning.md` | `88a5fddf8 / ff9143d69` | `zh-modern-web-guidance/guides/ui-behaviors/2d-panning.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-behaviors/anchor-positioning-tab-underline.md` | `640a84376 / 9db25f047` | `zh-modern-web-guidance/guides/ui-behaviors/anchor-positioning-tab-underline.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-components/context-menu.md` | `ecc06d9ec / 412e5924c` | `zh-modern-web-guidance/guides/ui-components/context-menu.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-components/hovercard.md` | `7bb8e2fa8 / 543ee4727` | `zh-modern-web-guidance/guides/ui-components/hovercard.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/ui-components/menu.md` | `11b9561ea / bdac0a278` | `zh-modern-web-guidance/guides/ui-components/menu.md` | [15](../tasks/15-web.md) |
| 新增 | `modern-web-guidance/guides/ui-components/skeleton.md` | `— / acd47658b` | 无 | [15](../tasks/15-web.md) |
| 移动 | `modern-web-guidance/guides/ui-behaviors/interest-triggered-tooltips.md` → `modern-web-guidance/guides/ui-components/tooltip.md` | `75772e615 / 75772e615` | `zh-modern-web-guidance/guides/ui-behaviors/interest-triggered-tooltips.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/user-experience/form-factor-adaptation.md` | `bdf54c461 / 185e1bb02` | `zh-modern-web-guidance/guides/user-experience/form-factor-adaptation.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/user-experience/natural-interactions.md` | `52b66b65c / e52b86c30` | `zh-modern-web-guidance/guides/user-experience/natural-interactions.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/visual-design/contrast-color.md` | `f58f80b0b / c17af71fb` | `zh-modern-web-guidance/guides/visual-design/contrast-color.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/visual-design/dark-mode.md` | `00627982c / 807713b63` | `zh-modern-web-guidance/guides/visual-design/dark-mode.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/visual-design/equal-width-text-lines.md` | `8ac422997 / d9776eed9` | `zh-modern-web-guidance/guides/visual-design/equal-width-text-lines.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/guides/visual-design/improve-text-layout-and-legibility.md` | `5d259bcf1 / 2d3737f66` | `zh-modern-web-guidance/guides/visual-design/improve-text-layout-and-legibility.md` | [15](../tasks/15-web.md) |
| 修改 | `modern-web-guidance/SKILL.md` | `9eaafc0ad / 17be89da2` | `zh-modern-web-guidance/SKILL.md` | [15](../tasks/15-web.md) |

## dashboard-design-skill（9）

| 事件 | 来源路径 | 旧 / 新 blob | 原运行文件 | 票 |
| --- | --- | --- | --- | --- |
| 修改 | `references/components.md` | `a42e09196 / be4253da6` | `zh-dashboard-design/references/components.md` | [16](../tasks/16-dashboard.md) |
| 修改 | `references/inspiration.md` | `537dbbd7a / 70805c443` | `zh-dashboard-design/references/inspiration.md` | [16](../tasks/16-dashboard.md) |
| 新增 | `references/motion.md` | `— / ed06ee793` | 无 | [16](../tasks/16-dashboard.md) |
| 修改 | `references/playbooks.md` | `9d965470d / 6c6b260b0` | `zh-dashboard-design/references/playbooks.md` | [16](../tasks/16-dashboard.md) |
| 修改 | `references/qa.md` | `41bbf9847 / 6a9ddd086` | `zh-dashboard-design/references/qa.md` | [16](../tasks/16-dashboard.md) |
| 修改 | `references/snippets.md` | `8c2091d32 / 5d7fed5e0` | `zh-dashboard-design/references/snippets.md` | [16](../tasks/16-dashboard.md) |
| 修改 | `references/sources.md` | `a82a37faa / 3fbe92d7a` | `zh-dashboard-design/references/sources.md` | [16](../tasks/16-dashboard.md) |
| 修改 | `references/swiftui.md` | `da413f9e4 / afe50ce76` | `zh-dashboard-design/references/swiftui.md` | [16](../tasks/16-dashboard.md) |
| 修改 | `SKILL.md` | `9d2802348 / b491fecc8` | `zh-dashboard-design/SKILL.md` | [16](../tasks/16-dashboard.md) |

## 本轮之前的 28 行待核依据

26 行原本没有核对标识，2 行已有标识落后。本轮没有新的来源对象覆盖这 28 行。表中“未登记”只说明依据缺失，不能断言方法未采用或已经失效。

| 来源路径 | 已核 / 当前 blob | 原运行文件 | 票 |
| --- | --- | --- | --- |
| `mattpocock-skills/engineering/domain-modeling/ADR-FORMAT.md` | `d7e61f30a / 274ca5e7f` | `dev/dev-archive/references/decision-format.md` | [25](../tasks/25-knowledge.md) |
| `mattpocock-skills/in-progress/chief-of-staff/SKILL.md` | `22f0b6626 / d823bf869` | `home/home-workflow/references/coordination.md`、`home/home-knowledge/references/knowledge-method.md`、`home/home-history/references/history-method.md` | [08](../tasks/08-handoff.md) |
| `deepseek-harness/dsh-archive-agent-notes/SKILL.md` | `未登记 / 6052cbf1f` | `dev/dev-archive/references/archive-method.md` | [25](../tasks/25-knowledge.md) |
| `deepseek-harness/dsh-prose-standard/SKILL.md` | `未登记 / df4a4d854` | `dev/dev-archive/references/writing-guide.md` | [25](../tasks/25-knowledge.md) |
| `speculo/skills-hub/system/clash-client-profile/SKILL.md` | `未登记 / ed0119f8e` | `system/system-clash-proxy-config/SKILL.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/clash-client-profile/references/clash-verge.md` | `未登记 / cc81e6e47` | `system/system-clash-proxy-config/references/clash-verge.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/clash-client-profile/references/dns-workflow.md` | `未登记 / be76ed292` | `system/system-clash-proxy-config/references/dns-workflow.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/clash-client-profile/references/flclash.md` | `未登记 / 38ede2101` | `system/system-clash-proxy-config/references/flclash.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/clash-client-profile/references/network-performance.md` | `未登记 / b05e64f41` | `system/system-clash-proxy-config/references/network-performance.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/clash-client-profile/references/sources.md` | `未登记 / c891af52b` | `system/system-clash-proxy-config/references/dns-misconceptions.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/clash-client-profile/references/troubleshooting.md` | `未登记 / c84798acb` | `system/system-clash-proxy-config/references/troubleshooting.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/linux-dev-disk-cleanup/SKILL.md` | `未登记 / 46fc4a758` | `system/system-cleanup/references/linux-cleanup-policy.md` | [22](../tasks/22-volumes.md) |
| `speculo/skills-hub/system/linux-dev-disk-cleanup/references/linux-cleanup-workflow.md` | `未登记 / 26038d7e9` | `system/system-cleanup/references/linux-cleanup-workflow.md` | [22](../tasks/22-volumes.md) |
| `speculo/skills-hub/system/proxy-region-locale/SKILL.md` | `未登记 / 2d3adc567` | `system/system-clash-proxy-config/references/locale-workflow.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/proxy-region-locale/references/linux.md` | `未登记 / dcdef0e3d` | `system/system-clash-proxy-config/references/locale-linux.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/proxy-region-locale/references/macos.md` | `未登记 / 3042a2ef3` | `system/system-clash-proxy-config/references/locale-macos.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/proxy-region-locale/references/windows.md` | `未登记 / a030ebbb2` | `system/system-clash-proxy-config/references/locale-windows.md` | [23](../tasks/23-locale.md) |
| `speculo/skills-hub/system/system-health-audit/SKILL.md` | `未登记 / 1bd3a5e7e` | `system/system-inspect/references/health-audit.md` | [22](../tasks/22-volumes.md) |
| `speculo/skills-hub/system/system-health-audit/references/platforms.md` | `未登记 / 261db44e7` | `system/system-inspect/references/platform-audit.md` | [22](../tasks/22-volumes.md) |
| `speculo/skills-hub/system/windows-dev-disk-cleanup/SKILL.md` | `未登记 / fe196696b` | `system/system-cleanup/references/windows-cleanup-policy.md` | [22](../tasks/22-volumes.md) |
| `speculo/skills-hub/system/windows-dev-disk-cleanup/references/windows-cleanup-workflow.md` | `未登记 / d1edc045f` | `system/system-cleanup/references/windows-cleanup-workflow.md` | [22](../tasks/22-volumes.md) |
| `speculo/template/references/memory.md` | `未登记 / 122f956c4` | `dev/dev-archive/references/consolidation.md`、`dev/dev-archive/references/retention-criteria.md` | [25](../tasks/25-knowledge.md) |
| `speculo/template/workflows/specdev/references/operations.md` | `未登记 / ab5667d9e` | `ops/ops-deploy/assets/host.md`、`ops/ops-deploy/references/project-deployment.md` | [24](../tasks/24-deploy.md) |
| `speculo/template/workflows/specdev/specdev-a-archive-and-consolidate/SKILL.md` | `未登记 / f48deb818` | `dev/dev-archive/references/consolidation.md`、`dev/dev-archive/references/retention-criteria.md` | [25](../tasks/25-knowledge.md) |
| `speculo/template/workflows/specdev/specdev-d-project-deploy/SKILL.md` | `未登记 / 0d778a0e0` | `ops/ops-deploy/references/project-deployment.md` | [24](../tasks/24-deploy.md) |
| `speculo/template/workflows/specdev/specdev-h-host-manage/SKILL.md` | `未登记 / 6e2766580` | `ops/ops-deploy/assets/host.md` | [24](../tasks/24-deploy.md) |
| `speculo/template/workflows/specdev/specdev-l-learn/SKILL.md` | `未登记 / 99456385e` | `dev/dev-learn/references/learning-workflow.md`、`dev/dev-learn/references/lesson-format.md` | [25](../tasks/25-knowledge.md) |
| `speculo/template/workflows/specdev/specdev-t-tickets/SKILL.md` | `未登记 / ad08a69af` | `dev/dev-plan/references/plan-template.md`、`dev/dev-plan/references/plan-review.md`、`dev/dev-plan/references/local-work-records.md` | [09](../tasks/09-prototype.md) |
