# 07 限界上下文与接口

[任务](../tasks/07-domain.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

[领域建模](../../../../../../../../skills/dev/dev-architecture/references/domain-modeling.md)与[模块设计](../../../../../../../../skills/dev/dev-architecture/references/module-design.md)现在同时核对语言、约束、调用关系和保留测试。[访谈](../../../../../../../../skills/dev/dev-grill/references/decision-interview.md)只处理未决选择。

桌面演练一。单包内销售允许改价，履约锁定拣货数量。按转换关系拆分两个订单含义，保留调价不改变拣货数量的行为断言。演练二。计费、账本与对账在三个包内共用结算编号、币种和幂等条件，保留统一结算模型，以重放与币种冲突验收。

移除“拣货后能否改量”的来源时，隔离选择仍待核。已确认的价格规则不再询问。新证据若允许拆单，只重审数量及转换，仍可调查其余接口。上述为方法推演，未虚构业务系统或真实订单。
