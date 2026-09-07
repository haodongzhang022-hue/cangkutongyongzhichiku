# 情景：需要评审（review）

> 遇到同类事情时，按本情景执行；做完有新经验 → 走 new-capability 情景回填。

## 触发信号（遇到这些词就查这里）

- PR 创建/更新
- 高危路径变更（CI/门禁/密钥/授权）
- 评审一下
- 打回
- 门禁状态

## 遵循最佳实践

1. 自动门禁先行：流水线批量构建+测试（见 batch 情景），结果灌坐标系；
2. 评审分配：按领域/角色注册表自动分配；无人接 → 走接力卡流转；
3. 评审结论：处置标签 merge / proceed / fix_bug / research / human / consult / vote；
4. 状态灌入：结论同步灌自动化坐标系（approved/rejected）；任一 rejected → block 禁止合并；
5. 闭环：全部通过 → 合并 → 关闭 Issue；打回 → 缺口写回接力卡进入修复任务；
6. 超时升级：评审超时自动升级（总师 → 人类拍板），不等不催。

## 产物

- 评审结论（含处置标签）
- 坐标系状态已更新
- 合并或打回闭环

## 引用

- docs/capabilities/review-mechanism.md
- docs/gates/gates.md
