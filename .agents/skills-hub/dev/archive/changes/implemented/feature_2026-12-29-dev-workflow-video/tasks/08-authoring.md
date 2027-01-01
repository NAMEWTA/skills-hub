# 08 集中技能编写与验证规范

[用户第 5 项](../source/request.md#本轮指令) · [规格](../spec.md#2-至-11-入口与方法归属)

**交付**　技能机制归 dev-skill-authoring，表达方法归 dev-writing。

**直接依赖**　无。

## 实施边界与调用方

将 `skills/dev/dev-writing/references/skill-format.md` 中独有的调用方式、宿主发现、按需加载、触发对照与拆分规则归入 `dev-skill-authoring/references/`。建议仍用 `skill-format.md` 承接机制，和现有 `skill-authoring.md`、`authoring-a-skill.md` 去重，每个问题只留一个完整解释。

修改 `dev-writing/SKILL.md` 与 `references/agent-writing.md` 的旧链接和锚点，保留技术写作与指令层次方法。同步两包的索引、方法归属文档、`materials/mattpocock-skills/manifest.tsv`、迁移表三条受影响的目标及相关断言。保留旧来源列，必要时记录本次迁移。

## 验收

- “压缩这段给 Agent 的说明”只处理表达。“技能能点名，为什么自然语言选不中”进入编写方法，可区分发现、选择、加载与权限。
- 在精简单装和全量安装中分别检查点名、自然问法与相邻误触发。写作包可以独立完成普通文章，编写包无需读取写作包私有文件即可完成规范检查。
- 逐项对照原方法的规则、例子、反例与宿主差异，保留引用可达性，旧文件不再成为第二维护点。

## 验证入口

运行 `node --test tests/skill-composition.test.mjs tests/materials.test.mjs tests/skill-quality.test.mjs`。对照宿主发现的实际入口和原来的锚点逐条核查，记录未能实测的宿主。

[实施结果与验证边界](../evidences/08-authoring.md)
