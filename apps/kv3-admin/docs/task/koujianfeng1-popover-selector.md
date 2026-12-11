# koujianfeng1-popover-selector · 实体 Popover 选择器金标

## 状态

| 项   | 内容                                                  |
| ---- | ----------------------------------------------------- |
| 状态 | ✅（CR H1–H4/M1–M5 已修；Playwright 四端验收留证）    |
| App  | kv3-admin（第 1～3 次提交）；kv2 / kr / ka（第 4 次） |
| 范围 | 学校金标 → rules/skills → 相关选择器 → kv2/kr/ka      |

## 待办

- 第 4 次已完成（代码）：kv2 / kr / ka 新增 `DialogPopover*` / `dialog-popover-*` 与 `SchoolPopoverSelector` / `school-popover-selector`，删除旧仅抽屉 `SchoolSelector`，消费方与 Demo 已迁；三端 `entity-selector.mdc` globs 已补 `DialogPopover*` / `dialog-popover-*`。
- CR 修复已提交验收：门户泄漏 / Esc stop / show 幂等 / 框架 z-index / 不分页截断提示 / FOUC 护栏；Playwright 留证 `.playwright-mcp/logs/school-popover-cr-fix/`。

## 目标

1. 金标控件 `SchoolPopoverSelector`：点输入 → 简易弹层；点右侧图标 → 现有 drawer。
2. 更新 entity-selector rules/skills/BP（无外部仓字样）。
3. 迁移本端其余消费方；四生同步。

## 验收

- Demo `/example/school-selector/demo` 双入口可用
- Playwright 场景 + `.playwright-mcp/logs/school-popover-selector/` 截图
- 终端与浏览器控制台无异常警告/报错
