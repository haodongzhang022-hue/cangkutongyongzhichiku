# 情景：跨仓库协作（cross-repo）

> 遇到同类事情时，按本情景执行；做完有新经验 → 走 new-capability 情景回填。

## 触发信号（遇到这些词就查这里）

- 跨仓库
- 新仓库加入协作
- 引用别仓能力
- depends_on
- 跨界接力卡

## 遵循最佳实践

1. 仓库登记：身份、行业类型、能力清单、负责人写入注册表；
2. 判定继承深度：仅对齐机制 → 档1 `depends_on` 引用；要跑引擎/校验 → 档2 node 直调或档3 `cnb-kit` CLI 调用（见 docs/capabilities/bridgehead-inherit.md）；
3. 凭据与授权：发放限时 / 限地 / 限权委托令牌；密钥经凭据服务管理、不经手 AI；
4. 接力卡跨界：任务带来源仓与目标仓，五要素 + industry / architect_type / capabilities_required；
5. 门禁互通：坐标系状态跨仓库可读，依赖方按真实状态决策；
6. 依赖声明：仓库间依赖显式 depends_on，批次协作时批量汇总一次构建（见 batch 情景）；
7. 收尾：产物回写来源仓 → 接力卡 done（落盘 + 验收确认）→ 令牌回收。

## 产物

- 注册表登记
- 授权令牌（三约束）
- 跨界接力卡闭环

## 引用

- docs/capabilities/cross-repo-collab.md
- docs/best-practices/cnb-showcase.md（NPC 授权模型借鉴）
