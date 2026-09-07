# 情景：任务卡住 / 无人接（stuck-task）

> 遇到同类事情时，按本情景执行；做完有新经验 → 走 new-capability 情景回填。

## 触发信号（遇到这些词就查这里）

- 卡住
- 无人接
- 超时
- 坐标系卡住
- 断点
- 没人响应

## 遵循最佳实践

1. 先查事实：接力卡队列（relay_list）看卡在哪一状态；注册表（roster）查该角色/会话是否在岗；
2. 断点留痕：把断点事实（卡号、卡点、尝试）写进接力卡 note / Issue，不留聊天里；
3. 找接手者：按 领域专职 → 混合角色 → generic 兜底 顺序解析，同分按 负载低 → 就近 → 声明组合 优先；
4. 升级：等待超阈值 → 上报总师/人类拍板；坐标系 decision=block 时停止合并，缺口写回；
5. 防再犯：把「为什么断」沉淀为情景改进（new-capability），减少下次同类卡点。

## 产物

- 接力卡断点留痕（note）
- 接手者已接（或已升级）

## 引用

- docs/best-practices/README.md（本手册）
- docs/capabilities/cross-repo-collab.md
- docs/iteration/iteration-model.md
