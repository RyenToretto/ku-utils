# rule-skill-entity-selector — 实体选择器

> **已落地**：`apps/{kv3,kv2,kr,ka}-admin/.cursor/rules/entity-selector.mdc` + `skills/selector/SKILL.md`  
> **来源**：oversea `selector-best-practices`（取其精华：List 双模、写能力、筛项锁定、薄壳、Demo；去其糟粕：不强制 vue-i18n、不照搬 `0000`/`result`、不引入 HTTP 适配层）。  
> **金标**：kv3 `SchoolPopoverSelector`（Popover 双入口）；其余三端规则先对齐，代码随后迁移。  
> **同步**：改本模块或 `.cursor` 须双向更新，见 [SYNC.md](../SYNC.md)。

**类型**：Cursor Rule + Skill（`.mdc` + `SKILL.md`）

## 本仓落点

| 路径                                                                           | 说明                                                                                                                              |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `apps/kv3-admin/.cursor/rules/entity-selector.mdc`                             | List 双模 + Popover 双入口硬约束（语义真源）                                                                                      |
| `apps/kv3-admin/.cursor/skills/selector/SKILL.md`                              | 新建选择器步骤                                                                                                                    |
| `schoolResource` List + DialogSelect + DialogPopover + SchoolPopoverSelector   | 金标样板（四端均已删仅抽屉 `SchoolSelector`，消费方一律 `SchoolPopoverSelector`）                                                 |
| `schoolSelector` Demo                                                          | `/example/school-selector/demo`                                                                                                   |
| `apps/{kv2,kr,ka}-admin/.cursor/rules/entity-selector.mdc` + `skills/selector` | 四生同名同标题；kr 浮层/抽屉由 `open` 受控 + `onConfirm`，ka 控件为 CVA、浮层/抽屉由 `[open]` 驱动；kv2 为 Element UI `el-drawer` |

## 推进接入分数

| 维度         | 分         | 说明                                |
| ------------ | ---------- | ----------------------------------- |
| 覆盖度       | 24/25      | oversea 金标细节已落入 rule         |
| 可执行性     | 24/25      | 命名 / 禁止项 / 写能力可检查        |
| 可移植性     | 18/25      | 依赖 TableWrap/DoFilterPanel 等同族 |
| Agent 可触发 | 14/15      | globs + skill                       |
| 单一真源     | 9/10       | kv3 合同与 oversea 分表写清         |
| **合计**     | **89/100** |                                     |

## 最佳实践（精炼）

### 何时必须用

挑业务实体（有 list/page、有展示名）→ `XxxPopoverSelector`。禁止手填 `*Id`。无选择器先建再引用。

### 分页 → List 双模 + Popover 双入口

| 文件                 | 职责                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------ |
| `XxxList`            | **唯一**表格逻辑；`enableSelector` 分叉；`inDialog` / `inPopover` 两种选择器形态           |
| `XxxPopoverSelector` | **对外控件（金标）**：点输入 → 简易 Popover；点右侧图标 → Drawer；受控值，可直接进表单项   |
| `DialogPopoverXxx`   | 简易浮层薄壳，内挂 List（`inPopover`）；无 header                                          |
| `DialogSelectXxx`    | 完整抽屉薄壳，内挂 List（`inDialog`）；Vue 用 `show()`，React / Angular 由父级 `open` 受控 |
| 旧 `XxxSelector`     | 仅抽屉控件，四端已删；新代码禁止再增                                                       |

扩展名按栈：Vue `.vue`、React `.tsx`、Angular kebab-case `.ts`（`xxx-popover-selector` / `dialog-popover-xxx`）。**禁止**命名 `XxxSelect` / `XxxPicker` / `DrawerSelectXxx`；禁止 Dialog 内第二套表；禁止远程下拉截断首屏冒充分页。

### Popover 双入口要点

- 双入口：点输入 → `DialogPopoverXxx`；点右侧图标 → `DialogSelectXxx`（写能力 / 宽表走抽屉）
- 浮层**无 header**；底栏**重置左、关闭 + 确定右**，**无顶部分割线**
- **叠层（强制）**：浮层须压过 Modal / Drawer。挂载按栈：
  - Vue 3 / Vue 2 / React：portal 到 `body`（`Teleport` / `useDomPortal` / `createPortal`）时，层级用框架机制（Element Plus `useZIndex`、Element UI `PopupManager`，或高于 Modal 的层级）
  - Angular：**CDK Overlay + TemplatePortal**（与 `nz-modal` 同属 `.cdk-overlay-container`），靠 pane 创建顺序叠放，**禁止**硬编码 5200 等 z-index。**禁止**模板节点手工 `appendChild` 到 body（销毁只摘宿主，迁走的节点不会回收）；确需迁移节点（如分页投影）须在销毁 / 重置时手动 `remove()`，优先 PortalOutlet
- **Esc（强制）**：关闭浮层须 `stopPropagation`，避免同时关掉外层 Modal；Angular 用 `overlayRef.keydownEvents()` 过滤 `Escape`
- 分页（`paginated` 可关）由 List 内 pager 经 `popoverPagerTo` 到 footer 重置旁；浮层内不再出 sizes 下拉
- 多选「已勾 N 项」写在 List 内、筛区与表之间，**左对齐**
- **抽屉关闭在右**：React `closable={{ placement: 'end' }}`；Angular 桥接 CSS `flex-direction: row-reverse`（默认关闭在左、紧挨 title）
- 确定后才回传；Vue `defineExpose({ show })`，React / Angular 由 `open` 受控并在打开瞬间快照已选
- 假 select 的 tags 回显 / 悬浮 tags 浮层并入 `XxxPopoverSelector`，不再单列仅抽屉控件

### 选择器态硬约束

- 筛项同形保留；锁定用禁用态（`:disabled` / `disabled` / `[nzDisabled]`），禁条件渲染藏掉
- 有写接口 → 操作列表头「新建」同形文案按钮 + 行内编辑删除；禁卸 Dialog
- 加载失败必须回调（`load-failed` / `onLoadFailed` / `loadFailed`）+ 表体失败态与重试；薄壳勿再叠 loading
- 抽屉表高：Vue 用 `useDrawerPickListMaxHeight`；React / Angular 用 `useAdminTableMaxHeight` / `injectAdminTableMaxHeight` 并按 `inDialog` / `inPopover` 调小基准

### 回传

`{ id: string, label, item }`；单选对象/`null`，多选数组。

### Demo

独立页：筛选单选+多选各一枚 `XxxPopoverSelector` + `DialogEditXxxSelectorDemo`（内用同一控件）。门控 `VITE_APP_USE_EXAMPLE`：开发 `1`，生产必须 `0`（Angular 为 `environment.useExample`，生产构建用 fileReplacements 换 stubs）。

## 验收清单

- [ ] 外键无手填 ID
- [ ] 分页实体只有一份 List 逻辑
- [ ] 对外控件为 `XxxPopoverSelector`（双入口），未新增仅抽屉控件
- [ ] 浮层挂载正确（Vue Teleport / React portal 用框架层级；Angular CDK Overlay、禁止 body appendChild 与硬编码 z-index），Modal 内打开仍置顶；Esc `stopPropagation` 不关外层 Modal
- [ ] 抽屉关闭在标题右侧（antd `closable.end` / ng-zorro 桥接 CSS）
- [ ] 浮层无 header、底栏重置左 / 关闭确定右 / 无顶部分割线、分页在 footer
- [ ] 选择器态可写（若接口支持）且筛项不藏
- [ ] Demo 三件套
- [ ] `pnpm --filter @ku-utils/<app> typecheck`
