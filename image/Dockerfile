# ============================================================
# 通用能力库 · 可迭代基础镜像（base-node）
#
# 用途：
#   1. 新仓库 .cnb.yml 用 `docker.build: ./image/Dockerfile` 构建 → 不空仓起步
#   2. 本库流水线自身构建环境 → 秒级启动（缓存命中）
#   3. 可推送到 Docker 制品库 → 跨仓库共享
#
# 预装：
#   - Node.js 20 LTS（base）
#   - pnpm（包管理）
#   - git / curl / jq / unzip（通用工具）
#
# 使用：
#   复制本 Dockerfile 到新仓库 → .cnb.yml 配置 docker.build 引用
#   或直接引用制品镜像: docker.cnb.cool/dongdongxiaozu/cangkutongyongzhichiku/base-node
# ============================================================
FROM node:20

# ---- 系统工具链 ----
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    git \
    curl \
    jq \
    unzip \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# ---- pnpm 包管理器（版本固定保障可复现）----
RUN npm install -g pnpm@9

# ---- 基础环境变量 ----
ENV PNPM_HOME="/usr/local/share/pnpm" \
    PATH="/usr/local/share/pnpm:$PATH"

WORKDIR /workspace

# 验证工具可用
RUN node -v && pnpm -v && git --version && curl --version | head -1

# 元信息
LABEL org.opencontainers.image.title="cnb-base-node" \
      org.opencontainers.image.description="CNB 通用基础镜像：Node 20 + pnpm + git/curl/jq，用于快速构建与测试" \
      org.opencontainers.image.source="https://cnb.cool/dongdongxiaozu/cangkutongyongzhichiku"
