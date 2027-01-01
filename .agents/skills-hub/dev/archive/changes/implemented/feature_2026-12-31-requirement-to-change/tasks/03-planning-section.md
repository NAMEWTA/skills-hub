# 03 让开发循环可以单独选到规划终点

交付[规格 S5](../spec.md#s5-单独选用开发循环的规划部分)。无直接前置票。[草案](../draft/development.md)与现有入口名足以验证这一节的范围。真实跨阶段交接留给三票整合。

## 实施范围

1. 先在[剧本测试](../../../../../../../../tests/playbook.test.mjs)现有隔离项目中为规划节增加一次选节预检。以[现版](../../../../../../../../skills/tools/tools-playbook/assets/examples/development.md)复现标题缺失。不要把单纯的文案、段落顺序或相同方法的引用次数写成断言。
2. 对照基线与最新正文合入草案中开头、全局约束、规划节及实施起点。保留后续审查、验证、交付和其间新增的有效要求。原“确定需求”降为规划子节，原“规划与实施”分开。实施、审查与交付为同级章节，避免被规划节预检带入。
3. 更新[剧本选择表](../../../../../../../../skills/tools/tools-playbook/SKILL.md#按需选用示例)和[工具指南](../../../../../../../../docs/usage/tools.md#四种循环)。给出按文件指定章节的请求和只读预检命令，强调选节检查本身不执行。检查[工具知识导航](../../../../../notes/subsystems/tools.md#剧本等在哪一步)与在途影响。保留四份随包示例和现有权限边界，不重写用户剧本与索引。
4. 使用现有[选节工具](../../../../../../../../skills/tools/tools-playbook/scripts/check-playbook.mjs)。只在示例内按步骤点名可选 Dev 方法，不在通用入口添加外域依赖或外域记录路径。保留旧任务绑定，不能按新标题静默切换旧执行。

## 验收

在仓库根运行下列命令。第一条检查预检和跨域边界，第二条验证拟发布的源文件，当前草案的可执行命令和结果见[现状核对](../decisions.md#实际核对了什么)。

```sh
node --test tests/playbook.test.mjs tests/persistence-roots.test.mjs
node skills/tools/tools-playbook/scripts/check-playbook.mjs --project . --skills skills/dev --file skills/tools/tools-playbook/assets/examples/development.md --section "从需求到可实施的 Change"
```

- [x] 单装时必需缺失为空，按需缺口按名称去重后与 S5 一致。仅有 `dev-intake`、`dev-spec`、`dev-plan` 时只解析这三个，其余仍为条件项。装齐后解析八个不同入口且没有实施或外部交付入口。
- [x] 整份检查仍覆盖后续步骤。“实施”只解析 `dev-build`。“审查与验证”仍解析审查、验证和诊断。预检前后项目树内容不变，未执行、未自动登记，未访问 Dev 业务目录。
- [x] 以“只预览该节”“只读规划到可实施的 Change”“按已有计划实施”分别走查。单纯预检不建任务。执行规划节时由开发方把资料和接续点写回同一 Change，回读后交付。已有实施授权无需再问启动许可。旧任务仍按绑定原文接续。

最后一项核对剧本选择、能力缺口和停止位置。新访谈及规格方法的实际效果随整体验收核实。

2026-12-31 已按[持久化更正](../source/persistence.md)完成复验。[查看实际结果和验证边界](../evidences/03-planning-section.md)。
