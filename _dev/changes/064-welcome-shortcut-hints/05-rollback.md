# Change 064 — 回滚预案

## 1. 回滚方式

本次变更仅涉及前端 3 个源码/测试文件，无后端配置格式变更或数据迁移。

未提交状态回滚：
```powershell
git checkout -- frontend/src/stores/settings.js frontend/src/components/WelcomeView.vue frontend/shortcut_hint_sync_regression_test.mjs
```

已提交状态回滚：
```powershell
git revert <feat-commit-sha>
```

## 2. 回滚后验证

1. `node frontend/shortcut_hint_sync_regression_test.mjs`
2. `npm --prefix frontend run build`
