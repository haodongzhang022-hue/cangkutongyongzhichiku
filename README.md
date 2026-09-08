# 仓库通用能力库（cangkutongyongzhichiku）

> 定位：**跨仓库协作通用能力的持续迭代与增强仓库**。
> 让每一个新仓库不再从同一个低起点开始，而是从一个可继承、可迭代的基线起步——能力沉淀一次，全仓库复用。

本仓库只做三件事：

1. **沉淀**：把「每个仓库都需要、但每次都要重造」的通用能力固化成 规范 + 模板 + 流水线 + 基础镜像；
2. **迭代**：持续增强这些能力（新增代替修改，绝不破坏既有用法）；
3. **继承**：给新建仓库提供一键继承的起点（模板 + .cnb.yml + Dockerfile + 初始化指引）。

## 核心能力地图

| 能力 | 说明 | 文档 |
|---|---|---|
| **可迭代基础镜像** | 预装 Node 20 + pnpm + git/curl/jq 的基础镜像，新仓库不从空仓起步，构建从秒级开始 | image/README.md |
| **本地↔云端构建分流** | 轻量校验落在本地自托管节点（自建 Runner），高负载/架构强依赖走云端；均以基础镜像为基线 | docs/capabilities/local-cloud-build-split.md |
| **跨仓库桥头堡调用链** | 从『可复制模板』升级为『可调用桥头堡』：其他仓库 depends_on 本库，按档位消费 基础镜像/引擎脚本/cnb-kit CLI/模板——调用命令而非复制脚本，引擎升级一处全仓同步 | docs/capabilities/bridgehead-inherit.md |
| 自动触发评审机制 | 变更自动进入评审流水线，评审结论/门禁状态自动灌入，放行或打回闭环 | docs/capabilities/review-mechanism.md |
| 批量构建与测试 | 构建任务优先批量汇总 → 一次性构建+测试（共享缓存/单次依赖）→ 每个测试完成后单独关闭 | docs/capabilities/batch-build-test.md |
| **增量变更感知测试** | 无代码变动不重复全量（指纹缓存沿用上次）；只跑受影响那批测试（自动依赖推断，公交攒批一批一次跑） | docs/capabilities/change-aware-test.md |
| 秘书团 | 多秘书折叠层协作：目标登记、主动汇报、人类 inbox 拍板、指令卡投递 | docs/capabilities/secretary-team.md |
| 跨仓库协作开启规范 | 仓库登记、接力卡跨仓流转、限时限地限权授权、门禁互通 | docs/capabilities/cross-repo-collab.md |
| **云端→本地回传协议** | 云端 agent 开发完把产物发回本地（git 增量/Release 附件/@local-sync 消息），本地守护自动拉增量留痕 | docs/capabilities/cloud-to-local-delivery.md |
| CNB 最佳实践参考 | cnb.cool/examples/showcase 能力清单 → 本体系落地映射（带真实链接） | docs/best-practices/cnb-showcase.md |
| 情景化最佳实践手册 | 遇到同类事情按情景直接执行（触发信号 → 步骤 → 产物），先查它 | docs/best-practices/README.md |
| 功能索引与条件触发 | 以功能索引（含位置/网页/验证），条件触发引擎先命中再执行，行为级验收（做了≠通过） | docs/function-index.md |
| 迭代模型 | 分层版本节奏（L0–L4）、新增代替修改、smoke-test 全绿门禁 | docs/iteration/iteration-model.md |
| 通用门禁组 | 门禁定义与状态机（可被自动化坐标系消费） | docs/gates/gates.md |

## 快速开始：新建仓库如何继承本库能力

**方式 A（推荐）——模板继承**：复制 `templates/` 与 `.cnb/ISSUE_TEMPLATE/` 到新仓库（README 模板 / .cnb.yml 模板 / Issue 模板），按模板注释补全；`.cnb.yml` 中的 `docker.build` 指向 `image/Dockerfile`（需先从本仓库复制基础 Dockerfile）；需要细化机制的仓库再引用对应 `docs/capabilities/*.md` 与情景手册 `docs/best-practices/README.md`。

**方式 B——云端快速继承**（新仓库在 cnb.cool 已建立时）：在云原生开发中执行 `cnb-init-from` 迁移已有仓库，或直接以本库 `templates/.cnb.yml` 为骨架新建 .cnb.yml 与 README。

**方式 C——裸库/分支迁移**：本地空仓 `git clone --bare` / `git remote add` 把现有仓库 push 到新地址后，同样套用 templates/ 补齐通用能力层。

**方式 D——调用桥头堡（真·桥头堡）**：需要跑本库引擎时，不复制 .mjs，而是**调用命令**——clone 本库后 `node bin/cnb-kit.mjs <trigger|validate|verify>`，或发布 `@cnb/base-kit` npm 包后 `npx cnb-kit ...` 跨仓库直调（详见 docs/capabilities/bridgehead-inherit.md 的三档调用深度）。引擎升级一处、全仓库随依赖同步。

四种方式（A/B/C/D）都导向同一个结果：新仓库天生具备 基础镜像 / 评审机制 / 批量构建测试 / 协作规范引用，起步即达标。

> **不空仓起步**：从本库 `image/` 目录复制 `Dockerfile` 到新仓库（或引用制品库 `base-node` 镜像），`.cnb.yml` 构建环境不再裸用 `node:20`，首次 docker.build 自动缓存，之后秒级启动——不再每次从零 npm install。

**遇到事情先跑条件触发引擎**（本库的功能索引与触发机制）：

```
node scripts/trigger-match.mjs --text "你的需求一句话"
# → 命中规则（含行动指引 scenario + 验收项 verify）或 generic 兜底（禁止无路由硬跑）
# 做完验收：
node scripts/verify.mjs
# → 行为断言 PASS 表（每项带证据）；exit 0 才算通过——做了不等于通过
```

## 仓库结构

```
cangkutongyongzhichiku/
├── README.md                 # 本文件：定位 + 能力地图 + 快速开始
├── .cnb.yml                  # 声明式流水线（构建镜像 + 批量校验 + 评审门禁）
├── .cnb/                      # CNB 仓库级约定配置
│   └── ISSUE_TEMPLATE/          # Issue 模板（官方约定目录）
├── image/                     # ★ 可迭代基础镜像（新仓库起步即用的基线环境）
│   ├── Dockerfile             #   Dockerfile（Node 20 + pnpm + git/curl/jq）
│   └── README.md              #   使用文档（docker.build / 制品库引用）
├── package.json             # ★ 桥头堡可消费组件声明（name @cnb/base-kit，暴露 cnb-kit bin）
├── bin/                      # ★ 桥头堡可消费 CLI（跨仓库调用引擎的落点）
│   └── cnb-kit.mjs           #   cnb-kit trigger/validate/verify 统一命令
├── CHANGELOG.md              # 版本留痕（新增代替修改）
├── .gitignore
├── docs/
│   ├── README.md             # 文档索引
│   ├── function-index.md     # ★ 功能索引页（以功能索引，含触发词/验证）
│   ├── capabilities/         # 能力规范（评审/批量构建测试/秘书团/跨仓库协作/本地云端分流）
│   ├── best-practices/       # 情景化最佳实践：README 索引 + scenarios/ 情景 + showcase 参考
│   │   └── scenarios/        # 情景文档（遇到同类事情照做）
│   ├── iteration/            # 迭代模型
│   └── gates/                # 通用门禁组
├── registry/                 # ★ 机器可读事实源（条件触发数据库）
│   ├── function-index.json   #   功能索引（功能/触发词/位置/验证）
│   └── triggers.json         #   条件触发规则库（15 条规则含 generic 兜底）
├── templates/                # 可复用模板（新仓库一键继承）
│   ├── README.template.md
│   ├── .cnb.yml
│   └── ISSUE_TEMPLATE.md
└── scripts/                  # 辅助脚本（校验 / 行为验收 / 触发引擎 / 批量汇总）
    ├── validate.mjs          # 结构校验（41 项）
    ├── verify.mjs            # ★ 行为验收（做了≠通过：断言+证据）
    ├── trigger-match.mjs     # ★ 条件触发引擎
    └── batch-test-summary.ps1
```

## 迭代纪律（速览，详见 docs/iteration/iteration-model.md）

- **新增代替修改**：升级优先新增，旧版本/旧条目不删不改、并存演进；
- **分层解耦**：L0/L1 官方组件自动迭代；L2 适配薄壳最小化+备份；L3/L4（编排/preset/领域包）git+备份+CHANGELOG 独立演进；
- **门禁全绿**：任何上游升级后过 smoke-test 再继续用；
- **端到端验证**：新能力经 路由→接力→门禁→交付 验证通过后才置 landed。

## 参与方式

- 任务/问题落 Issue（声明头模板见 templates/ISSUE_TEMPLATE.md），进展留痕；
- 跨角色任务走接力卡（task_brief / input_context / current_progress / next_step / assignee_role / output_contract，行业任务带 industry / architect_type）；
- 门禁结论灌入自动化坐标系，合并以决策为准；
- 本仓库自身的任何能力变更 = 一次迭代 → PR → 评审门禁 → 合并 → CHANGELOG。
