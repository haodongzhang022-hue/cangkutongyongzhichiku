# CNB showcase 最佳实践参考（cnb-showcase.md）

> 来源：https://cnb.cool/examples/showcase （README = 全清单），生态组示例 https://cnb.cool/examples/ecosystem/ ，文档 https://docs.cnb.cool/zh/llms.txt 。
> 原则：只借鉴模式，不绑定平台；术语用官方名，不编造。
> 使用入口：日常遇到事情先查 情景化手册（`docs/best-practices/README.md` → scenarios/），本文件为平台能力参考。

## 借什么、怎么落（映射表）

| CNB 能力（官方名） | showcase/文档锚点 | 借鉴点 | 本仓库落地 |
|---|---|---|---|
| 声明式流水线 .cnb.yml（Docker 镜像环境 + stages） | showcase 总仓 / ecosystem/you-dont-konw-cnb-yaml | 环境即声明，流水线即代码 | templates/.cnb.yml + 本仓 .cnb.yml |
| 声明式缓存（copy-on-write 缓存卷 / docker:cache 跨节点） | ecosystem/use-cache | 批内共享缓存、一次构建 | batch-build-test.md + volumes 写法 |
| 云原生开发环境声明（`$` 节点，branch-as-environment） | ecosystem/custom-vscode | 开发环境随仓库走，消除漂移 | .cnb.yml 的 `$` 节点 |
| NPC 委托代理（限时/限地/限权 + 「替我上班」工作模式） | docs.cnb.cool/zh/build/npc.html | 分布式参与者的信任与授权设计，第一候选借鉴点 | cross-repo-collab.md 授权模型 |
| Issue 模板 / 标签模板 / commit-lint / AI 评审 | 生态组 templates/issue-templates、`.cnb/ISSUE_TEMPLATE` | 任务入口与评审规范化 | templates/ISSUE_TEMPLATE.md + review-mechanism.md |
| 制品库（Docker/可执行包/附件） | showcase 总仓（制品区） | 交付产物锚定、可追溯 | 交付规范：产物落盘 + 附件锚定（后续迭代） |
| 配置复用（include / reference / settings-from） | ecosystem/include-with-reference、settings-from | 模板复用，减少重复 | templates/ 目录结构 |

## 明确不借鉴（避免照搬云端集中式到本地优先体系）

1. **云端集中式 CI 集群**：本体系是本地优先/混合协同，只借鉴声明与缓存模式，不上云托管；
2. **平台绑定账号体系**（企微/TAPD/COS/CVM 强绑）：协作保持组织自持，凭据本地管理；
3. **云端 IDE 依赖**：不把开发环境锁死在云 IDE，环境声明（devcontainer/镜像）随仓库走即可。

## 本仓库对 showcase 的增强视角

- showcase 展示「平台能力怎么用」，本仓库沉淀「跨仓库协作能力怎么长」——把平台级最佳实践翻译成
  可复制到任何新仓库的 规范 + 模板 + 流水线（评审机制 / 批量构建测试 / 秘书团 / 跨仓库协作）；
- 每次参考新示例，按此文档格式追加条目（新增代替修改），并带真实链接。
