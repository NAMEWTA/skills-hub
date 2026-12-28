# Task 01：实现 `learning-tutor` 学习网与演进检测核心脚本

- 依赖：无
- 规格依据：[spec.md](../spec.md) 第 2～5 节

## 交付文件
- `skills/learning/learning-tutor/scripts/progress.mjs`
- `skills/learning/learning-tutor/scripts/network.mjs`（新增）
- `skills/learning/learning-tutor/scripts/drift.mjs`（新增）
- `skills/learning/learning-tutor/scripts/journal.mjs`

## 核心要求
1. 零第三方依赖，仅使用 Node.js 22.14+ 标准库。
2. `progress.mjs`：
   - 剥离并校验封装节点块，确保普通正文伪字段绝不触发解析；
   - 支持新类型 `研读`、`演进复核` 与新字段 `范围项`、`移出`、`验收关联`、`关联节点`、`题号`、`提示`、`核对`、`迁址`、`重测`；
   - 实施掌握度防重（同题号不重复计独立；带提示/示范/未知或已泄题号禁止计独立；`重测` 划开新旧标准但不记失误）；
   - 保留既有旧计划档只读兼容回放。
3. `network.mjs`：
   - 节点稿解析、封装与校验和验证；
   - 范围树唯一根与无环校验、`先修` 无环校验、合法业务/对照回路放行、跨节点断链/自指/未知来源报错；
   - 有效基线与锚点回放（含 `演进复核` 的 `不变`/`迁址`/`改义`/`待查`）；
   - 渲染 `nodes/<id>.md` 活页（含完整上下左右双向链接、反链、原件、有效基线、演进记录、关联能力）与目标/根 `AGENTS.md` 及 `map` 文本视图；重复重建字节一致。
4. `drift.mjs`：
   - 只读读取各活动节点最新核准基线，按 `(来源别名, 旧版本, 目标版本)` 分组用安全 `git diff --no-ext-diff --no-textconv --name-status -z -M` 计算直接命中、工作区未提交变动、依赖/先修/父子联动候选及目录锚点下未认领新增路径；
   - 非 Git、缺 `--repo` 或浅克隆缺对象时清晰列出不可比来源并返回退出码 2。
5. `journal.mjs`：
   - 提供 `status`、`map [--check]`、`drift`、`start`、`save`、`rebuild`；
   - 全路径逐段防符号链接/硬链接/越界/保留名检查；
   - `start`/`save` 仅操作当前目标并局部更新技能根 `AGENTS.md`，避免无关目标损坏阻塞当前目标保存。

## 验证
- 运行 `node --test tests/learning-tutor.test.mjs` 确认现有测试全部通过，再结合 Task 04 补全全量新单测。
