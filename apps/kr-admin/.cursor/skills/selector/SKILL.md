---
name: selector
description: >-
  在 kr-admin 新建或改造分页实体选择器（XxxList 双模 + XxxPopoverSelector 双入口 + 薄壳 DialogPopoverXxx / DialogSelectXxx）。
  挑业务实体、对照 schoolResource 金标、写 Demo 时使用。
---

# 实体选择器接入

开始前阅读：

- 规则：`.cursor/rules/entity-selector.mdc`（金标细节真源）
- 列表指南：`docs/admin-list-page-pattern.md`
- **金标真源**：`src/modules/_example/schoolResource/_module/SchoolResourceList.tsx` + `DialogSelectSchoolResource.tsx` + `DialogPopoverSchoolResource.tsx` + `SchoolPopoverSelector.tsx`
- 最佳实践：仓库根 `docs/best-practice/rule-skill-entity-selector/`

Demo 仅 `VITE_APP_USE_EXAMPLE=1`；生产必须 `0`。

## 命名（强制）

| 用途                                      | 命名                                                         |
| ----------------------------------------- | ------------------------------------------------------------ |
| 列表双模                                  | **`XxxList.tsx`**                                            |
| 控件（双入口，受控 `value` / `onChange`） | **`XxxPopoverSelector.tsx`**                                 |
| 简易浮层壳                                | **`DialogPopoverXxx.tsx`**                                   |
| 抽屉薄壳                                  | **`DialogSelectXxx.tsx`**                                    |
| 禁止再增                                  | 仅抽屉的 `XxxSelector.tsx`（kr 已删 `SchoolSelector`）       |
| Demo                                      | `XxxSelectorDemoLayer.tsx` + `DialogEditXxxSelectorDemo.tsx` |

## List 双模（强制）

**禁止**在 `DialogSelectXxx` / `DialogPopoverXxx` 内写表格；筛选 + 表 + 分页 + 勾选全在 `XxxList`。

### `XxxList` 选择器 props

`enableSelector` / `isMultiple` / `inDialog` / `inPopover` / `paginated` / `popoverPagerTo` / `checkedRows` / `defaultPageSize` / 业务锁定筛选项；回调 `onChange` / `onLoaded` / `onLoadFailed`

### 行为要点

- `useTableQuery({ immediate: !enableSelector })`；表高 `inPopover` 固定 260，否则 `useAdminTableMaxHeight(pageSelector, inDialog ? 360 : 400)`
- 筛项锁定：`disabled`，**禁止**条件渲染藏掉；`transformQuery` 写死约束
- 有写接口 → 选择器态保留新建（操作列表头同形文案按钮）/ 行内编辑删除；勿卸 Dialog
- `onError` → `onLoadFailed?.()`；`Table` 的 `locale.emptyText` 按 `tableLoadFailed` 出失败态 + 重试

### `DialogSelectXxx` 薄壳

- antd `Drawer` `className="drawer-model-selector"` + `footer`；`open` 受控，`onConfirm` / `onCancel` 回传
- 内挂 `<XxxList enableSelector inDialog onChange={…} />`；`destroyOnHidden` 关闭即销毁
- **禁止**壳内 `useTableQuery`；打开瞬间 `useEffect` 快照已选

## Popover 双入口（强制）

对外控件必须是 `XxxPopoverSelector`：**点输入 → `DialogPopoverXxx`（简易浮层）；点右侧图标 → `DialogSelectXxx`（完整抽屉）**；两弹层均由 `open` 受控。

### `DialogPopoverXxx` 简易浮层

- **`createPortal` 到 body** + zIndex 高于 antd Modal（≈1100；建议 ≥ Modal+100 或沿用 ≥2000 级固定值 / token，勿写死 5200 为「必须」）；Modal 内打开也须置顶；锚定触发器；**无 header**
- Esc：面板 `stopPropagation` + `preventDefault` 后关闭（避免关掉外层 Modal）；`show` 幂等——已打开再点输入只重定位，不重置勾选
- 点外侧关闭勿整段忽略 `.ant-modal-root`（仅放过 select/picker 下拉）
- 仅挂 `<XxxList enableSelector inPopover paginated popoverPagerTo … />`
- 底栏：重置左，关闭 + 确定右；**无顶部分割线**
- 分页 portal 到 footer 重置旁；多选「已勾」在 List 内筛区与表之间左对齐
- 确定后才 `onConfirm(...)`
- Drawer：`closable={{ placement: 'end' }}`（关闭在右；默认 start 会挤在 title 左侧）

### `XxxPopoverSelector`

- 假 antd `Select`：`open={false}` + `onOpenChange` 开浮层；右侧图标开抽屉
- 多选 `maxTagCount={1}` + `Popover` 悬浮 tags 浮层
- 值：`{ id, label, item }`（`id: string`）

## CR 清单

- [ ] 表格逻辑只在 `XxxList` 一份
- [ ] `DialogSelectXxx` / `DialogPopoverXxx` 无 `useTableQuery`
- [ ] 控件是 `XxxPopoverSelector`（双入口），未新建仅抽屉 `XxxSelector`
- [ ] 浮层 createPortal body、zIndex 高于 antd Modal（非写死 5200），Modal 内打开仍置顶；Esc `stopPropagation` 不关外层 Modal；`show` 幂等不重置勾选；Drawer `closable.placement: 'end'`
- [ ] 浮层无 header；底栏重置左、关闭+确定右、无顶部分割线；分页在 footer；多选「已勾」在表上方左侧
- [ ] 接口支持新建/编辑/删除 → 选择器态同样可操作；新建在操作列表头且与页面态同形
- [ ] 筛项 lock 用 disabled，不藏
- [ ] Demo：筛选单多选 + DialogEdit
- [ ] `pnpm --filter @ku-utils/kr-admin typecheck`
