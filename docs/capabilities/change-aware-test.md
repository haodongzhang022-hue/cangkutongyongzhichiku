# 通用变更感知测试（change-aware-test.md）

> 目标：**任何仓库都不要再"无任何代码变动就重复跑全量测试"**，也**不要再分别构建→测试→关闭→再拉起构建**。测试要"一批一批地跑"（公交攒批），并且只有真正受影响的测试才进入本轮。

## 1. 解决的三件事

| 痛点 | 本能力做法 |
|---|---|
| **无变动仍全量重跑**（review 信号灯 / 合并门禁 / 连续 commit 重复全跑） | 测试**结果指纹缓存**：源码与测试都未变化且上次已 PASS → 命中缓存跳过、沿用上次结果，不再重复全跑 |
| **一有变动就全量**（不懂哪些测试受影响） | **自动依赖推断**：静态解析每个测试 import/require 的本地模块，反向建依赖索引 → 源码变更只跑"引用它"的那批测试 |
| **分别构建→测试→关闭→再拉起**（低效） | **公交攒批**：选中受影响测试在同一次调用里批量跑完，一次构建、一批测试、一个退出码 |

## 2. 通用性（复制即用）

一套 `scripts/change-aware-test.sh`（外壳）+ `scripts/ca-plan.mjs`（node 内核）/ `scripts/ca-plan.py`（python 内核）即可工作，外壳自动按镜像选内核，**不人肉维护"源码→测试"硬编码映射表**：

- 自动识别测试文件（`test_*.py` / `_test.py` / `*.test.js` / `*.spec.js` / `test_*.sh` 等）；
- 内核做多语言静态依赖解析：**python `import` 与 node `import`/`require` 均可**；
- 引擎/基建/CI 配置文件（`scripts/`、`.cnb.yml`、`.gitignore`、锁文件、Makefile 等）变更若无对应测试 → 视为"非业务变更"，不强行全量；
- 纯文档变更自动跳过；未知**业务源码**变更仍保守全量兜底，绝不全靠缓存漏测。

可选项（`ca-test.conf` 或 `CA_*` 环境变量）供特殊仓库覆盖：
`CA_SRC_GLOB`（源码根）、`CA_TEST_GLOB`（测试文件 glob）、`CA_MAP_FILE`（静态映射，为 bash 脚本测试等无 import 场景兜底）、`CA_SKIP_EXTRA`、`CA_CACHE_DIR`。

## 3. 接入示例（任意仓库 .cnb.yml）

```yaml
pull_request:
  - name: review-fix-loop
    docker:
      image: python:3.11   # 或 node:20
      volumes:
        - cache:/root/.catest:rw      # 结果缓存跨 job/流水线复用
    env:
      CA_CACHE_DIR: /root/.catest
    stages:
      - name: 测试信号灯（变更感知 + 公交攒批）
        script: |
          bash scripts/change-aware-test.sh   # 只跑受本次变更影响的测试
```

## 4. 用法

```bash
bash scripts/change-aware-test.sh              # 自动探测变更，跑受影响测试（公交攒批）
bash scripts/change-aware-test.sh --all        # 强制全量（main push / 合并门禁兜底）
bash scripts/change-aware-test.sh --dry-run    # 只看会跑哪些，不实跑
bash scripts/change-aware-test.sh --no-cache   # 忽略缓存，本次选中全重跑
bash scripts/change-aware-test.sh --purge-cache# 清空结果缓存
bash scripts/change-aware-test.sh --config=ca-test.conf  # 用仓库配置
```

## 5. 继承方式（新仓库怎么用）

1. 复制 `scripts/change-aware-test.sh` 与 `scripts/ca-plan.mjs`（node 仓库）/ `scripts/ca-plan.py`（python 仓库）到目标仓库 `scripts/`（可都复制，外壳自动选）；
2. 在 `.cnb.yml` 的测试 stage 用 `bash scripts/change-aware-test.sh`，并挂 `cache:` 卷 + `CA_CACHE_DIR`；
3. 语言是 python / node 均可直接跑；bash 脚本测试等无 import 场景按需写 `ca-test.conf` + `CA_MAP_FILE`；
4. 首次跑会全量（建立缓存基线），之后源码/测试不变时命中缓存不再重复全跑。

> 与「批量构建与测试 batch-build-test」配合：本能力解决"每轮跑哪些"，batch 能力解决"任务怎么批量汇总、逐项关闭"，两者组合即完整增量 + 批量的测试体系。
