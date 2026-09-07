# 情景化最佳实践手册（入口）

> 用途：**遇到同类事情时，直接按对应情景执行**——不再从零想方案，不翻平台文档。
> 用法三步：① 按「触发信号」关键词找到情景 → ② 照「遵循最佳实践」清单执行 → ③ 做完发现缺能力/有更好做法，按 new-capability 情景回填本库。

## 情景索引

| 情景 | 触发信号（关键词） | 核心动作 | 文档 |
|---|---|---|---|
| 新建仓库 | 初始化 / 新建仓库 / 仓库尚未初始化 / 从零开始 / 继承模板 | 继承模板 + 声明头 + 首跑流水线全绿 | scenarios/new-repo.md |
| 新任务 | 新需求 / 新 Issue / 帮我做… | 落 Issue → 秘书登记 → 路由 → 接力卡 | scenarios/new-task.md |
| 需要评审 | PR 创建更新 / 高危路径变更 / 评审一下 | 自动门禁 → 分配评审 → 结论灌状态 → 放行/打回 | scenarios/review.md |
| 批量构建测试 | 一批任务 / 多个测试 / 批量 / 汇总构建 | 批量汇总 → 一次构建测试 → 每测试后单独关闭 | scenarios/batch.md |
| 跨仓库协作 | 跨仓库 / 新仓库加入协作 / 引用别仓能力 | 登记 → 限时限地限权授权 → 接力卡跨界 → 收尾回写 | scenarios/cross-repo.md |
| 任务卡住 | 无人接 / 超时 / 坐标系卡住 / 断点 | 查队列 → 查注册表 → 断点留痕 → 逐级升级 | scenarios/stuck-task.md |
| 上游升级 | 升级 / 新版本 / 上游发布 / 迁移 | 分层迭代 → smoke-test 全绿 → 失败回退 | scenarios/upgrade.md |
| 沉淀新能力 | 重复劳动 / 又要重造一遍 / 路由未命中 / 新行业 | generic 兜底 → 上提主干或领域包 → 端到端验证 landed | scenarios/new-capability.md |
| 人类拍板 | 需要决策 / 规则冲突 / 高危取舍 / 审批 | 决策进 inbox → 人类拍板落库 → 回写接力卡 | scenarios/human-decision.md |
| 密钥授权 | 令牌 / 凭据 / 密钥 / 高敏数据 | 凭据服务 + 审批 → 限时限地限权 → 异常吊销 | scenarios/secret.md |

## 配套参考

- 平台能力参考（CNB showcase 能力 → 落地映射）：cnb-showcase.md
- 能力规范：docs/capabilities/（review-mechanism / batch-build-test / secretary-team / cross-repo-collab）
- 迭代纪律：docs/iteration/iteration-model.md
- 门禁：docs/gates/gates.md

## 维护规则

- 新情景 = 新增文件 `scenarios/<name>.md`（含触发信号段）→ 本表加一行 → validate.mjs 收录 → PR → 评审门禁 → CHANGELOG；
- 禁止改写既有情景去适配新情况（新增代替修改）；
- 情景文档只写「事到临头怎么做」，平台细节指向 cnb-showcase.md / 能力规范，不重复维护。
