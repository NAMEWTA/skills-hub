# 用结账和用户读取练习行为测试

通用判断由 `dev-guardrails` 维护。这里从一项公开承诺开始，每轮只验证一个逻辑行为。替换外部系统时按[测试替身](test-doubles.md)选观察边界。

## 好测试

**集成式**：通过真实接口测试，而不是模拟内部部件。

```typescript
// 好：测试可观察行为
test("用户可以用有效购物车结账", async () => {
  const cart = createCart();
  cart.add(product);
  const result = await checkout(cart, paymentMethod);
  expect(result.status).toBe("confirmed");
});
```

仅断言成功返回码往往无法捕获重复或遗漏的外部副作用。优先从授权沙箱或真实隔离存储读回最终业务记录；若暂时无法安全接入，最小边界替身只能证明本侧发出的请求次数与载荷，不能据此断言外部最终状态，待沙箱可用后用原场景补验。

1. 红。从沙箱或隔离存储读回实际产生的外部副作用记录，确认漏执行、错值或重复执行均会稳定触发失败。
2. 绿。完成最小实现使预期副作用恰好发生一次，并用非法或空输入确认零副作用。
3. 重构。改名或拆开内部辅助函数，保留相同输入和公开断言；若此时失败，检查测试是否耦合了私有调用顺序。

## 坏测试

**实现细节测试**：与内部结构耦合。

```typescript
// 坏：测试实现细节
test("checkout 调用 paymentService.process", async () => {
  const mockPayment = jest.mock(paymentService);
  await checkout(cart, payment);
  expect(mockPayment.process).toHaveBeenCalledWith(cart.total);
});
```

警示信号：

- 模拟内部协作者
- 测试私有方法
- 对没有外部契约的私有调用次数或顺序作断言
- 行为没变，重构却让测试失败
- 测试名称描述怎样做，而不是做什么
- 通过外部手段验证，而不是使用接口

```typescript
// 坏：绕过接口验证
test("createUser 保存到数据库", async () => {
  await createUser({ name: "Alice" });
  const row = await db.query("SELECT * FROM users WHERE name = ?", ["Alice"]);
  expect(row).toBeDefined();
});

// 好：通过接口验证
test("createUser 使用户可被读取", async () => {
  const user = await createUser({ name: "Alice" });
  const retrieved = await getUser(user.id);
  expect(retrieved.name).toBe("Alice");
});
```

**同义反复测试**：期望值重述了实现，因此测试天然通过。

```typescript
// 坏：期望值采用与代码相同的计算方式重新求得
test("calculateTotal 对各行项目求和", () => {
  const items = [{ price: 10 }, { price: 5 }];
  const expected = items.reduce((sum, i) => sum + i.price, 0);
  expect(calculateTotal(items)).toBe(expected);
});

// 好：期望值是独立、已知正确的字面值
test("calculateTotal 对各行项目求和", () => {
  expect(calculateTotal([{ price: 10 }, { price: 5 }])).toBe(15);
});
```
