# 本地↔云端构建分流（local-cloud-build-split.md）

> 目标（self-hosted runner / 自定义构建机）：让**轻量可跑**的校验/测试落在本地自托管节点（不计平台核时、即时响应），让**不可避免的高负载 CPU 构建**仍走云端；结合 L0 基础镜像，把「每次从空仓/从零构建」降到最低，实现快速的开启与测试迭代。
> 这是「桥头堡」基建里「本地↔云端协同」的工程化落地方案。

## 1. 为什么要分流

- 云端从零构建成本高：新仓库常裸用 `node:20` + 每次 `npm install`，把 CPU 时间花在重复下载与编译上；
- 本地机器往往闲置，可承担大量「可跑」的冒烟/单测/轻量校验；
- 部分任务（iOS / Windows 打包 / Linux ARM 服务端）**官方构建机覆盖不到**，必须走自托管节点。

**分流原则**：能用本库直接跑的（node script 足够）→ 本库跑；高负载 / 架构强依赖 → 云端大核或自托管大核节点跑。两处都以 L0 基础镜像为基线，不重复从空仓开始。

## 2. 机制：一条流水线，双运行环境

CNB 用 `runner.namespace` + `runner.tags` 把 job 调度到自定义构建节点，不配置则默认走官方节点池。

```
官方节点池（默认）               自托管节点（runner 指定）
  云上大核构建                    本地可跑部分
  docker.image / docker.build     docker.image / docker.build（Linux 装 Docker）
  runner.cpus 生效                runner.cpus 仅 Linux+Docker 生效
  copy-on-write 秒级克隆          Linux+Docker 用 cnbcool/git-clone-yyds + copy-on-write
```

### 2.1 runner 调度配置要点（速查）

| 字段 | 作用 | 说明 |
|---|---|---|
| `runner.namespace: group` | 指向根组织自托管节点池 | **必需**，否则去官方池找 |
| `runner.tags` | 标签"与"匹配 | **必需**，与节点标签为超集命中，如 `tags: [linux, arm64]` |
| `runner.cpus` | 期望 CPU | 仅 Linux 且宿主机装 Docker + `useDocker: true` 才生效 |

> ⚠️ `runner.namespace: group` 与 `runner.tags` **必须成对出现**，漏掉 `tags` 会报 `RUNNER_TAGS_REQUIRED`。
> 平台与架构：根组织自托管支持 **Linux arm64/aarch64**（可 Docker）、**macOS、Windows**（无 Docker 构建环境）；x86_64 Linux 需系统管理员接入。

### 2.2 分流示例（.cnb.yml 片段）

```yaml
main:
  push:
    # —— 云端默认（不配 runner）：轻量校验，走官方节点池 ——
    - name: cloud-checks
      docker:
        build: ./image/Dockerfile      # L0 基础镜像，不空仓
      stages:
        - name: quick
          jobs:
            - name: validate
              script: node scripts/validate.mjs
    # —— 自托管（本地机器可跑 / 架构强依赖）：显式调度 ——
    - name: local-heavy
      runner:
        namespace: group               # 必需：用根组织自托管节点
        tags: [linux, arm64]           # 必需：与本地节点标签匹配
      docker:
        build: ./image/Dockerfile
      stages:
        - name: heavy
          jobs:
            - name: arch-build
              script: ./build-for-arm.sh # 依赖 ARM 机器 / 本地工具链
```

## 3. 接入本地自托管节点（一次性操作）

> 完整接入（根组织管理员自助 / 系统管理员）见 CNB 文档 `build-node`，本仓库只沉淀**接入后可直接用的要点与模板**。内网机器需开通到 CNB 站点的出网策略。

接入后落地三件事：

1. **语义化标签**：建议 `平台 + 架构 + 工具链`，如 `[linux, arm64]`、`[mac, arm64, xcode15]`、`[windows, x86_64]`；同标签多台节点构成节点池便于调度；
2. **限制可用仓库**：`runner-config.json` 里 `allowUseThisRunner.groups/projects` 填真实根组织与仓库 slug（都不填=任何仓库可用，风险高）：
   ```json
   {
     "allowUseThisRunner": { "groups": ["dongdongxiaozu"], "projects": ["dongdongxiaozu/repo-a"] }
   }
   ```
3. **无 Docker 节点注意**：macOS/Windows 不支持 `docker.image`/`docker.build`，stage 依赖宿主机工具链，脚本自管（mac 数据目录在 `$HOME/orange-ci`）。

## 4. 与 L0 基础镜像配合

- 有 Docker 的 Linux 自托管节点同样用 `docker.build` 指向本仓库/新仓库的 `image/Dockerfile`，拿到同一套可迭代基线；
- 无 Docker 的 mac/Windows 节点无法用 docker.build，需在宿主机预装与 `image/Dockerfile` 等价的工具链（Node 20 / pnpm / git 等），保持两处基线一致。

## 5. 验收与状态

- 节点离线时流水线自动改分派到其他可用节点；无可用节点则失败（需检查节点在线 + tags 匹配 + namespace=group）；
- 自托管运行**不计入平台核时**，但**仅限云原生构建（CI）**，不能用于云原生开发/远程 VSCode；
- 分流配置落库后跑一次：云端与自托管两条路径分别全绿才算落地。

## 6. 收尾与留痕

- 节点接入、标签、可用仓库限制记录到协作注册表与 CHANGELOG；
- 分流带来的提速效果（本地即时响应 / 云端不再重复构建）记入迭代总结。
