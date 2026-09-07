# 情景：新建仓库（new-repo）

> 遇到同类事情时，按本情景执行；做完有新经验 → 走 new-capability 情景回填。

## 触发信号（遇到这些词就查这里）

- 新建仓库
- 仓库尚未初始化
- 初始化
- 从零开始
- cnb-init-from
- 裸库迁移
- 分支迁移

## 遵循最佳实践

1. 建目录 + git init -b main；加 remote origin（目标仓库地址）；配置本地身份（user.name / user.email）与 credential.helper store；
2. 继承通用能力基线：复制 templates/（README.template.md → README.md、.cnb.yml、ISSUE_TEMPLATE.md）与 .cnb/ISSUE_TEMPLATE/；
3. 填声明头：module / version / type / target / depends_on（depends_on 指向本库 = 能力基线）；
4. 按需启用能力：勾选 README 能力清单（评审机制 / 批量构建测试 / 秘书团 / 跨仓库协作）；
5. 首跑验证：首次提交 → push → 在 CNB 跑一次流水线确认全绿；
6. 差距回填：发现缺能力 → 按 new-capability 情景回本库沉淀，让下一个仓库吃到增强。

## 产物

- README（带声明头）
- .cnb.yml（批量流水线）
- Issue 模板（templates/ + .cnb/ISSUE_TEMPLATE/）
- 首次流水线全绿

## 引用

- docs/best-practices/README.md（本手册）
- templates/
- docs/capabilities/batch-build-test.md
