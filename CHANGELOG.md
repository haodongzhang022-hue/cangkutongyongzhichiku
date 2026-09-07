# Changelog

本仓库采用「新增代替修改」：升级优先新增，旧条目不删不改，全部留痕。

## [v0.6.0] · 2025-09-08 · 跨仓库「桥头堡」调用链（L2 基建）

- 新增「桥头堡可消费组件」`package.json` + `bin/cnb-kit.mjs`（name @cnb/base-kit），把本库引擎封装为统一 CLI：`cnb-kit trigger / validate / verify`，供其他仓库跨仓库真正『调用本库』而非复制 .mjs——引擎升级一处、全仓库随依赖同步；
- 新增能力规范 `docs/capabilities/bridgehead-inherit.md`：定义桥头堡四类可消费资产（基础镜像 / 引擎脚本 / cnb-kit CLI / 模板规范）+ 三档调用深度（档1 depends_on 引用 / 档2 node 直调引擎 / 档3 cnb-kit CLI 命令），含新仓库接入 checklist 与验收要点；
- `registry/triggers.json` 新增 TRG-BRIDGEHEAD 规则（关键词：桥头堡 / 调用本库 / cnb-kit / depends_on / 引用别仓能力 等），规则总数 14 → 15；
- `registry/function-index.json` 新增 F-B5「跨仓库桥头堡继承与调用链」功能条目（version → 0.6.0）；
- `scripts/validate.mjs` 收录新骨架（bridgehead-inherit.md + package.json + bin/cnb-kit.mjs，38 → 41 项）；
- `scripts/verify.mjs` 新增 4 项行为断言（capability 文档要点 / cnb-kit CLI 三命令真实可跑 / TRG-BRIDGEHEAD / F-B5），验收 17 → 21 项；
- README 能力地图与仓库结构、docs 索引、功能索引页同步更新（规则计数更新为 15 条）。
- fix：`scripts/verify.mjs` #16 防无限递归——verify 子命令递归拉起本脚本时经 `CNB_KIT_RECURSIVE_VERIFY` 守卫跳过 #16 自身（原实现 `run(['verify'])` 无限自递归、verify 死循环超时，实为必修阻断缺陷）；修复后 `cnb-kit validate/trigger/verify` 与 `node scripts/verify.mjs` 均正常退出。

## [v0.5.0] · 2025-09-08 · 本地↔云端构建分流（L1 基建）

- 新增能力规范 `docs/capabilities/local-cloud-build-split.md`：本地↔云端构建分流机制（self-hosted runner / 自定义构建机），覆盖 runner.namespace+tags 调度要点、自托管节点接入指引、与 L0 基础镜像配合、分流验收与留痕；
- `templates/.cnb.yml` 内嵌运行环境分流注释：默认走官方节点池，需本地可跑 / 架构强依赖时用 `runner.namespace: group` + `runner.tags` 分流到自托管节点；
- `registry/triggers.json` 新增 TRG-SELF-RUNNER 规则（12 关键词：本地构建/分流/自托管/runner/接入构建机等），规则总数 12 → 14；
- `registry/function-index.json` 新增 F-B4「本地云端构建分流」功能条目（触发/动作/验证）；
- `scripts/validate.mjs` 收录新骨架（docs/capabilities/local-cloud-build-split.md + templates 分流引用，37 → 38 项）；
- `scripts/verify.mjs` 新增 4 项行为断言（分流文档要点 / templates 分流注释 / TRG-SELF-RUNNER / F-B4），验收 13 → 17 项；
- README 能力地图与仓库结构、docs 索引、功能索引页同步更新（能力地图新增「本地↔云端构建分流」行，规则计数更新为 14 条）。

## [v0.4.0] · 2025-09-08 · 可迭代基础镜像（L0 基建）

- 新增 `image/Dockerfile`：通用可迭代基础镜像（Node 20 + pnpm + git/curl/jq/unzip + ca-certificates），新仓库不再从空仓构建；
- 新增 `image/README.md`：基础镜像使用文档（方式A docker.build 动态构建 / 方式B 制品库直接引用）；
- `.cnb.yml` 新增 `build-base-image` pipeline：`image/` 变更时自动构建并推送至本仓库 Docker 制品库（`base-node:latest`）；
- `.cnb.yml` 与 `templates/.cnb.yml` 修正为新 Schema 语法（volumes 移至 docker 下，vscode stages 补空）；
- `templates/.cnb.yml` 引用基础镜像 docker.build，新仓库复制 Dockerfile 即可秒级起步；
- `templates/README.template.md` 增加基础镜像能力勾选项与复制指引；
- `registry/triggers.json` 新增 TRG-BASE-IMAGE 规则（关键词：基础镜像/不空仓/秒级构建）；
- `registry/function-index.json` 新增 F-B3 功能条目（version → 0.4.0）；
- `scripts/validate.mjs` 收录 image/Dockerfile 与 image/README.md（35 → 37 项）；
- `scripts/verify.mjs` 新增 3 项行为断言（Dockerfile 预装 pnpm / 文档覆盖两种方式 / 流水线镜像构建任务）；
- README 能力地图新增基础镜像行 + 快速开始说明；docs 索引同步。

## [v0.3.0] · 2025-09-07 · 功能索引 + 条件触发 + 行为验收

- 新增功能索引数据库 registry/function-index.json（14 个功能，按功能分类：触发词/做法/产物/验证/文件与网页位置）；
- 新增条件触发规则库 registry/triggers.json（12 条规则：keywords → action.scenario → verify，含 TRG-GENERIC 兜底）；
- 新增条件触发引擎 scripts/trigger-match.mjs：任意输入文本 → 命中规则（含行动指引与验收项），未命中必须走兜底（禁止无路由硬跑）；
- 新增行为验收器 scripts/verify.mjs：**做了 ≠ 通过**——真实执行样例断言（触发引擎 4 样例/校验全绿/规则库与索引 schema/.cnb.yml 三层结构/Issue 模板字段/批汇总要点），每条带证据，任一 FAIL exit 1；
- validate.mjs 重构为可复用模块（导出 runValidate），结构检查扩至 35 项；
- .cnb.yml 流水线接入 trigger-smoke（push）与 verify-behavior（pull_request 行为验收门禁）；
- 新增人类可读功能索引页 docs/function-index.md；README 增加功能索引行与「遇到事情先跑触发引擎」用法；docs 索引同步。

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
