---
name: task-ledger-archive
description: >-
  开个人新台账前归档旧任务：扫描各 app docs/task 下 {owner}{n}-*.md（及用户要求时的 Pxx），
  蒸馏长期约定到个人备忘 {owner}.md 或 _pxx.md，再删除可删台账。
  禁止维护「已归档索引」与「已用最大序号」。Use when creating a new task ledger,
  cleaning docs/task, or user asks to archive personal / Pxx task files in ku-utils.
---

# 个人 / 历史台账归档（ku-utils）

对齐各 app `.cursor/rules/task-ledger.mdc`「开新台账前 · 本人清理」与
`docs/best-practice/rule-task-ledger/`。巡检脚本：`scripts/check-task-ledger-cleanup.mjs`。

## 何时执行

- 为本 owner **新建** `{owner}{seq}-{slug}.md`（位于 apps/<app>/docs/task/） 之前（强制）
- 用户明确要求「清理 / 归档个人 task / 含 Pxx / 干净开局」
- 同会话已对本 owner+app 跑过一轮且无新完成项 → 可跳过

## 文件约定（每个 admin app 各自一份 `docs/task/`）

| 路径                     | 用途                                                       |
| ------------------------ | ---------------------------------------------------------- |
| `{owner}{seq}-{slug}.md` | 单次任务台账（可删）                                       |
| `{owner}.md`             | **个人备忘**（长期；无数字；不进活跃看板）                 |
| `_pxx.md`                | 历史 `Pxx` 备忘（仅用户要求清 P 时用；**禁止**再开新 Pnn） |
| `Pxx-*.md`               | 默认保留；用户明确清档且无开放态时可删                     |
| `TASK.md`                | 只维护活跃行                                               |

## 个人备忘模板（无则创建）

```markdown
# {owner} · 个人台账备忘

> 开新 `{owner}{seq}-{slug}` 前按 task-ledger-archive 维护。

## 长期约定与坑

（只写尚未写入 rules/skills 的指针；禁止粘贴整份旧台账；
**禁止**「已归档索引」；**禁止**「已用最大序号」——取号只看现存 `{owner}{n}-*.md`，无则从 1）
```

## 判定清单

1. 表格状态列（或 `- [ ]`）有 `⭕️`/`⚠️`/`⛔️` → **保留**。
2. `TASK.md` 活跃板仍链接 → **保留**。
3. 其余已收口 → **删除候选**；先蒸馏必要约定到 `{owner}.md`（或 `_pxx.md`）。
4. **禁止**记已归档索引 / 已用最大序号。
5. 脚本：`pnpm taskledger:cleanup -- --app <app> --owner <owner>`（默认 `days=0`）；用户要求清 P 时加 `--include-pxx`；确认后 `--apply`。

## Agent 最短路径

1. 规范化 `owner`；选定 `app`（或四端都扫）
2. 跑 cleanup 列出 DELETE；读候选正文 → 更新个人备忘
3. `--apply` 或 `git rm`；清 `TASK.md` 死链
4. 取号：`max(现存 {owner}{n}-*.md) + 1`，无则 **1** → 开新台账
