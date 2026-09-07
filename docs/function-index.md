# 功能索引（function-index.md）

> 按**功能**索引本库全部能力，不是按文件位置。机器可读事实源 = `registry/function-index.json`（含位置/验证）。
> 触发机制 = `registry/triggers.json`（条件规则库）+ `scripts/trigger-match.mjs`（触发引擎）。
> **通过标准：验证字段的 pass 条件真实达成并有证据；只做不验 = 无效**（scripts/verify.mjs 行为断言兜底）。

## 怎么用（条件触发三步）

1. **触发**：任意输入一句话（需求/变更/报错）→ `node scripts/trigger-match.mjs --text "…"` → 命中规则或 generic 兜底（禁止无路由硬跑）；
2. **执行**：按命中规则的 action.scenario 对应情景文档照做（docs/best-practices/scenarios/）；
3. **验收**：`node scripts/verify.mjs` —— 行为断言 + 证据，exit 0 才算通过；流水线同样跑（.cnb.yml pull_request 门禁）。

## 功能一览（按功能分类，含触发词与验证）

### A. 初始化与继承
| 功能 | 触发词 | 怎么做（摘要） | 产物 | 验证（通过标准） |
|---|---|---|---|---|
| F-B1 新建仓库并继承基线 | 新建仓库/初始化/cnb-init-from | git init+remote → 复制 templates/ 与 .cnb/ISSUE_TEMPLATE/ → 填声明头 → 首跑流水线全绿 | README+.cnb.yml+模板 | verify 全 PASS 且云端 pipeline green |
| F-B2 能力启用勾选 | 启用能力/能力清单 | README 能力清单勾选，落实证据一致 | 勾选状态+落实文件 | 勾选项与落实一致且有证据 |
| F-B3 **可迭代基础镜像** | 基础镜像/不空仓/秒级构建 | image/Dockerfile 定义通用环境（Node+pnpm+工具）→ 流水线 docker.build 构建→新仓库继承 | image/Dockerfile+使用文档 | Dockerfile 存在、预装 pnpm、文档齐全、流水线 docker.build 引用 |
| F-B4 **本地云端构建分流** | 本地构建/自托管/runner/接入构建机 | 自托管节点接入+打标签→ runner.namespace: group + runner.tags 分流 → 轻量走默认云端、高负载/架构强依赖走自托管，均用基础镜像 | 分流文档+runner 模板 | capability 文档齐全、templates 含分流注释、verify exit 0 |
| F-B5 **桥头堡继承与调用链** | 桥头堡/调用本库/cnb-kit/depends_on | 新仓库 depends_on 本库 → 选定调用档位（引用 / node 直调引擎 / cnb-kit CLI）→ .cnb.yml 引基础镜像或 docker.build → PR 复用本库 verify 门禁 | package.json+bin/cnb-kit.mjs+调用链文档 | cnb-kit 三命令 exit 0、capability 文档齐全、TRG-BRIDGEHEAD+F-B5 收录 |

### B. 任务全周期
| 功能 | 触发词 | 怎么做（摘要） | 产物 | 验证（通过标准） |
|---|---|---|---|---|
| F-T1 新任务落卡路由 | 新需求/新任务/新 Issue | 落 Issue→秘书登记→行业路由→接力卡五要素→门禁灌状态 | Issue+接力卡 | 卡 done + 门禁 approved + 验收人确认 |
| F-T2 秘书折叠层跟踪 | 跟踪/汇报/目标登记 | enroll 登记→定期 last_report→阻塞上报→决策进 inbox | 折叠层 JSON | 心跳未过期 + 决策已落库 |
| F-T3 任务卡住处置 | 卡住/无人接/超时 | 查队列与注册表→断点写卡→专职→混合→generic 升级 | 断点留痕 | note 记录断点且状态推进 |

### C. 质量门禁
| 功能 | 触发词 | 怎么做（摘要） | 产物 | 验证（通过标准） |
|---|---|---|---|---|
| F-Q1 自动校验（做了≠通过） | 校验/验证/全绿 | validate 结构检查 + verify 行为断言（样例触发/规则库 schema/流水线结构） | PASS 表 | verify exit 0 且每项带证据 |
| F-Q2 自动触发评审 | PR 评审/高危变更 | 门禁先行→评审分配→结论标签→灌坐标系→超时升级 | 评审结论 | approved 才合并；rejected 必 block |
| F-Q3 批量构建测试逐项关闭 | 批量/一次构建 | 等待窗口→一次构建（声明式缓存）→汇总报告→passed 关/failed retry | 批汇总+close 标记 | ps1 样例实测：2pass1fail → 2 close+1 retry |
| F-Q4 上游升级门禁 | 升级/新版本 | 分层迭代→CHANGELOG→smoke-test 全绿→失败回退快照 | smoke 报告 | 全绿报告 + CHANGELOG 记录 |
| F-Q5 增量变更感知测试 | 增量测试/变更感知/防全量/无变动也全量 | 指纹缓存沿用上次（无变动不重复全跑）+ 自动依赖推断只跑受影响那批 + 公交攒批 | change-aware-test.sh + ca-plan.mjs + 结果缓存 | --dry-run 按变更选出受影响；无变动重复跑命中缓存实跑 0 |

### D. 协作与授权
| 功能 | 触发词 | 怎么做（摘要） | 产物 | 验证（通过标准） |
|---|---|---|---|---|
| F-C1 跨仓库协作开启 | 跨仓库/depends_on | 登记→限时限地限权令牌→接力卡跨界→门禁互通→收尾回收 | 登记+令牌+卡 | 登记/授权/闭环齐全且有记录 |
| F-C2 人类拍板 | 需要决策/规则冲突 | 决策送 inbox→拍板落库→回写接力卡；冲突显式上报 | inbox 记录 | verdict 落库且阻塞解除 |
| F-C3 密钥凭据授权 | 密钥/token/高敏数据 | 凭据服务+审批→三约束令牌→高敏不送云→异常吊销 | 授权记录 | 凭据不经 AI 且无密钥入仓 |

### E. 能力进化
| 功能 | 触发词 | 怎么做（摘要） | 产物 | 验证（通过标准） |
|---|---|---|---|---|
| F-E1 新能力沉淀 | 重复劳动/路由未命中 | generic 兜底→共性上提主干/领域进领域包→登记收录→端到端验证 landed | 新规范+注册条目 | 路由→接力→门禁→交付全链路验证通过 |
| F-E2 触发规则库维护（自举） | 新增规则/维护索引 | 新情景→triggers.json 加规则→function-index 加条目→schema 断言→PR+CHANGELOG | 规则+索引条目 | verify schema 全过 |

## 参考

- 规则库原文：registry/triggers.json（14 条规则含 generic 兜底）
- 索引原文：registry/function-index.json（功能条目，带文件与网页位置）
- 情景文档：docs/best-practices/scenarios/（10 个）
- 基础镜像：image/README.md（docker.build 动态构建 / 制品库引用两种方式）
- 网页入口：仓库主页 https://cnb.cool/dongdongxiaozu/cangkutongyongzhichiku （README 能力地图/快速开始），流水线在仓库构建标签页
