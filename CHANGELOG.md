## [v0.3.0] · 2025-09-07 · 功能索引 + 条件触发 + 行为验收

- 新增功能索引数据库 registry/function-index.json（14 个功能，按功能分类：触发词/做法/产物/验证/文件与网页位置）；
- 新增条件触发规则库 registry/triggers.json（12 条规则：keywords → action.scenario → verify，含 TRG-GENERIC 兜底）；
- 新增条件触发引擎 scripts/trigger-match.mjs：任意输入文本 → 命中规则（含行动指引与验收项），未命中必须走兜底（禁止无路由硬跑）；
- 新增行为验收器 scripts/verify.mjs：**做了 ≠ 通过**——真实执行样例断言（触发引擎 4 样例/校验全绿/规则库与索引 schema/.cnb.yml 三层结构/Issue 模板字段/批汇总要点），每条带证据，任一 FAIL exit 1；
- validate.mjs 重构为可复用模块（导出 runValidate），结构检查扩至 35 项；
- .cnb.yml 流水线接入 trigger-smoke（push）与 verify-behavior（pull_request 行为验收门禁）；
- 新增人类可读功能索引页 docs/function-index.md；README 增加功能索引行与「遇到事情先跑触发引擎」用法；docs 索引同步。

# Changelog

本仓库采用「新增代替修改」：升级优先新增，旧条目不删不改，全部留痕。

## [v0.2.0] · 2025-09-07 · 情景化最佳实践

- 新增情景化最佳实践手册（docs/best-practices/README.md）：遇事按 触发信号 → 步骤 → 产物 直接执行；
- 新增 10 个情景文档（docs/best-practices/scenarios/）：新建仓库 / 新任务 / 评审 / 批量构建测试 / 跨仓库协作 / 任务卡住 / 上游升级 / 沉淀新能力 / 人类拍板 / 密钥授权；
- .cnb.yml 与 templates/.cnb.yml 按官方语法手册改为 Pipeline/Stage/Job 三层结构，新增 pull_request 评审前置门禁；
- 新增 CNB 官方约定目录的 Issue 模板（.cnb/ISSUE_TEMPLATE/1-general.md）；
- scripts/validate.mjs 收录新骨架（16 → 30 项检查）并为 .cnb.yml 增加 pull_request 检查；
- README / docs 索引同步更新（能力地图增加情景手册行、目录结构更新）。

## [v0.1.0] · 2025-09-07 · 初始基线

- 建立仓库骨架：README（定位+能力地图+快速开始）、.cnb.yml 演示流水线、文档索引；
- 新增能力规范：自动触发评审机制、批量构建与测试（每测试后单独关闭）、秘书团、跨仓库协作开启规范；
- 新增 CNB showcase 最佳实践参考与落地映射（docs/best-practices/cnb-showcase.md）；
- 新增迭代模型（L0–L4 分层 / 新增代替修改 / smoke-test 门禁）与通用门禁组定义；
- 新增可复用模板（README / .cnb.yml / Issue 声明头）与辅助脚本（校验 / 批量测试汇总）。