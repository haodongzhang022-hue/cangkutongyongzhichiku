# <仓库名>

<!-- 声明头（新建仓库必填；module 按团队模块表，version 语义化，type ∈ feature|fix|refactor|doc|capability） -->
> module: <module-id>
> version: <0.x.y>
> type: <type>
> target: <一句话目标>
> depends_on: <依赖的仓库/能力，如 通用能力库 cangkutongyongzhichiku>

> 定位：<一句话说明本仓库做什么、服务谁>

## 能力清单（继承自通用能力库，按需启用）

- [ ] 自动触发评审机制（docs 引用：capabilities/review-mechanism.md，流水线已配）
- [ ] 批量构建与测试（.cnb.yml 已配：等待窗口 + 一次构建 + 逐项关闭）
- [ ] 可迭代基础镜像（.cnb.yml 用 docker.build 引用 image/Dockerfile，不空仓起步）
- [ ] 秘书团折叠层（如有需要：enroll 登记 + 主动汇报）
- [ ] 跨仓库协作（depends_on 声明 + 接力卡跨界，见 cross-repo-collab.md）

## 快速开始

```
# 复制通用能力库的基础 Dockerfile 到本仓库
cp ../cangkutongyongzhichiku/image/Dockerfile ./image/Dockerfile

npm install && npm test
```

> 基础镜像已预装 Node 20 + pnpm + git/curl/jq，构建无需从零开始（详见 image/Dockerfile 注释）。

## 目录结构

<按仓库实际写>

## 参与方式

- Issue 声明头模板：templates/ISSUE_TEMPLATE.md（或参照 .cnb/ISSUE_TEMPLATE）
- 评审/门禁：见通用能力库 docs/gates/gates.md
