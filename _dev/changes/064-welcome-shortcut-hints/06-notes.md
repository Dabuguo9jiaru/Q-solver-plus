# Change 064 — 总结与注意事项

## 1. 关键设计点
- **两行优先、按需多行**：采用两组独立 `flex-wrap` 行容器而非固定拆死行数，宽窗下呈现干净的 2 行（解题 + 其他），窄窗或长组合键下自动换行成 3+ 行，且完全消除换行孤立 `·` 问题。
- **防冲突解绑语义**：显式解绑项（自有键且 `keyName` 为空）在欢迎页直接省略，避免用户改绑（如将 `F10` 改绑给快速解题）后在第二行出现冲突的默认 `F10` 键帽。
- **独立加载器兼容**：`settings.js` 将 `useSettingsStore` 与 `resolveWelcomeShortcutGroups` 保持在同一个 `export const` 声明中，确保既有 `frontend/*_regression_test.mjs` 的源码正则加载器零破坏。

## 2. 遗留项与当前状态
- 自动化测试、生产构建、Wails v2.11.0 独立构建、用户 GUI 实机验收及稳定版晋升均已完成。
- 已按用户明确授权执行双提交并推送至 `origin/dev/qsolver-custom`，未合并 `main`，未发布 Release。
