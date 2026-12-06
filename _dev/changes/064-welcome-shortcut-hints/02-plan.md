# Change 064 — 实施方案

## 1. 方案设计（双方案对撞后统一版）

### 1.1 接口锁定（`settings.js` → `WelcomeView.vue`）
在 `frontend/src/stores/settings.js` 中新增并导出：
- `resolveWelcomeShortcutGroups(shortcutDefs, runtimeShortcuts, isMac)`（或抽为可测试纯函数并由 store 导出 `welcomeShortcutGroups` computed）：
  - **第一组（`id: 'solve'`）**：按顺序白名单 `['screenshot', 'send', 'send_fast', 'cancel_solve', 'delete']`。
  - **第二组（`id: 'other'`）**：按顺序白名单 `['toggle', 'toggle_window', 'clickthrough', 'cycle_routing_mode', 'clear_mobile_display', 'start_next_exam']`。
  - 自动复用 `shortcutActions` 的 `label` 与 `windowsOnly` 过滤（macOS 过滤后为 5 + 4）。
  - 键名解析规则：
    - `screenshot`：若 `runtimeShortcuts` 自身包含 `screenshot` 属性，则取其 `keyName?.trim() || ''`（为空则省略，不回退别名或默认值）；否则若包含旧别名 `solve` 属性，取其 `keyName?.trim() || ''`；两者皆不存在时回退平台默认值（`isMac ? macDefault : default`）。
    - 其他动作：若 `Object.prototype.hasOwnProperty.call(runtimeShortcuts, action)`，取 `runtimeShortcuts[action]?.keyName?.trim() || ''`（为空则省略）；否则回退平台默认值。
  - 返回值：非空分组数组 `Array<{ id: 'solve' | 'other', items: Array<{ action: string, label: string, keyName: string }> }>`。整组无有效项时省略该组。

### 1.2 欢迎页排版与样式（`frontend/src/components/WelcomeView.vue`）
- 将原单行 `.shortcuts-group` 替换为纵向容器 `.shortcuts-rows`（`display: flex; flex-direction: column; align-items: center; gap: var(--sp-2-5); max-width: min(92vw, 760px);`）。
- 每个分组渲染一个 `.shortcuts-row`（`display: flex; align-items: center; justify-content: center; flex-wrap: wrap; row-gap: var(--sp-2); column-gap: var(--sp-4);`），去掉 `·` 分隔符，避免换行产生孤立点。
- 每个 `.shortcut-pill` 设置 `white-space: nowrap; flex-shrink: 0;`，确保 `<kbd>` 与动作名称不被拆到两行。
- 第二组（`other`）保持与第一组一致的轻盈视觉，略作层级区分（如轻微降低透明度或保持统一弱化色，突出第一行解题核心操作）。

### 1.3 回归测试（`frontend/shortcut_hint_sync_regression_test.mjs`）
- 保留既有对 `App.vue`、`TopBar.vue`、`ScreenshotDock.vue`、`SolveView.vue`、`EmptyState.vue`、`ErrorView.vue` 的全部断言。
- 升级 `WelcomeView.vue` 与 `settings.js` 的断言：
  - 验证 `WelcomeView.vue` 通过 `settingsStore.welcomeShortcutGroups` 渲染多行分组，不硬编码 `隐藏窗口` 与 `·` 分隔符；
  - 验证 `settings.js` 中解题组（5 项）与其他组（Windows 6 项 / macOS 4 项）的顺序与白名单，排除全部 6 个移动/滚动动作；
  - 行为测试：验证 `send_fast = F10` 且 `clickthrough.keyName = ''` 时，仅 `快速解题` 显示 `F10`、`鼠标穿透` 被省略不回退默认值；验证 `screenshot` 显式为空时不回退 `solve` 或 `F8`；验证 macOS 过滤 `windowsOnly` 项；验证整组解绑时省略整组。

## 2. 修改文件清单

| 类别 | 文件路径 | 变更内容 |
|---|---|---|
| Store 逻辑 | `frontend/src/stores/settings.js` | 新增欢迎页快捷键分组解析与 `welcomeShortcutGroups` computed 导出 |
| 前端 UI | `frontend/src/components/WelcomeView.vue` | 改为多行分组排版与样式优化 |
| 回归测试 | `frontend/shortcut_hint_sync_regression_test.mjs` | 更新并补充欢迎页快捷键分组/解绑/平台过滤回归测试 |
| 治理记录 | `_dev/changes/064-welcome-shortcut-hints/*`、`_dev/changes/INDEX.md` | 补齐 00–06 文档与索引 |

## 3. 风险与回滚预案

- **风险**：仅涉及前端初始页展示与 store 派生计算，不影响后端热键注册与解题流程。主要注意 `WelcomeView.vue` 在较小窗口下的换行美观度，以及显式解绑状态不误回退默认值。
- **回滚**：通过 `git checkout -- frontend/src/stores/settings.js frontend/src/components/WelcomeView.vue frontend/shortcut_hint_sync_regression_test.mjs` 即可完整回退。
