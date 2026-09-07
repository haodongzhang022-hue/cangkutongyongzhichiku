# 通用门禁组（gates.md）

> 供所有仓库复用的门禁定义。门禁状态灌入自动化坐标系（automation_coord_update），
> 合并与否以坐标系决策为准，不靠口头结论。

## 门禁清单

| 门禁 id | 名称 | 内容 | 典型执行方 |
|---|---|---|---|
| syntax | 语法检查 | lint / 格式 / 配置解析 | 流水线 |
| build | 构建 | 依赖安装 + 构建产物 | 流水线（批量汇总后一次构建） |
| unit | 单元测试 | 每模块单测通过 | 流水线（批内一次跑完） |
| integration | 集成测试 | 跨模块/跨仓库联调 | 测试角色 |
| review | 评审批准 | 评审结论 merge/proceed 才放行 | 评审角色 |
| publish | 发布 | 制品/文档发布就绪 | 交付角色 |

## 状态机

`queued → testing → passed / approved → (merge)`
任一 `rejected` → 禁止合并，缺口写回 Issue/接力卡后再走一轮；
无法映射的门禁 → `unmapped`，人工复核。

## 灌入方式

- 门禁结果落到哪，就由那一步的完成方灌状态（流水线步骤、评审步骤、交付步骤各自负责）；
- 自动派发器在投递结果时同步灌，保证坐标系始终反映真实状态。

## 合并条件（全部满足才合并）

1. 全部门禁 approved / passed；
2. 权限矩阵检查通过（automation_check_permission）；
3. 合并决策 = merge（automation_coord_decision）；
4. 产物落盘 + 验收人确认（禁止口头 done）。
