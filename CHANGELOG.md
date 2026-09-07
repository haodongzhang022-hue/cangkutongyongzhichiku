# Changelog

本仓库采用「新增代替修改」：升级优先新增，旧条目不删不改，全部留痕。


## [v0.6.1] · 2025-09-08 · 修复 change-aware 评审 4 项缺陷

- **修复 mjs 缓存 key 漂移（P1）**：`scripts/ca-plan.mjs` 的 `--writecache` 回写由"重建一套不完整解析逻辑"改为**复用主计划 `computeKey`**（与运行路径同 key），消除目录 index 导入（`import ./sub` → `sub/index.mts`）等场景回写 key 与主计划不一致、导致缓存永不命中的问题；实测 index 兜底场景二次跑命中缓存实跑 0；
- **修复双内核未知文件兜底判定不等价（P1）**：`scripts/ca-plan.py` 移除 `in_src_root`/`looks_src` 额外收缩条件，未知非 tool/非 cfg 文件与 mjs 内核一致**一律保守全量**，杜绝 python 生态静默不跑漏测；cfg 判定正则与 mjs 对齐；
- **修复无测试仓库硬失败（P2）**：`ca-plan.mjs`/`ca-plan.py` 无测试产物时由 `exit 2`（红 pre-review）改为 `exit 0` 并输出空计划 `[]`，日志明示"仓库无测试，跳过变更感知"；硬失败留给"有测试却解析异常"场景；
- **修复模板外壳单内核落后（P2）**：`templates/change-aware-test/change-aware-test.sh` 由写死 node 单内核改为与 `scripts/` 双内核自动选核外壳一致，新仓库按模板复制即可跨 node/python 镜像用；
- `scripts/verify.mjs` 新增 4 项修复回归断言（无测试 exit 0 空计划 / 模板外壳与 scripts 对齐 / mjs 回写复用 computeKey / 双内核兜底一致），验收 21 → 25 项全 PASS。


- 新增能力规范 `docs/capabilities/change-aware-test.md`：**任何仓库都不再“无变动就重复全量测试”**——指纹缓存沿用上次结果 + 自动依赖推断只跑受影响测试 + 公交攒批一批一次跑，并给出去语言化接入示例；
- 新增 `scripts/change-aware-test.sh`（外壳）+ `scripts/ca-plan.mjs`（node 内核）+ `scripts/ca-plan.py`（python 内核）：**仓库/语言无关、复制即用**——外壳自动按 CI 镜像选内核（node 生态用 .mjs，python 生态用 .py）；自动识别测试文件（python import 与 node import/require 均可静态解析），源码变更只跑“引用它”的那批；基建/CI/工程配置（scripts/、.cnb.yml、.gitignore、锁文件、Makefile）变更不误触发全量；纯文档跳过；未知业务源码仍保守全量兜底；
- 新增 `scripts/ca-test.conf.example` 与 `templates/change-aware-test/`：提供仓库级配置模板（源码根/测试 glob/静态映射/缓存目录/解释器），供新仓库一键复制继承；
- `templates/.cnb.yml` 接入示例：PR 用 change-aware-test.sh + `cache:` 卷 + `CA_CACHE_DIR` 跨流水线复用，消除同代码重复全跑；
- `registry/triggers.json` 新增 TRG-CHANGE-AWARE 规则（关键词：增量测试/变更感知/防全量/无变动测试/公交攒批等），规则总数 14 → 15；
- `registry/function-index.json` 与 `docs/function-index.md` 新增 F-Q5「增量变更感知测试」功能条目（触发/动作/验证）；
- `scripts/verify.mjs` 新增 4 项行为断言（基建四件套齐全 / TRG-CHANGE-AWARE / F-Q5 / capability 文档要点），验收 17 → 21 项；
- README 能力地图、docs 索引、仓库结构同步（能力地图新增「增量变更感知测试」行，capabilities 与脚本资产表新增条目）。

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
