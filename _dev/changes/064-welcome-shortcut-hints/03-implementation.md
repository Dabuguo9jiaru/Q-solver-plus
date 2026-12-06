# Change 064 — 实现记录

## 1. 实现概览

按双方案对撞结论与接口锁定完成三处业务/测试代码变更：

1. **`frontend/src/stores/settings.js`**
   - 新增 `welcomeShortcutGroupActions` 白名单（实机反馈后调整为均衡 3 行分组）：
     - `solve`（第一行 · 解题相关，5 项）：`screenshot`、`send`、`send_fast`、`cancel_solve`、`delete`
     - `window`（第二行 · 窗口与交互，3 项）：`toggle`、`toggle_window`、`clickthrough`
     - `workflow`（第三行 · 模式与流程，Windows 3 项 / macOS 1 项）：`cycle_routing_mode`、`clear_mobile_display`、`start_next_exam`
     - 显式排除 6 个移动与滚动动作（`move_up/down/left/right`、`scroll_up/down`）。
   - 导出纯函数 `resolveWelcomeShortcutGroups(shortcutDefs, runtimeShortcuts, isMac)`（与 `useSettingsStore` 保持单声明导出以兼容既有独立加载器回归脚本）及响应式 computed `welcomeShortcutGroups`：
     - 复用 `shortcutActions` 的文案与 `windowsOnly` 平台过滤；
     - 使用 `action in runtimeShortcuts && Object.prototype.hasOwnProperty.call(...)` 让 Vue 正确追踪运行态键位增删；
     - 显式解绑项（自有属性存在但 `keyName` 为空或纯空白）直接省略，不回退默认键名；
     - `screenshot` 优先读取 `screenshot` 自有键，缺失时才回退旧别名 `solve`，两者均缺失时回退平台默认键；
     - 整组无有效项时省略该组。

2. **`frontend/src/components/WelcomeView.vue`**
   - 将单行 `.shortcuts-group` + `·` 分隔符重构为纵向多行容器 `.shortcuts-rows`，按 `settingsStore.welcomeShortcutGroups` 渲染独立居中换行行 `.shortcuts-row`（`shortcuts-row--solve` / `shortcuts-row--other`）。
   - 使用 `column-gap` / `row-gap` 替代 `·` 分隔符，避免窄窗换行出现孤立点。
   - 结合第 1 轮 `codex_review` 反馈，为 `.shortcuts-rows` / `.shortcuts-row` 补齐 `width: 100%`，为 `.shortcut-pill` 增加 `max-width: 100%; min-width: 0` 与 `:title="`${item.label}：${item.keyName}`"`，为 `<kbd>` 增加 `overflow: hidden; text-overflow: ellipsis`、为 `<span>` 增加 `flex-shrink: 0`，确保超长自定义组合键在窄窗下不被 `.welcome-screen` 裁切且悬停可见完整键名。

3. **`frontend/shortcut_hint_sync_regression_test.mjs`**
   - 保留既有 `App.vue`、`TopBar.vue`、`ScreenshotDock.vue`、`SolveView.vue`、`EmptyState.vue`、`ErrorView.vue` 断言。
   - 升级 `WelcomeView.vue` 结构断言并新增 `resolveWelcomeShortcutGroups` 及 store 响应式行为测试（Windows 5+6 / macOS 5+4、冲突解绑不回退默认值、`screenshot`/`solve` 兼容、空组省略、以及对已绑定键位修改与删除恢复默认值的响应式验证）。
