# 跨仓库「桥头堡」继承与调用链（bridgehead-inherit.md）

> 目标：把本仓库从「可复制的模板仓库」升级为「可真正**调用**的桥头堡」。
> 其他仓库不再靠每次手动复制 .mjs / 文档去继承能力，而是通过一条清晰的调用链，
> 显式 `depends_on` 本库，按需消费「基础镜像 + 引擎脚本 + 模板 + 规范」，起步即完整、构建不空仓。

---

## 1. 桥头堡四类可消费资产

| 资产 | 形态 | 消费方式 | 解决什么 |
|---|---|---|---|
| **基础镜像** | `image/Dockerfile` → 制品库 `base-node:latest` | `.cnb.yml` 引用镜像 / `docker.build` | 不空仓起步，构建秒级 |
| **引擎脚本** | `scripts/trigger-match.mjs` / `validate.mjs` / `verify.mjs` | `node` 直调 或 走 `cnb-kit` CLI | 触发路由 / 结构校验 / 行为验收，跨仓库复用不重写 |
| **CLI 组件** | `package.json` + `bin/cnb-kit.mjs` | `npx` 引用 / 直接 `node` 指定路径 | 把引擎做成**真正可调用的命令**，跨仓库调用链落点 |
| **模板与规范** | `templates/` + `docs/capabilities/*.md` | 复制 + 显式 `depends_on` 引用 | 起步骨架 + 机制依据，迭代不返工 |

> 分级建议：**高复用、低变体**的能力（基础镜像 / 触发路由 / 校验验收）尽量走「调用/引用」，
> 由本库单点维护；**高变体**的业务骨架（README / 具体任务流程）走「复制模板再改造」。

---

## 2. 三档调用深度（由浅入深）

### 档位 1 —— 显式继承（`depends_on` 引用，最轻）
新仓库在声明头写 `depends_on: cangkutongyongzhichiku`，README 列出继承的能力清单，
机制依据链接到本库 `docs/capabilities/*.md`。不复制引擎，只"引用"共识。
> 适合：只想对齐团队机制、不跑本库引擎的仓库。

### 档位 2 —— 引擎脚本调用（`node` 直调，推荐）
需要触发路由 / 结构校验 / 行为验收时，在本库 clone 进新仓库（或 CI 拉取）后直调：

```bash
# 触发路由：一句话 → 命中规则（keywords → action → verify）或 generic 兜底
node ../cangkutongyongzhichiku/scripts/trigger-match.mjs --text "初始化一个仓库"

# 结构校验全绿（本库骨架，新仓库可参照自检）
node ../cangkutongyongzhichiku/scripts/validate.mjs

# 行为验收（断言 + 证据，做了≠通过）—— 新仓库 PR 门禁可复用它
node ../cangkutongyongzhichiku/scripts/verify.mjs
```
> 依赖方式：建议在子模块 / 流水线 `git clone --depth 1 <本库>` 后按相对路径调用，
> 或把本库发布为 npm 私有包后用 `node_modules/@cnb/base-kit/...` 路径调用。

### 档位 3 —— CLI 命令调用（`cnb-kit`，跨仓库最顺）
本库已把引擎封装成统一命令入口 `bin/cnb-kit.mjs`（见 package.json `bin`）：

```bash
# 方式 A：npm 包发布后，任意仓库/流水线直接 npx
npx @cnb/base-kit trigger --text "有一批构建要汇总"
npx @cnb/base-kit validate
npx @cnb/base-kit verify

# 方式 B：未经发布，跨仓库用 node 指定绝对/相对路径（clone 本库后）
node <本库>/bin/cnb-kit.mjs trigger --text "需要评审一下"
node <本库>/bin/cnb-kit.mjs validate

# 方式 C：在本库仓库内（self-host）
node bin/cnb-kit.mjs trigger --text "跨仓库引用别仓能力"
```
> `cnb-kit` 是「桥头堡可消费组件」的落地体现：**调用命令而非复制脚本**，
> 引擎升级一处、全仓库随依赖同步，不再各自为政。

---

## 3. 新仓库接入清单（checklist）

- [ ] 声明头：`module` / `version` / `type` / `target` / `depends_on: cangkutongyongzhichiku`；
- [ ] 选档位：需要跑引擎 → 档位 2 或 3（clone/npx 引用本库）；只对齐机制 → 档位 1；
- [ ] 基础环境：`.cnb.yml` 引用 `base-node` 制品镜像，或复制 `image/Dockerfile` 用 `docker.build`（不空仓起步）；
- [ ] 可选分流：需本地可跑 / 架构强依赖 → 配 `runner.namespace: group` + `runner.tags`（见 local-cloud-build-split.md）；
- [ ] 门禁：PR 复用本库 `verify`（行为验收）做前置门禁；
- [ ] 收尾：产物回写 + 接力卡 done + CHANGELOG 留痕（见 cross-repo-collab.md）。

---

## 4. 验收要点（做了≠通过）

- `depends_on` 声明齐全；
- 选中的档位真实可调用（`node bin/cnb-kit.mjs <cmd>` 退出码 0）；
- 流水线复用本库 verify / trigger 的门禁跑绿（有证据）；
- 基础镜像引用或 docker.build 生效（不裸用 node:20 从零装）。

## 引用

- 基础镜像：image/README.md（docker.build / 制品库两种方式）
- 构建分流：docs/capabilities/local-cloud-build-split.md
- 跨仓库协作：docs/capabilities/cross-repo-collab.md
- 触发路由：registry/triggers.json + scripts/trigger-match.mjs
- 行为验收：scripts/verify.mjs
