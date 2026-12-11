---
name: selector
description: >-
  在 ka-admin 新建或改造分页实体选择器（xxx-list 双模 + xxx-popover-selector CVA 双入口 + 薄壳 dialog-popover-xxx / dialog-select-xxx）。
  挑业务实体、对照 schoolResource 金标、写 Demo 时使用。
---

# 实体选择器接入

开始前阅读：

- 规则：`.cursor/rules/entity-selector.mdc`（金标细节真源）
- 列表指南：`docs/admin-list-page-pattern.md`
- **金标真源**：`src/modules/_example/schoolResource/_module/school-resource-list.ts` + `dialog-select-school-resource.ts` + `dialog-popover-school-resource.ts` + `school-popover-selector.ts`
- 最佳实践：仓库根 `docs/best-practice/rule-skill-entity-selector/`

Demo 仅开发态 `useExample`；生产构建换 stubs。

## 命名（强制）

| 用途                                   | 命名                                                              |
| -------------------------------------- | ----------------------------------------------------------------- |
| 列表双模                               | **`xxx-list.ts`**                                                 |
| 控件（双入口，`ControlValueAccessor`） | **`xxx-popover-selector.ts`**                                     |
| 简易浮层壳                             | **`dialog-popover-xxx.ts`**                                       |
| 抽屉薄壳                               | **`dialog-select-xxx.ts`**                                        |
| 禁止再增                               | 仅抽屉的 `xxx-selector.ts`（ka 已删 `school-selector`）           |
| Demo                                   | `xxx-selector-demo-layer.ts` + `dialog-edit-xxx-selector-demo.ts` |

## List 双模（强制）

**禁止**在 `dialog-select-xxx` / `dialog-popover-xxx` 内写表格；筛选 + 表 + 分页 + 勾选全在 `xxx-list`。

### `xxx-list` 选择器 inputs

`enableSelector` / `isMultiple` / `inDialog` / `inPopover` / `paginated` / `popoverPagerTo` / `checkedRows` / `defaultPageSize` / 业务锁定筛选项

### 行为要点

- `injectTableQuery({ immediate: false })`；`ngOnInit` 回显 `checkedRows` 后 `query.reset(initialFilters(), defaultPageSize())`
- 筛项锁定：`[nzDisabled]`，**禁止** `@if` 藏掉；`transformQuery` 写死约束
- 有写接口 → 选择器态保留新建（操作列表头同形文案按钮）/ 行内编辑删除；勿卸 dialog
- `onError` → `loadFailed.emit()`；表体按 `tableLoadFailed()` 出失败态 + 重试

### `dialog-select-xxx` 薄壳

- `nz-drawer` `nzWrapClassName="drawer-model-selector"` + footer；`[open]` 驱动，`(confirmed)` / `(cancelled)` 回传
- 内容 `*nzDrawerContent` 挂 `<ka-xxx-list [enableSelector]="true" [inDialog]="true" (selectionChange)>`
- **禁止**壳内 `injectTableQuery`；打开瞬间 `untracked` 快照已选

## Popover 双入口（强制）

对外控件必须是 `xxx-popover-selector`：**点输入 → `dialog-popover-xxx`（简易浮层）；点右侧图标 → `dialog-select-xxx`（完整抽屉）**；两弹层均由 `[open]` 驱动。

### `dialog-popover-xxx` 简易浮层

- **CDK Overlay + TemplatePortal**（与 nz-modal 同层），靠创建顺序叠放，**禁止**硬编码 z-index（如 5200）；**禁止**模板节点手工 `appendChild` 到 body（销毁不回收迁走节点；确需迁移须 `onCleanup` 里 `remove()`，优先 PortalOutlet）
- 锚定 `[anchor]`；**无 header**；`outsidePointerEvents` 关闭（勿整段忽略 cdk-overlay）
- Esc：`overlayRef.keydownEvents()` 过滤 `Escape`，`preventDefault` + `stopPropagation` 后 `cancelled.emit()`（避免关掉外层 Modal）；dispose 时取消订阅
- 仅挂 `<ka-xxx-list [enableSelector]="true" [inPopover]="true" [paginated] [popoverPagerTo] …>`
- 底栏：重置左，关闭 + 确定右；**无顶部分割线**
- 分页投影到 footer 重置旁；多选「已勾」在 list 内筛区与表之间左对齐
- 确定后才 `confirmed.emit(...)`
- 抽屉关闭在右：桥接 CSS `row-reverse`（对齐 antd `closable.end`）

### `xxx-popover-selector`

- 假 `nz-select`：`(nzOpenChange)` → `setOpenState(false)` + 开浮层；右侧图标开抽屉
- 视图含 `ngModel` 时 `viewProviders: [{ provide: ControlContainer, useValue: null }]`
- 值：`{ id, label, item }`（`id: string`）；必填用 `requiredPick`

## CR 清单

- [ ] 表格逻辑只在 `xxx-list` 一份
- [ ] `dialog-select-xxx` / `dialog-popover-xxx` 无 `injectTableQuery`
- [ ] 控件是 `xxx-popover-selector`（双入口），未新建仅抽屉 `xxx-selector`
- [ ] 浮层走 CDK Overlay（非 body appendChild、无硬编码 z-index），Modal 内打开仍置顶；Esc `stopPropagation` 不关外层 Modal
- [ ] 抽屉关闭在标题右侧
- [ ] 浮层无 header；底栏重置左、关闭+确定右、无顶部分割线；分页在 footer；多选「已勾」在表上方左侧
- [ ] 接口支持新建/编辑/删除 → 选择器态同样可操作；新建在操作列表头且与页面态同形
- [ ] 筛项 lock 用 disabled，不藏
- [ ] Demo：筛选单多选 + dialog-edit
- [ ] `pnpm --filter @ku-utils/ka-admin typecheck`
