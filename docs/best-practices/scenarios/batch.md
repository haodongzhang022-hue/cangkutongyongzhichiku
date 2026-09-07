# 情景：批量构建与测试（batch）

> 遇到同类事情时，按本情景执行；做完有新经验 → 走 new-capability 情景回填。

## 触发信号（遇到这些词就查这里）

- 一批任务
- 多个构建
- 多个测试
- 批量
- 汇总构建
- 一次构建
- 每测试后关闭

## 遵循最佳实践

1. 批量汇总：任务在等待窗口内聚集（如 5 分钟或 N 个任务），窗口到点合成一批；
2. 一次构建、一次测试：批内共享依赖安装与缓存（声明式缓存 copy-on-write），不重复下载不重复构建；
3. 汇总报告：每批输出汇总表（任务 / 结果 / 耗时 / 失败原因 / 关闭状态），机器可读（JSON）；
4. 每测试后单独关闭：passed → 立即关闭对应 Issue/接力卡（产物落盘 + 验收确认）；failed → 不关闭，修复任务写回接力卡；
5. 失败隔离：单项失败只阻塞自身及其依赖链，不拖垮批内其他任务；
6. 流水线用例：`scripts/batch-test-summary.ps1`（输入 tests.json → 汇总表 + close/retry 标记）。

## 产物

- 批汇总报告（JSON）
- close 标记（每测试后关闭依据）
- retry 卡（失败项修复任务）

## 引用

- docs/capabilities/batch-build-test.md
- .cnb.yml（本库流水线示范）
- scripts/batch-test-summary.ps1
