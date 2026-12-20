# 04 意见、追溯和审核选择

按[意见票](../tasks/04-recommendations.md)核对[审查方法](../../../../../../../skills/skills-hub-upstream/references/assessment.md)和[读写器](../../../../../../../skills/skills-hub-upstream/scripts/recommendations.mjs)。保留[样表](../sample/recommendations.tsv)的 20 列及原始演示用语。用隔离副本将历史说明归为保留或待验证，回读 12 行、5 组意见，无自动实施行。

[关系测试](../../../../../../../../tests/skills-hub-recommendations.test.mjs)验证表格中的制表符、双引号、换行、多来源、拆分去向、删除、新增、移动和纯本地任务。拒绝重复关系、同号冲突、错误版本、无依据、失效映射和越界路径。选取全部可实施项或指定意见时，暂缓、保留和未核实项不自动加入。配合[交付测试](../../../../../../../../tests/skills-hub-upstream.test.mjs)验证已有决定不被重复起草覆盖，草稿未补齐、覆盖漏项、错误依赖、依赖成环以及实施后缺少同名证据可检出。

具体的精简对照见[样例 A02](../sample/guide.md#a02)。保留失败条件的反例是上游新增发布教程时，原只读任务仍需在缺少发布证据时标记未验证，不得自动部署。拆分归属按[历史场景 A03](../sample/guide.md#a03)核对文字与视频两种交付。脚本校验文件、关系和版本，方法完整性与任务语义仍由执行者复核。
