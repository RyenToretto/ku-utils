# 接入 Prompt：rule-task-ledger

请落地任务台账规范（来源：ku-utils `docs/best-practice/rule-task-ledger`）。

## 目标

1. 添加 `.cursor/rules/task-ledger.mdc`（或写入精简版并链到 `docs/task/`）；接入 `.cursor/skills/task-ledger-archive/SKILL.md`（可复制本仓 skill）。
2. 约定：
   - 任务 ID = `{owner}{seq}-{slug}`，**禁止**全局 `P1/P2/Pxx`，**禁止**无 slug 的 `{owner}{seq}.md`；取号扫**现存** `{owner}{数字}-*.md`，无则从 **1**
   - 个人备忘 个人备忘文件 `{owner}.md`（目录为该 app 的 `docs/task/`）：开账前蒸馏长期约定；**禁止**「已归档索引」「已用最大序号」
   - 正文台账 `{id}.md`（台账目录内）= 单次任务档案（可删）
   - `TASK.md` = **按人 → 按状态** 的活跃看板；完成/`❎` 出索引
   - **开新台账前**归档：全收口 + 不在活跃板 → 可删（默认不要求满 30 天；可选 `--days 30`）；永不删 `TASK.md` / `{owner}.md`；历史 `Pxx` 仅用户明确清档时可删（`--include-pxx` → `_pxx.md`）
   - emoji 状态、FE/BE 分流
3. 若有独立合同仓：加 skill `doc-backend-sync`（侦测上游 SHA → 先 archive/cleanup → 开 `{owner}{seq}-{slug}` → 逐条提交），见 [rule-fe-be-doc-sync](../rule-fe-be-doc-sync/)。
4. 若启用确认队列：**统一** `docs/waitConfirm/<owner>/`；**不要**再开 waitRD；**合同仓已写死 / 纯 BE / 「是否按设计冻结」复读题禁止开 QA**。
5. 库型仓可裁剪为「changelog + issue」，须在 context 声明「本仓不使用 docs/task」。

## 完成后

给出 rule / skill 路径、台账目录、ID 示例、个人备忘约定、是否启用 waitConfirm、是否接入 `taskledger:cleanup`。
