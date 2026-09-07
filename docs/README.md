# 文档索引

## 能力规范（capabilities/）
| 文档 | 内容 |
|---|---|
| review-mechanism.md | 自动触发评审机制：触发条件、评审流、门禁状态、超时升级、闭环 |
| batch-build-test.md | 批量汇总构建与测试：等待窗口、一次性构建、汇总报告、每测试后单独关闭 |
| secretary-team.md | 秘书团：折叠层、主动汇报、人类 inbox、指令卡、互斥锁 |
| cross-repo-collab.md | 跨仓库协作开启规范：登记、授权、接力卡跨界、门禁互通 |
| local-cloud-build-split.md | 本地↔云端构建分流：runner.namespace+tags 调度、自托管接入、与基础镜像配合 |
| change-aware-test.md | ★ 通用变更感知测试：无变动不重复全量（指纹缓存）、只跑受影响测试（自动依赖推断）、公交攒批 |
| bridgehead-inherit.md | 跨仓库「桥头堡」继承与调用链：depends_on + 三档调用（引用/脚本/cnb-kit CLI），从可复制升级为可调用 |

## 基建资产
| 路径 | 内容 |
|---|---|
| image/Dockerfile | ★ 可迭代基础镜像（Node 20 + pnpm + git/curl/jq），新仓库起步即用 |
| image/README.md | 基础镜像使用文档（docker.build / 制品库引用两种方式） |
| package.json + bin/cnb-kit.mjs | ★ 桥头堡可消费组件：cnb-kit CLI（trigger/validate/verify）跨仓库可调用 |

## 参考与治理
| 文档 | 内容 |
|---|---|
| function-index.md | ★ 功能索引页：以功能索引（触发词/怎么做/产物/验证/位置），三步用法 | 
| best-practices/README.md | 情景化最佳实践手册：遇事按 触发信号 → 步骤 → 产物 执行（入口） |
| best-practices/scenarios/ | 10 个情景文档（新建仓库/新任务/评审/批量/跨仓/卡住/升级/沉淀/拍板/密钥） |
| best-practices/cnb-showcase.md | CNB showcase 能力摘录 → 本地落地映射（带真实链接） |
| iteration/iteration-model.md | 迭代模型：L0–L4 分层、新增代替修改、smoke-test 门禁 |
| gates/gates.md | 通用门禁组：门禁清单、状态机、灌入方式 |

## 模板与脚本
| 路径 | 用途 |
|---|---|
| templates/README.template.md | 新仓库 README 模板（声明头 + 定位 + 能力清单） |
| templates/.cnb.yml | 新仓库通用流水线模板（基础镜像 + 批量构建测试） |
| templates/ISSUE_TEMPLATE.md | Issue 声明头模板（module/version/type/target/depends_on） |
| .cnb/ISSUE_TEMPLATE/1-general.md | CNB 官方约定目录的 Issue 模板（Markdown 格式） |
| registry/function-index.json | ★ 功能索引数据库（机器可读事实源：功能/触发词/位置/验证） |
| registry/triggers.json | ★ 条件触发规则库（规则：keywords → action → verify） |
| scripts/trigger-match.mjs | ★ 条件触发引擎：任意输入 → 命中规则/兜底 |
| scripts/verify.mjs | ★ 行为验收器：断言+证据，做了≠通过 |
| scripts/validate.mjs | 本仓库骨架批量校验（依赖零安装） |
| scripts/batch-test-summary.ps1 | 批量测试结果汇总 + 逐项关闭标记示例 |
| scripts/change-aware-test.sh + scripts/ca-plan.mjs | ★ 通用变更感知测试基建（复制即用：防重复全量 + 增量选择 + 公交攒批） |
| templates/change-aware-test/ | 供新仓库一键复制的变更感知测试模板（外壳+内核+配置示例） |
