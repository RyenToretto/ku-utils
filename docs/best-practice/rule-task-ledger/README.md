# rule-task-ledger — 任务台账与确认队列

> **已落地（精简）**：四端 `*-admin/.cursor/rules/task-ledger.mdc` + 各自 `docs/task/TASK.md`（四端同文，仅 app 名不同）  
> **来源**：jx-dsp / oversea 台账；**xh-ai 2026-11**：统一 waitConfirm、文档已写死不开 QA；**2026-12（mediation-ssp 回流）**：开账前蒸馏个人备忘再删已收口台账；取消「满 30 天」硬门禁与「已用最大序号」；禁止「已归档索引」。  
> **同步**：改本模块或 `.mdc` 须双向更新，见 [SYNC.md](../SYNC.md)。  
> **说明**：库仓/starter 可不强制启用 waitConfirm；完整版流程以本文为准，业务交付仓可升格。

**类型**：Cursor Rule（`.mdc`）+ Skill（`task-ledger-archive`）+ 清理脚本

## 本仓落点

| 路径                                          | 说明                                                                       |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| `apps/*/admin/.cursor/rules/task-ledger.mdc`  | 精简：先登记再编码 + emoji + 开账前归档                                    |
| 各 `*-admin/docs/task/TASK.md`                | 活跃看板（按人→按状态）                                                    |
| 各 app 台账目录内 `{owner}.md`                | **个人备忘**（长期约定；无序号）                                           |
| `.cursor/skills/task-ledger-archive/SKILL.md` | 蒸馏 → 删除 → 取号                                                         |
| `scripts/check-task-ledger-cleanup.mjs`       | 巡检可删项（默认 `days=0`；可选 `--days 30` / `--include-pxx`）            |
| 业务仓范本                                    | `{owner}{seq}-{slug}` + `docs/waitConfirm/<owner>/` + `taskledger:cleanup` |

## 推进接入分数

| 维度         | 分         | 说明                      |
| ------------ | ---------- | ------------------------- |
| 覆盖度       | 20/25      | 重交付仓强；库仓可选用    |
| 可执行性     | 24/25      | 触发 + 归档 Skill + 脚本  |
| 可移植性     | 17/25      | 目录名可改，流程通用      |
| Agent 可触发 | 14/15      | 「实现/修复」+ 归档 skill |
| 单一真源     | 8/10       | 与 fe-be-doc-sync 协作    |
| **合计**     | **83/100** |                           |

## 最佳实践（精炼）

### 强制触发

用户说「实现 / 开发 / 优化 / 修复」等 → **先**建台账 `{id}.md`（台账目录）（活跃则登记 `TASK.md`），**再**编码。  
一次任务一次 commit；收工更新 `{id}.md` 并从活跃索引移除。  
Commit：`type(<app>): 中文摘要`（括号是 app / 包名，不是提交人；受 commitlint `scope-enum` 约束）。**禁止** owner / 任务 ID 当 scope；台账追溯优先 body `Refs: {id}[-nn]`。

### 开新台账前 · 本人归档（强制）

取新 `{owner}{seq}-{slug}` **之前**：

1. **蒸馏**：读本 owner 已收口台账，把未进 rules 的坑/范本写入个人备忘 `{owner}.md`（台账目录内）。  
   **禁止**「已归档索引」表；**禁止**「已用最大序号」（取号只看现存 `{owner}{n}-*.md`，无则从 **1**）。
2. **巡检 / 删除**：

```bash
node scripts/check-task-ledger-cleanup.mjs --app ka-admin --owner koujianfeng
# 默认 days=0：已收口且不在活跃板即可删
# 更严：--days 30
# 用户明确清历史 P：--include-pxx（约定写入 _pxx.md）
# 确认后：--apply（须已蒸馏备忘）
```

| 可删条件（默认）         | 说明                                          |
| ------------------------ | --------------------------------------------- |
| `{owner}{seq}-{slug}.md` | **禁止**删 `TASK.md`、`{owner}.md`、`_pxx.md` |
| 无 `⭕️`/`⚠️`/`⛔️`        | 仅 `✅`/`❎`                                  |
| 不在 `TASK.md` 活跃板    |                                               |
| 非主题续作强制文件       |                                               |

有可删 → 先记备忘再删并清死链，再开新账。无可删 → 注明「台账清理：无可删项」。

### 任务 ID（多人防冲突 · 强制）

| 规则         | 说明                                                                |
| ------------ | ------------------------------------------------------------------- |
| **新任务**   | `{owner}{seq}-{slug}`。**禁止**只写 `koujianfeng1`                  |
| `owner`      | `git config user.name` 规范化（小写、仅 `[a-z0-9]`）                |
| `seq`        | 现存 `{owner}{数字}-*.md` 最大 + 1；**无则从 1**                    |
| `slug`       | 英文 kebab，2～4 词                                                 |
| **禁止**     | 全局 `Pnn`；无 slug 的 `{owner}{seq}.md`（≠ 个人备忘 `{owner}.md`） |
| **个人备忘** | `{owner}.md` 长期约定，不进看板                                     |
| **历史 Pxx** | 默认只读；用户清档时可删，约定进 `_pxx.md`；**禁止**再开新 P        |

### `TASK.md`：按人 → 按状态（降冲突 + 防膨胀）

| 真源         | 职责                                            |
| ------------ | ----------------------------------------------- |
| `{id}.md`    | 单次任务档案（可归档删除）                      |
| `{owner}.md` | 个人长期备忘                                    |
| `TASK.md`    | **仅活跃**；`## {owner}` → `### ⭕️ \| ⚠️ \| ⛔️` |

- **只改自己的 `## {owner}`**；`✅`/`❎` 出看板
- 禁止改别人的节、禁止把索引当编年史

### 状态符号（禁止 `- [ ]`）

| 符号 | 含义                         |
| ---- | ---------------------------- |
| `✅` | 已完成                       |
| `⚠️` | 部分完成                     |
| `⭕️` | 待实现                       |
| `⛔️` | 阻塞（须原因；仍属本仓义务） |
| `❎` | FE 不跟 / 确认不做           |

纯后端/等字典 → `❎`，禁止用 `⛔️` 冒充本仓阻塞。

### 确认队列（统一 waitConfirm · 业务仓升格）

**不再分 waitRD / waitConfirm 双目录。** 一律 `docs/waitConfirm/<owner>/`。开 QA 前自检：合同已写死 / 纯 BE / 复读「是否按设计」→ **禁止开 QA**。细则同前版九项/七项与 `waitconfirm:ready`。

### 上游文档增量（Skill）

合同仓有新 commit → 侦测快照 → **先**归档清理 → 开 `{owner}{seq}-{slug}` → 逐条实现+CDP+commit。见 [rule-fe-be-doc-sync](../rule-fe-be-doc-sync/)。

## 验收清单

- [ ] 「实现」类请求会先建 `{id}.md`
- [ ] 开新台账前会蒸馏 `{owner}.md` 并跑 cleanup（默认不要求满 30 天）
- [ ] 无「已归档索引」「已用最大序号」；删光后 seq 可从 1
- [ ] ID 为 `{owner}{seq}-{slug}`；无全局新 `Pxx`
- [ ] `TASK.md` 仅活跃项
- [ ] 若启用确认队列：仅 `docs/waitConfirm/<owner>/`
