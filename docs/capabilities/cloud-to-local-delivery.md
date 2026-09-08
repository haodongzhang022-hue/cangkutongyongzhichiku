# 云端→本地回传协议（cloud-to-local delivery）· v1

> 新增：2026-09-08 · 通用能力库（cangkutongyongzhichiku）· 新增代替修改，只追加不影响既有能力
> 场景：**本地把开发任务发给云端 agent（NPC / 承接 agent），云端开发完把产物发回本地，本地接受增量。**
> 一句话：**云端永远不「做完了口头汇报」，而是把产物放到约定通道；本地守护自动拉增量并留痕。**

## 1. 通道总览（云端 agent 回传的三条路，按优先级）
| 优先级 | 通道 | 适合 | 云端动作 | 本地动作 |
|---|---|---|---|---|
| P1 | **git 分支/PR（增量天然）** | 代码/文档/配置等一切进版本库的产物 | 推分支 → 发 PR（或合并进 main） | cnb-sync 守护 git fetch → 增量 diff 留痕 → 可按需 merge/checkout |
| P2 | **Release 附件（制品）** | 构建产物/打包文件/大文件/二进制 | `cnb releases post-release` 建 tag + 上传附件 | cnb-sync 巡检新 Release → `get-releases-asset` 下载到 deliveries/ |
| P3 | **Issue 评论约定消息** | 小消息/状态同步/触发词 | Issue 评论写 `@local-sync <仓库> <动作>` | inbox 透传 → 秘书读取 → 触发对应本地动作 |

## 2. 云端 agent 侧规范（回传时必须执行）
1. **代码产物一律走 git**：推 `feature/<任务slug>` 分支 → 发 PR → 评论里写清产物路径与本仓测试结果；合并与否由本地/门禁决定
2. **制品走 Release**：`cnb releases post-release --repo <org>/<repo> --tag-name <vX.Y.Z> --name <说明>` → 在页面/API 上传附件
   - 附件命名规范：`<仓库名>-<tag>-<内容>.zip`（如 `dsh-OpenLiulan-v1.2-browser-agent.zip`）
   - body 里必须写：产物清单、来源分支、测试证据（给本地验收留痕）
3. **消息走 Issue 评论**：需要本地感知的事件用 `@local-sync` 触发词，后接动作词：`sync`（拉全部）/ `pull:<repo>`（单仓）/ `fetch:<repo>:<branch>`（单分支）
4. **禁止**：口头「已完成」不落通道；禁止绕过通道散文件

## 3. 本地侧规范（接受增量）
1. **常驻**：`node scripts/cnb-sync.js --interval 180`（v3 起含 Release 巡检）
2. **git 增量**：守护每轮 fetch 全部 mirror 仓库 → 与上次 ref 比对 → 增量提交/文件清单写入 `.cloud-sync/inbox.md` + `registry/cnb-repos.json`（state.last_fetch_latest）
3. **Release 增量**：巡检各仓库 `cnb releases list-releases` → 新 tag 出现 → `get-releases-asset` 下载附件到 `E:/CNBcool/deliveries/<repo>/<tag>/` → inbox 留痕
4. **消息触发**：inbox 出现 `@local-sync` 评论 → 按动作词执行对应同步（全量/单仓/单分支）
5. **验收闭环**：增量落地后更新接力卡（relay_update status=done 或注证据）→ 秘书折叠层 heartbeat 留痕

## 4. 目录约定
```
E:/CNBcool/
├─ mirror/<repo>/        # git 镜像（fetch 对齐）
├─ deliveries/<repo>/<tag>/   # Release 附件落地（新）
└─ .cloud-sync/          # inbox.md / issue-state.json / delivery-state.json（新：Release 巡检快照）
```

## 5. 验收标准（本能力）
- [ ] 云端推分支 → 本地 fetch 后增量文件清单可查（inbox 出现）
- [ ] 云端发 Release 附件 → 本地自动下载到 deliveries/ 且 inbox 留痕
- [ ] 云端 Issue 评论 `@local-sync pull:<repo>` → 本地触发该仓 fetch
- [ ] 全程无人肉搬文件；断点可见（inbox + registry + relay 审计）

## 6. 参考
- 本地↔云端总纲：docs/协作/云端本地协同-28仓库总纲.md（本库外，E:/CNBcool）
- CNB 制品库：releases 模块（list-releases / post-release / get-releases-asset）
- 任务从本地派发：接力卡（relay_write）→ CNB Issue → NPC 承接（「替我上班」模式）
