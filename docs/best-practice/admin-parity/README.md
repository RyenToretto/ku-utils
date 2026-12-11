# kv3-admin ↔ kv2-admin ↔ kr-admin ↔ ka-admin 四生约定

> **强制**：管理端能力变更必须四端成对落地，禁止只改一侧。金标 kv3；kr / ka 先对齐 kv3，再互相对图。

## 应用对照

|                | kv3-admin                  | kv2-admin                                        | kr-admin                     | ka-admin                                                               |
| -------------- | -------------------------- | ------------------------------------------------ | ---------------------------- | ---------------------------------------------------------------------- |
| 路径           | `apps/kv3-admin`           | `apps/kv2-admin`                                 | `apps/kr-admin`              | `apps/ka-admin`                                                        |
| 框架           | Vue 3.5 + plugin-vue       | Vue **2.7** + plugin-vue2                        | React 19 + plugin-react      | Angular **22**（standalone + zoneless + signals）                      |
| 构建           | Vite                       | Vite                                             | Vite                         | `@angular-builders/custom-esbuild`（application）                      |
| UI             | Element Plus               | Element UI                                       | Ant Design 5                 | ng-zorro-antd 22                                                       |
| 路由           | vue-router@4               | vue-router@3                                     | react-router-dom@7           | `@angular/router`（`withComponentInputBinding`）                       |
| 状态           | Pinia 3                    | Pinia **2.0.x**（Vue2 兼容）                     | Zustand                      | signals（`stores/*.ts` 注入式）                                        |
| 自定义列       | `@ku-utils/custom-columns` | `@ku-utils/v2-custom-columns`（mixin）           | `@ku-utils/r-custom-columns` | `@ku-utils/a-custom-columns`                                           |
| 高度/版本 hook | `@ku-utils/hooks`          | 仓内 `src/lib/useMaxHeight` / `useVersionUpdate` | `@ku-utils/hooks-react`      | `@ku-utils/hooks-angular`（`injectMaxHeight` / `injectVersionUpdate`） |
| 列表状态       | `useTableQuery`            | `useTableQuery`                                  | `useTableQuery`              | `injectTableQuery`                                                     |
| 文件命名       | `PascalCase.vue`           | `PascalCase.vue`                                 | `PascalCase.tsx`             | `kebab-case.ts`（选择器前缀 `ka-`）                                    |
| Node           | ≥ 20                       | ≥ 20                                             | ≥ 20                         | `^22.22.3 \|\| ^24.15.0 \|\| >=26`                                     |
| 开发端口       | **3111**                   | **3222**                                         | **3333**                     | **3444**                                                               |
| 脚本           | `pnpm dev:admin`           | `pnpm dev:admin:v2`                              | `pnpm dev:admin:react`       | `pnpm dev:admin:angular`                                               |

## 视觉 / 皮肤对齐（强制）

- **唯一金标** `@ku-utils/skin`（tome）；禁止 apps 自造第二套色板。
- kv3：Element Plus 原生消费 `--el-*`（skin 已桥接）。覆写 Element Plus 须以计算样式确认生效（按需组件样式后加载、组件变量在组件选择器上重声明，同优先级覆写会被静默盖掉），盖不住的提优先级或删除，不留死代码。
- kv2：`scripts/generate-element-theme.mjs` 把 Element UI chalk 的写死色值按「属性语境 + 字面量」换成 `--el-*` / `--ku-*`（取 Element Plus 组件内实际生效的中性色 / 色阶；未映射字面量即失败），产物 `src/assets/styles/generated/element-ui-ku.css`（gitignore，`prepare:assets` 生成），**禁止再引入** `element-ui/lib/theme-chalk/index.css`；弹层 / 对话框 / 抽屉阴影整值换成 `--el-box-shadow*`；`element-ui-bridge.scss` 只放与 Element Plus 的结构差异（表单项 32px 行高 / 18px 间距、输入与下拉文字起点、箭头 14px、日期范围结构、radio / checkbox / switch 32 高、表格单元格 `8px 0` + `.cell` `0 12px` / 23px、Dialog 根内距 16、MessageBox 内距 12 / 圆角 4 / 默认尺寸按钮、按钮鼠标 `:focus` 回落静止态仅 `:focus-visible` 描边），不写纯换色规则；从 kv3 搬模板 / 样式的 DOM / 变量 / prop 对照、语义差异、`pnpm audit:ep` 与计算样式验收见 [rule-element-ui-vs-plus](../rule-element-ui-vs-plus/)——对齐的是 kv3 **实际渲染值**，不是 kv3 SCSS 源码数值。
- kr：Ant Design 主题由 `plugins/antdTheme.ts` 读 `@ku-utils/skin/tokens` 明暗色值生成（`ConfigProvider theme`）；`antd-ku-bridge.scss` 只放 token 覆盖不到的结构样式，均读 `--ku-*`。
- kr：确认框 / 提示一律走 `@/plugins/antdApp`（antd `<App>` 上下文实例），禁止 `Modal.confirm` / `message.xxx` 静态方法——React 19 下不渲染且不跟随暗色；`main.tsx` 引入 `@ant-design/v5-patch-for-react-19`。
- ka：`scripts/generate-zorro-theme.mjs` 用 less 编译 ng-zorro 源样式，变量映射到 `--ku-*`（未映射字面量即失败，预设色板 / 阴影等显式登记保留），产物 `src/assets/styles/generated/ng-zorro-ku.css`（gitignore，`prepare:assets` 生成）；less 表达不了的结构细节进 `zorro-ku-bridge.scss`。
- 皮肤验收四端同口径：明暗 × 悬停（表格行 / radio / 菜单 / 分页 / 按钮）× 弹层（头像菜单 / 下拉 / 日期 / 对话框 / 确认框），无蓝紫色相、无暗色浅底；apps 禁写 `var(--未定义变量, #hex)` 与 Element 默认蓝字面量。
- ka：确认框统一 `injectConfirm()`，提示用 `NzMessageService`；日期适配 `provideNzDateFnsAdapter`（`NZ_DATE_LOCALE` 已废弃，v23 移除）。
- ka ↔ kr 固定换算：ng-zorro modal 无 content 级 padding → ka 内距 = kr `bodyStyle` + 16；antd v5 `Paragraph` 是 `div` → ka 用 `<div nz-typography>`；el plain / kr outlined → ka `btn-plain-*`（禁 ghost / `nzGhost`；plain 配色读 skin 色阶 `--ku-color-{family}-light-9 / 5 / 8`，与 kv3 同值）。
- **禁止**页级 `PageHeader` / title / subtitle（四端一致）。
- 弹层默认视口居中，各栈全局一处落点：kv3 `App.vue` ConfigProvider `dialog.alignCenter`；kv2 `_page-utils.scss` `.el-dialog__wrapper` flex 居中；kr `App.tsx` ConfigProvider `modal={ { centered: true } }`；ka `zorro-ku-bridge.scss` `.ant-modal-wrap`（nz 无全局开关）。业务弹层勿再写死 `top`。
- kv2 控制台零异常：`predev` / `prebuild` 跑 `scripts/ensure-vue-demi-vue27.mjs`（Pinia 依赖的 vue-demi 须判定为 Vue 2.7）；跨文件 type alias 的 props 用运行时 `PropType`，禁 `| null`。
- `.domain-module-main` padding 四边一致（20px）；页内首块勿再叠 `margin-top`，用父级 `gap`。
- 侧栏多级以 kv3 `app-shell.scss` `.side-menu` 为准：二级起左缘 22 / 34 / 46、引导线 28 / 40 / 52、各级右缘同为 209、激活链与悬停时箭头 / 图标高亮。kr / ka 用 `.ant-menu-sub` 层级选择器补齐（标题宽 `calc(100% - 20px)`、箭头 `inset-inline-end: 26px`）；ka 递归模板投影的 `nz-submenu` 查不到子项，需显式绑定 `ant-menu-submenu-selected`；kv2 Element UI 子项默认 `min-width: 200px` 须清零。
- body 不设底色（页面底只在 html 的 `--ku-bg-page`）；ng-zorro reset 给 body 的卡片底须覆盖为 `transparent`。
- 按钮状态四端一致（细则见 [rule-skill-admin-list-filter](../rule-skill-admin-list-filter/)「按钮状态」）：loading 保持原色 + `.65`、不带 disabled；图标显隐宽度不变，各栈在全局桥接样式用负 margin 抵消图标占位——kv3 `app-shell.scss`（`0.5em + 3px`，small `+ 2px`）、kv2 `element-ui-bridge.scss`（`inline-flex` 吞空白，`+ 2.5px`）、kr `antd-ku-bridge.scss`（钉死 antd loading 图标的 width / margin / scale，保留 opacity 过渡供 rc-motion 移除图标，`+ 4px`）、ka `zorro-ku-bridge.scss`（`+ 4px`）。
- ka 主题生成器额外两处改写：按钮 `:focus` → `:focus-visible`（antd v4 less 的按钮聚焦与悬停同色，鼠标点击后会残留）；实心主按钮字色 `#fff` → `var(--ku-text-on-primary)`（暗色主色变浅，白字对比不足）。ng-zorro 仅图标按钮默认 16px，bridge 统一为 14px。

## 必须成对的资产

1. `src/modules/_example/**` 各 Example（路径与侧栏一致）
2. `src/components/**`、列表 hooks / 注入函数（语义同形；实现可因栈差异）
3. `apps/*/docs/admin-list-page-pattern.md`
4. `apps/*/.cursor/rules/**`、`skills/**`（四端同名 8 rules + 3 skills；kv2 另有 `element-ui-vs-plus`）；`project-context` 段落结构四端一致（身份 / 骨架 / 列表硬约束 / 按钮状态 / Demo 索引 / Example 门控 / 专题索引）
5. Mock 信封与路由 path
6. 自定义列四包（`custom-columns` / `v2-custom-columns` / `r-custom-columns` / `a-custom-columns`）交互 1:1

## Agent / 开发流程

1. 改列表/选择器/Mock/自定义列时：**同时打开**四端 `project-context.mdc`
2. 新增 Example：先更新本清单与四端 menus，再实现
3. 禁止兼容桥接糊弄 API 差异；按各栈金标改到位
4. 验收：四端关键路径用 Chrome Debug + Playwright 点通后再合入（端口 3111/3222/3333/3444）；截图 `.playwright-mcp/logs/`（ka 在 `logs/ka/`）

## PARITY 模块清单

| 模块                                     | kv3           | kv2                       | kr      | ka                |
| ---------------------------------------- | ------------- | ------------------------- | ------- | ----------------- |
| schoolResource + 学校选择器 Demo         | ✅            | ✅                        | ✅      | ✅                |
| SchoolPopoverSelector（Popover 双入口）  | ✅            | ✅                        | ✅      | ✅                |
| clazzManage / clubActivity               | ✅            | ✅                        | ✅      | ✅                |
| simpleExample（含 batch-select）         | ✅            | ✅                        | ✅      | ✅                |
| nestMenus                                | ✅            | ✅                        | ✅      | ✅                |
| uiKit 全路径                             | ✅            | ✅                        | ✅      | ✅                |
| doFilterPanel 9 场景                     | ✅            | ✅                        | ✅      | ✅                |
| customColumns 01–08                      | ✅ composable | ✅ mixin + `SchemaColumn` | ✅ hook | ✅ signals + 指令 |
| rules / skills / admin-list-page-pattern | ✅            | ✅                        | ✅      | ✅                |
