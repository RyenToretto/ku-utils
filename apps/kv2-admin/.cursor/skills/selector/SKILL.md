---
name: selector
description: >-
  在 kv2-admin 新建或改造分页实体选择器（XxxList 双模 + XxxPopoverSelector 双入口 + 薄壳 DialogPopoverXxx / DialogSelectXxx）。
  挑业务实体、对照 schoolResource 金标、写 Demo 时使用。
---

# 实体选择器接入

开始前阅读：

- 规则：`.cursor/rules/entity-selector.mdc`（金标细节真源）
- 列表指南：`docs/admin-list-page-pattern.md`
- **金标真源**：`src/modules/_example/schoolResource/_module/SchoolResourceList.vue` + `DialogSelectSchoolResource.vue` + `DialogPopoverSchoolResource.vue` + `SchoolPopoverSelector.vue`
- 最佳实践：仓库根 `docs/best-practice/rule-skill-entity-selector/`

Demo 仅 `VITE_APP_USE_EXAMPLE=1`；生产必须 `0`。

## 命名（强制）

| 用途           | 命名                                                         |
| -------------- | ------------------------------------------------------------ |
| 列表双模       | **`XxxList.vue`**                                            |
| 控件（双入口） | **`XxxPopoverSelector.vue`**                                 |
| 简易浮层壳     | **`DialogPopoverXxx.vue`**                                   |
| 抽屉薄壳       | **`DialogSelectXxx.vue`**                                    |
| 禁止再增       | 仅抽屉的 `XxxSelector.vue`（kv2 已删 `SchoolSelector`）      |
| Demo           | `XxxSelectorDemoLayer.vue` + `DialogEditXxxSelectorDemo.vue` |

## List 双模（强制）

**禁止**在 `DialogSelectXxx` / `DialogPopoverXxx` 内写表格；筛选+表+分页+勾选全在 `XxxList`。

### `XxxList` 选择器 props

`enableSelector` / `isMultiple` / `inDialog` / `inPopover` / `paginated` / `popoverPagerTo` / `enableCache` / `checkedIds` / `defaultPageSize` / 业务锁定筛选项

### 行为要点

- 页面态：`useAdminTableMaxHeight` + `useTableQuery({ immediate: true, refreshOnActivated: true })`
- 选择器态：`useDrawerPickListMaxHeight`（`inDialog`）/ 压缩表高（`inPopover`）+ `immediate: false`；`show()` 后 `search(true)`
- 筛项锁定：`:disabled`，**禁止** `v-if` 藏掉
- 有写接口 → 选择器态保留新建（操作列表头同形文案按钮）/ 行内编辑删除；勿卸 Dialog
- `onError` → `emit('load-failed')`；`#empty` 按 `tableLoadFailed` 失败态 + 重试

### `DialogSelectXxx` 薄壳

- Element UI `el-drawer` `custom-class="drawer-model-selector"` + 内容区底部 `.do-drawer__foot_btn` + `show()`
- 内挂 `<XxxList enable-selector in-dialog @change @loaded />`
- **禁止**外壳 `v-loading`；**禁止**壳内 `useTableQuery`
- `@opened` → `listRef.remeasureAfterLayout()`

## Popover 双入口（强制）

对外控件必须是 `XxxPopoverSelector`：**点输入 → `DialogPopoverXxx`（简易浮层）；点右侧图标 → `DialogSelectXxx`（完整抽屉）**。

### `DialogPopoverXxx` 简易浮层

- **挂 body** + `PopupManager.nextZIndex()`（Element UI；须压过同会话 el-dialog/drawer，禁止写死 5200）；Modal 内打开也须置顶；锚定触发器；**无 header**
- Esc：面板 `@keydown.esc.stop.prevent` 关闭（避免关掉外层 Modal）；`show` 幂等——已打开再点输入只重定位，不重置勾选
- `useDomPortal` / 迁走节点：卸载须 `el.remove()`（Vue 2 不会清理已迁走的节点）
- 仅挂 `<XxxList enable-selector in-popover :paginated :popover-pager-to … />`
- 底栏：重置左，关闭 + 确定右；**无顶部分割线**
- 分页 portal 到 footer 重置旁；多选「已勾」在 List 内筛区与表之间左对齐
- 确定后才 `emit('change')`；`defineExpose({ show })`

### `XxxPopoverSelector`

- 假 `el-select` + popper 隐藏；`@visible-change` → `DialogPopoverXxx.show(值, anchor)`；图标 → `DialogSelectXxx.show(值)`
- 多选 collapse-tags + hover tags 浮层
- `v-model`（Vue 2 `value` + `input`）: `{ id, label, item }`（`id: string`）

## CR 清单

- [ ] 表格逻辑只在 `XxxList` 一份
- [ ] `DialogSelectXxx` / `DialogPopoverXxx` 无 `useTableQuery`
- [ ] 控件是 `XxxPopoverSelector`（双入口），未新建仅抽屉 `XxxSelector`
- [ ] 浮层挂 body、层级用 `PopupManager.nextZIndex()`（无写死 5200），Modal 内打开仍置顶；Esc `.stop.prevent` 不关外层 Modal；`show` 幂等不重置勾选；`useDomPortal` 卸载 `el.remove()`
- [ ] 浮层无 header；底栏重置左、关闭+确定右、无顶部分割线；分页在 footer；多选「已勾」在表上方左侧
- [ ] 接口支持新建/编辑/删除 → 选择器态同样可操作；新建在操作列表头且与页面态同形
- [ ] 筛项 lock 用 disabled，不藏
- [ ] Demo：筛选单多选 + DialogEdit
- [ ] `pnpm --filter @ku-utils/kv2-admin typecheck`
