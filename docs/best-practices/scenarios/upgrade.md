# 情景：上游组件升级后（upgrade）

> 遇到同类事情时，按本情景执行；做完有新经验 → 走 new-capability 情景回填。

## 触发信号（遇到这些词就查这里）

- 升级
- 新版本
- 上游发布
- 迁移
- 更新依赖

## 遵循最佳实践

1. 分层判断：L0/L1 官方组件 → 保持官方版本自动迭代，不 fork 不锁死；L2 适配薄壳 → 改动最小化 + 备份；L3/L4（编排/preset/领域包）→ git + 备份 + CHANGELOG 独立演进；
2. 变更留痕：升级内容写入 CHANGELOG（新增代替修改，旧条目不删不改）；
3. smoke-test 门禁：任何上游升级后跑 smoke-test，全绿才继续用；
4. 失败回退：不绿 → 回退到最后 known-good 快照，不留半成品基线；
5. 只追加不改写：新能力新文件，旧版本并存演进。

## 产物

- smoke-test 报告（全绿证据）
- CHANGELOG 记录

## 引用

- docs/iteration/iteration-model.md
- docs/gates/gates.md
