# Change 064 — 现状快照

## 1. 相关文件现状

### 1.1 `frontend/src/components/WelcomeView.vue`
- 第 30–55 行：单个 `.shortcuts-group` 容器，硬编码渲染 5 个 `.shortcut-pill`，项之间插入 `<span class="shortcut-sep">·</span>`：
  - `settingsStore.solveShortcut`（`截图`）
  - `settingsStore.sendShortcut`（`发送解题`）
  - `settingsStore.fastSendShortcut`（`快速解题`）
  - `settingsStore.cancelSolveShortcut`（`中断解题`）
  - `settingsStore.toggleShortcut`（`隐身模式`）
- 第 200–230 行：`.shortcuts-group` 使用 `display: flex; flex-wrap: wrap; justify-content: center; gap: var(--sp-2); max-width: min(92vw, 720px);`。

### 1.2 `frontend/src/stores/settings.js`
- 第 96–117 行：`allShortcutActions` 共定义 17 个快捷键动作：
  - 解题相关（5 个）：`screenshot`、`send`、`send_fast`、`cancel_solve`、`delete`
  - 其他功能（6 个，含 2 个 `windowsOnly: true`）：`toggle`、`toggle_window`、`clickthrough`、`clear_mobile_display`、`start_next_exam`、`cycle_routing_mode`
  - 移动/滚动（6 个）：`move_up`、`move_down`、`move_left`、`move_right`、`scroll_up`、`scroll_down`
- 第 115–117 行：`shortcutActions` 基于 `isMacOS` 过滤 `windowsOnly` 项。
- 第 133–139 行：仅暴露 7 个单项运行态 computed（`solveShortcut`、`sendShortcut`、`fastSendShortcut`、`cancelSolveShortcut`、`deleteShortcut`、`toggleShortcut`、`cycleRoutingShortcut`），缺少 `toggle_window`、`clickthrough`、`clear_mobile_display`、`start_next_exam` 的运行态解析，且现有单项 computed 遇到显式空 `keyName` 时会直接 `||` 回退到默认键名。

### 1.3 `frontend/shortcut_hint_sync_regression_test.mjs`
- 第 20–23 行：包含对 `WelcomeView.vue` 的源码字面检查 `welcome.includes('<span>隐身模式</span>')` 和 `!welcome.includes('<span>隐藏窗口</span>')`。
- 其余断言覆盖 `App.vue`、`TopBar.vue`、`ScreenshotDock.vue`、`SolveView.vue`、`EmptyState.vue`、`ErrorView.vue`。

## 2. 基线状态

- 当前分支：`dev/qsolver-custom`，工作区 clean。
- 最小未用变更编号：`064`（已核对 `_dev/changes/INDEX.md` 及实际目录，最大已用编号为 `063`）。
