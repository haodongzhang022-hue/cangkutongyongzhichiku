# 仓库通用能力库（cangkutongyongzhichiku）

> 定位：**跨仓库协作通用能力的持续迭代与增强仓库**。
> 让每一个新仓库不再从同一个低起点开始，而是从一个可继承、可迭代的基线起步——能力沉淀一次，全仓库复用。

本仓库只做三件事：

1. **沉淀**：把「每个仓库都需要、但每次都要重造」的通用能力固化成 规范 + 模板 + 流水线；
2. **迭代**：持续增强这些能力（新增代替修改，绝不破坏既有用法）；
3. **继承**：给新建仓库提供一键继承的起点（模板 + .cnb.yml + 初始化指引）。

## 核心能力地图

| 能力 | 说明 | 文档 |
|---|---|---|
| 自动触发评审机制 | 变更自动进入评审流水线，评审结论/门禁状态自动灌入，放行或打回闭环 | docs/capabilities/review-mechanism.md |
| 批量构建与测试 | 构建任务优先批量汇总 → 一次性构建+测试（共享缓存/单次依赖）→ 每个测试完成后单独关闭 | docs/capabilities/batch-build-test.md |
| 秘书团 | 多秘书折叠层协作：目标登记、主动汇报、人类 inbox 拍板、指令卡投递 | docs/capabilities/secretary-team.md |
| 跨仓库协作开启规范 | 仓库登记、接力卡跨仓流转、限时限地限权授权、门禁互通 | docs/capabilities/cross-repo-collab.md |
| CNB 最佳实践参考 | cnb.cool/examples/showcase 能力清单 → 本体系落地映射（带真实链接） | docs/best-practices/cnb-showcase.md |
| 情景化最佳实践手册 | 遇到同类事情按情景直接执行（触发信号 → 步骤 → 产物），先查它 | docs/best-practices/README.md |
| 迭代模型 | 分层版本节奏（L0–L4）、新增代替修改、smoke-test 全绿门禁 | docs/iteration/iteration-model.md |
| 通用门禁组 | 门禁定义与状态机（可被自动化坐标系消费） | docs/gates/gates.md |

## 快速开始：新建仓库如何继承本库能力

**方式 A（推荐）——模板继承**：复制 `templates/` 与 `.cnb/ISSUE_TEMPLATE/` 到新仓库（README 模板 / .cnb.yml 模板 / Issue 模板），按模板注释补全；需要细化机制的仓库再引用对应 `docs/capabilities/*.md` 与情景手册 `docs/best-practices/README.md`。

**方式 B——云端快速继承**（新仓库在 cnb.cool 已建立时）：在云原生开发中执行 `cnb-init-from` 迁移已有仓库，或直接以本库 `templates/.cnb.yml` 为骨架新建 .cnb.yml 与 README。

**方式 C——裸库/分支迁移**：本地空仓 `git clone --bare` / `git remote add` 把现有仓库 push 到新地址后，同样套用 templates/ 补齐通用能力层。

三条路都导向同一个结果：新仓库天生具备 评审机制 / 批量构建测试 / 协作规范引用，起步即达标。

## 仓库结构

```
cangkutongyongzhichiku/
├── README.md                 # 本文件：定位 + 能力地图 + 快速开始
├── .cnb.yml                  # 声明式流水线（Pipeline/Stage/Job 三层：批量校验 + 汇总）
├── .cnb/                      # CNB 仓库级约定配置
│   └── ISSUE_TEMPLATE/          # Issue 模板（官方约定目录）
├── CHANGELOG.md              # 版本留痕（新增代替修改）
├── .gitignore
├── docs/
│   ├── README.md             # 文档索引
│   ├── capabilities/         # 能力规范（评审/批量构建测试/秘书团/跨仓库协作）
│   ├── best-practices/       # 情景化最佳实践：README 索引 + scenarios/ 情景 + showcase 参考
│   │   └── scenarios/        # 情景文档（遇到同类事情照做）
│   ├── iteration/            # 迭代模型
│   └── gates/                # 通用门禁组
├── templates/                # 可复用模板（新仓库一键继承）
│   ├── README.template.md
│   ├── .cnb.yml
│   └── ISSUE_TEMPLATE.md
└── scripts/                  # 辅助脚本（校验 / 批量测试汇总）
    ├── validate.mjs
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
