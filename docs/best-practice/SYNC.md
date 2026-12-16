# 本仓 `.cursor` ↔ `docs/best-practice` 同步表

> **硬约束**：本仓库里**已经存在**的 Cursor Rules / Skills，必须在 `docs/best-practice` 有对应模块，且**改一边就要改另一边**。  
> 参考接入模块（本仓尚无独立 `.cursor` 文件）不强制回写 `.cursor`，但一旦落地成 rule/skill，必须立刻登记本表。

权威约定见 [`.cursor/rules/best-practice-sync.mdc`](../../.cursor/rules/best-practice-sync.mdc)。  
巨石拆分见 [_decomposition/README.md](./_decomposition/README.md)。

## 已落地（必须双向同步）

| 本仓真源（`.cursor` / 随包分发）                                 | best-practice 模块                                                                                                                                  | 备注                                         |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `.cursor/rules/best-practice-sync.mdc`                           | [SYNC.md](./SYNC.md) + [README.md](./README.md)                                                                                                     | 同步机制                                     |
| `.cursor/rules/project-context.mdc`                              | [rule-project-context](./rule-project-context/)                                                                                                     | 瘦身壳 + 模块化索引                          |
| `apps/kv3-admin/.cursor/rules/project-context.mdc`               | [rule-project-context](./rule-project-context/) + [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/) + [admin-parity](./admin-parity/) | 管理端摘要（金标）                           |
| `apps/kr-admin/.cursor/rules/project-context.mdc`                | [rule-project-context](./rule-project-context/) + [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/) + [admin-parity](./admin-parity/) | React 四生摘要                               |
| `apps/kr-admin/.cursor/rules/custom-columns-react-pattern.mdc`   | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | r-custom-columns                             |
| `apps/kr-admin/.cursor/skills/custom-columns/SKILL.md`           | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           |                                              |
| `apps/kr-admin/.cursor/skills/filter-panel-demo/SKILL.md`        | [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/)                                                                                     |                                              |
| `apps/kr-admin/.cursor/rules/project-structure.mdc`              | [rule-project-structure](./rule-project-structure/)                                                                                                 |                                              |
| `apps/kr-admin/.cursor/rules/mock-isolation.mdc`                 | [rule-mock-isolation](./rule-mock-isolation/)                                                                                                       |                                              |
| `apps/kr-admin/.cursor/rules/entity-selector.mdc`                | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/kr-admin/.cursor/skills/selector/SKILL.md`                 | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/kr-admin/.cursor/rules/user-visible-copy.mdc`              | [rule-user-visible-copy](./rule-user-visible-copy/)                                                                                                 |                                              |
| `apps/kr-admin/.cursor/rules/api-contract.mdc`                   | [rule-api-contract](./rule-api-contract/)                                                                                                           |                                              |
| `apps/kr-admin/.cursor/rules/task-ledger.mdc`                    | [rule-task-ledger](./rule-task-ledger/)                                                                                                             | 开账前归档（同 kv3）                         |
| `apps/kv2-admin/.cursor/rules/project-context.mdc`               | [rule-project-context](./rule-project-context/) + [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/) + [admin-parity](./admin-parity/) | Vue2 四生摘要                                |
| `apps/kv2-admin/.cursor/rules/custom-columns-vue2-pattern.mdc`   | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | v2-custom-columns                            |
| `apps/kv2-admin/.cursor/rules/element-ui-vs-plus.mdc`            | [rule-element-ui-vs-plus](./rule-element-ui-vs-plus/)                                                                                               | EU ↔ EP 移植与视觉对齐                       |
| `apps/kv2-admin/.cursor/skills/custom-columns/SKILL.md`          | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           |                                              |
| `apps/kv2-admin/.cursor/skills/filter-panel-demo/SKILL.md`       | [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/)                                                                                     |                                              |
| `apps/kv2-admin/.cursor/rules/project-structure.mdc`             | [rule-project-structure](./rule-project-structure/)                                                                                                 |                                              |
| `apps/kv2-admin/.cursor/rules/mock-isolation.mdc`                | [rule-mock-isolation](./rule-mock-isolation/)                                                                                                       |                                              |
| `apps/kv2-admin/.cursor/rules/entity-selector.mdc`               | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/kv2-admin/.cursor/skills/selector/SKILL.md`                | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/kv2-admin/.cursor/rules/user-visible-copy.mdc`             | [rule-user-visible-copy](./rule-user-visible-copy/)                                                                                                 |                                              |
| `apps/kv2-admin/.cursor/rules/api-contract.mdc`                  | [rule-api-contract](./rule-api-contract/)                                                                                                           |                                              |
| `apps/kv2-admin/.cursor/rules/task-ledger.mdc`                   | [rule-task-ledger](./rule-task-ledger/)                                                                                                             | 开账前归档（同 kv3）                         |
| `apps/ka-admin/.cursor/rules/project-context.mdc`                | [rule-project-context](./rule-project-context/) + [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/) + [admin-parity](./admin-parity/) | Angular 四生摘要                             |
| `apps/ka-admin/.cursor/rules/custom-columns-angular-pattern.mdc` | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | a-custom-columns                             |
| `apps/ka-admin/.cursor/skills/custom-columns/SKILL.md`           | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           |                                              |
| `apps/ka-admin/.cursor/skills/filter-panel-demo/SKILL.md`        | [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/)                                                                                     |                                              |
| `apps/ka-admin/.cursor/rules/project-structure.mdc`              | [rule-project-structure](./rule-project-structure/)                                                                                                 |                                              |
| `apps/ka-admin/.cursor/rules/mock-isolation.mdc`                 | [rule-mock-isolation](./rule-mock-isolation/)                                                                                                       |                                              |
| `apps/ka-admin/.cursor/rules/entity-selector.mdc`                | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/ka-admin/.cursor/skills/selector/SKILL.md`                 | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/ka-admin/.cursor/rules/user-visible-copy.mdc`              | [rule-user-visible-copy](./rule-user-visible-copy/)                                                                                                 |                                              |
| `apps/ka-admin/.cursor/rules/api-contract.mdc`                   | [rule-api-contract](./rule-api-contract/)                                                                                                           |                                              |
| `apps/ka-admin/.cursor/rules/task-ledger.mdc`                    | [rule-task-ledger](./rule-task-ledger/)                                                                                                             | 开账前归档（同 kv3）                         |
| `.cursor/rules/commit-message.mdc`                               | [rule-commit-message](./rule-commit-message/)                                                                                                       |                                              |
| `.cursor/rules/vue-standards.mdc`                                | [rule-vue-sfc-standards](./rule-vue-sfc-standards/)                                                                                                 |                                              |
| `.cursor/rules/monorepo-dev.mdc`                                 | [rule-monorepo-dev](./rule-monorepo-dev/)                                                                                                           |                                              |
| `.cursor/rules/agent-guardrails.mdc`                             | [rule-agent-guardrails](./rule-agent-guardrails/)                                                                                                   | 演进 + 澄清提问；context「演进原则」仅为摘要 |
| `apps/kv3-admin/.cursor/rules/custom-columns-vue3-pattern.mdc`   | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           |                                              |
| `apps/kv3-admin/.cursor/skills/custom-columns/SKILL.md`          | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           |                                              |
| `apps/kv3-admin/.cursor/skills/filter-panel-demo/SKILL.md`       | [rule-skill-admin-list-filter](./rule-skill-admin-list-filter/)                                                                                     |                                              |
| `.cursor/skills/theme-skin/SKILL.md`                             | [skill-theme-skin](./skill-theme-skin/)                                                                                                             | `@ku-utils/skin`                             |
| `.cursor/rules/hooks-guide.mdc`                                  | [rule-skill-hooks-composables](./rule-skill-hooks-composables/)                                                                                     |                                              |
| `.cursor/skills/hooks/SKILL.md`                                  | [rule-skill-hooks-composables](./rule-skill-hooks-composables/)                                                                                     |                                              |
| `.cursor/rules/material-upload.mdc`                              | [rule-skill-material-upload](./rule-skill-material-upload/)                                                                                         | 直传闸门/临签/元数据/上传列表                |
| `.cursor/skills/material-upload/SKILL.md`                        | [rule-skill-material-upload](./rule-skill-material-upload/)                                                                                         |                                              |
| `.cursor/skills/tooling/SKILL.md`                                | [skill-tooling-eslint-prettier-ts](./skill-tooling-eslint-prettier-ts/)                                                                             |                                              |
| `apps/kv3-admin/.cursor/rules/project-structure.mdc`             | [rule-project-structure](./rule-project-structure/)                                                                                                 | kv3-admin 目录约定                           |
| `apps/kv3-admin/.cursor/rules/mock-isolation.mdc`                | [rule-mock-isolation](./rule-mock-isolation/)                                                                                                       | 信封 code:0 / data                           |
| `apps/kv3-admin/.cursor/rules/entity-selector.mdc`               | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         | List 双模 + Popover 双入口                   |
| `apps/kv3-admin/.cursor/skills/selector/SKILL.md`                | [rule-skill-entity-selector](./rule-skill-entity-selector/)                                                                                         |                                              |
| `apps/kv3-admin/.cursor/rules/user-visible-copy.mdc`             | [rule-user-visible-copy](./rule-user-visible-copy/)                                                                                                 |                                              |
| `apps/kv3-admin/.cursor/rules/api-contract.mdc`                  | [rule-api-contract](./rule-api-contract/)                                                                                                           |                                              |
| `apps/kv3-admin/.cursor/rules/task-ledger.mdc`                   | [rule-task-ledger](./rule-task-ledger/)                                                                                                             | 精简台账 + 开账前归档                        |
| `.cursor/skills/task-ledger-archive/SKILL.md`                    | [rule-task-ledger](./rule-task-ledger/)                                                                                                             | 蒸馏个人备忘再删已收口台账                   |
| `scripts/check-task-ledger-cleanup.mjs`                          | [rule-task-ledger](./rule-task-ledger/)                                                                                                             | `pnpm taskledger:cleanup`（默认 days=0）     |
| `packages/custom-columns/rules/custom-columns-vue3-pattern.mdc`  | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | 随包分发（postinstall）                      |
| `packages/custom-columns/skills/custom-columns/SKILL.md`         | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | 随包分发（postinstall）                      |
| `packages/v2-custom-columns/rules/v2-custom-columns-pattern.mdc` | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | 随包分发（postinstall）                      |
| `packages/v2-custom-columns/skills/v2-custom-columns/SKILL.md`   | [rule-skill-custom-columns](./rule-skill-custom-columns/)                                                                                           | 随包分发（postinstall）                      |

## 参考模块（本仓尚无独立 rule/skill）

| best-practice 模块                            | 说明                   | 落地后动作           |
| --------------------------------------------- | ---------------------- | -------------------- |
| [rule-fe-be-doc-sync](./rule-fe-be-doc-sync/) | 合同与上游增量         | 按需升格；glb 依赖多 |
| [_decomposition](./_decomposition/)           | 拆分指南（非接入模块） | —                    |

## 全局机配置（`glb-*`）

| best-practice 模块                                            | 本机真源（参考）                                 | 说明 |
| ------------------------------------------------------------- | ------------------------------------------------ | ---- |
| [glb-chrome-debug-playwright](./glb-chrome-debug-playwright/) | `chrome-debug-playwright` + `~/bin/chrome-debug` |      |
| [glb-lark](./glb-lark/)                                       | `lark-*` + `lark-cli`                            |      |
| [glb-book-to-skill](./glb-book-to-skill/)                     | `book-to-skill`                                  |      |

## 外部仓对照（只读，勿当本仓同步义务）

| 仓                   | 典型路径                                                                                     | 对应 BP                                  |
| -------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------- |
| jx-dsp               | 巨石 `project-context.mdc`                                                                   | 拆分见 `_decomposition`；专题见 B 组模块 |
| oversea-creative-web | `project-context` + `project-structure` + `selector` + `mock-isolation` + `doc-backend-sync` | 拆分后范本                               |

## 自动校验

`scripts/check-bp-sync.mjs` 以本文件「已落地」表为唯一输入，检查三层：

1. **登记**：未登记 / 已失效 / 模块缺 README / 模块地图缺登记
2. **内容**（`scripts/bp-content-lint.mjs`）：反引号路径存在、globs 命中且 app 规则用相对路径、app 规则与随包副本无别栈专有写法、四端同名 rule/skill（含随包副本）二级标题一致
3. **配对**：改真源须同时改模块，改已落地模块须同时改任一真源；对侧已核对一致时用 trailer `BP-Sync-Reviewed: <对侧路径>` 豁免

| 时机           | 入口                                                           | 不一致时                          |
| -------------- | -------------------------------------------------------------- | --------------------------------- |
| Agent 每轮结束 | `.cursor/hooks.json` → `stop` 钩子（登记 + 内容 + 配对）       | 追加 followup，本任务内补齐另一侧 |
| `git commit`   | `.husky/pre-commit`（登记 + 内容）+ `commit-msg`（配对）       | 拒绝提交                          |
| PR / push main | `.github/workflows/ci.yml`「Best-practice sync」（逐提交配对） | CI 失败                           |
| 手动           | `pnpm check:bp-sync`                                           | 列出问题                          |

脚本只兜机械可判的部分；语义一致仍由 [best-practice-sync.mdc](../../.cursor/rules/best-practice-sync.mdc) 约束——改任一侧都对照真实代码核对另一侧，禁止为过检查做无意义改动或滥用 trailer。

## Agent 操作清单

改本仓 `.cursor/rules|skills` 或随包分发的 `packages/<包>/rules|skills` → 更新对应 BP 模块。  
改已落地 BP 模块 → 回写 `.cursor`。  
新增参考模块并在业务仓落地 `.cursor` 后 → 升格 SYNC 上表。
