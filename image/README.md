# 通用基础镜像（base-node）

> 位于本仓库 `image/Dockerfile`，预装 Node 20 + pnpm + git/curl/jq/unzip。
> 目的：新仓库不从空状态起步构建，而是从本镜像一键继承——省掉每次 `npm install` 的系统依赖装包，构建从秒级甚至毫秒级开始。

## 镜像内容

| 工具 | 版本 | 说明 |
|---|---|---|
| Node.js | 20 LTS | 底层基础镜像 node:20 |
| pnpm | 9.x | 快速包管理（硬链接 + 内容寻址缓存） |
| git | latest | 版本控制 |
| curl | latest | 网络请求 |
| jq | latest | JSON 处理 |
| unzip | latest | 解压工具 |
| ca-certificates | latest | TLS 证书 |

## 两种使用方式

### 方式 A：直接作为构建环境（推荐，最快）

新仓库 `.cnb.yml` 直接引用本制品库的镜像：

```yaml
main:
  push:
    - docker:
        image: docker.cnb.cool/dongdongxiaozu/cangkutongyongzhichiku/base-node:latest
      stages:
        - name: build
          script: |
            pnpm install
            pnpm build
        - name: test
          script: pnpm test
```

> 需要先在仓库构建并推送本镜像到制品库（见下方「如何构建推送」）。

### 方式 B：通过 docker.build 动态构建（免推送）

任何仓库复制本 Dockerfile 后，用 `docker.build` 让 CNB 自动构建（带缓存）：

```yaml
main:
  push:
    - docker:
        build:
          dockerfile: ./image/Dockerfile
          by: [./image/Dockerfile]    # Dockerfile 变更才重构建
      stages:
        - name: build
          script: pnpm install && pnpm build
```

CNB 会自动将构建后的镜像缓存/推送到当前仓库制品库，后续流水线直接命中缓存，秒级启动。

## 如何构建并推送本镜像

在本仓库（通用能力库）执行一次 push，触发 `main.push` 下的「构建并推送基础镜像」流水线任务：

```yaml
# 流水线 job 概要
services: [docker]
docker: { image: docker:27 }        # 用 docker CLI 镜像作为运行环境
stages:
  - docker build -t $IMAGE_TAG .   # IMAGE_TAG=docker.cnb.cool/dongdongxiaozu/cangkutongyongzhichiku/base-node:latest
  - docker push $IMAGE_TAG
```

推送成功后，镜像地址为：

```
docker.cnb.cool/dongdongxiaozu/cangkutongyongzhichiku/base-node:latest
```

## 扩展建议

- **需要额外工具**：在本 Dockerfile 中追加 `RUN apt-get install` 或 `npm install -g`，提交 PR 合并后重新构建；
- **保持轻量**：不要把项目特定依赖塞进 base 镜像（放各自的 Dockerfile / Dockerfile.cache）；
- **版本控制**：需要锁定版本时打 tag（如 `base-node:v1`），不推荐直接用 `latest` 在生产的构建环境。
