# Change 064 — 验证记录

## 1. 自动化验证结果

| 验证项 | 命令 | 结果 | 备注 |
|---|---|---|---|
| 快捷键提示同步与分组回归 | `node frontend/shortcut_hint_sync_regression_test.mjs` | **PASS** | 覆盖模板结构、Win 5+6 / macOS 5+4、解绑省略、旧别名兼容、运行态增/改/删响应式 |
| 设置 store 兼容回归 | `node frontend/settings_regression_test.mjs` | **PASS** | 验证既有独立 store 加载器兼容 |
| 模型编排回归 | `node frontend/model_routing_regression_test.mjs` | **PASS** | 无回归 |
| 前端生产构建 | `npm --prefix frontend run build` | **PASS** | `vite build` 成功（3.73s） |
| Go 全量单元测试 | `go test ./...` | **PASS** | 全部包通过 |
| Go 全量构建 | `go build ./...` | **PASS** | 编译通过 |
| Wails v2.11.0 独立候选构建 | `go run github.com/wailsapp/wails/v2/cmd/wails@v2.11.0 build -s -o Q-Solver-candidate-change064.exe -skipbindings -skipembedcreate -nosyncgomod -m -nocolour -v 1 -ldflags "-s -w" -tags prod` | **PASS** | 5.948s；`go.mod`/`go.sum`/`frontend/wailsjs/**` 无变更 |
| 隔离只读终审（Round 1） | `codex_review`（`gpt-6.2-sol`, `medium`, `01a24941-dfc8-72a3-846c-dd29b881209c`） | FAIL → 已修复 | 指出超长组合键在窄窗可能被 `overflow: hidden` 裁切；已补齐省略号约束与 `title` 提示，并补充增/改/删响应式用例 |
| 隔离只读终审（Round 2） | `codex_review`（`gpt-6.2-sol`, `medium`, `01a24943-c044-7822-8910-20127a117f38`） | 代码零阻断 | 快捷键回归、6 个既有设置加载器回归及 Vue 单文件编译全部通过；仅提示需补齐本 `04-validation.md` 与 `INDEX.md`（本轮已补齐） |

## 2. 候选构建产物信息（已写入 `build/bin/testing/current/SHA256SUMS`）

- **测试候选 EXE（3 行排版修订版）**：`build/bin/testing/current/Q-Solver-candidate-change064.exe`
  - 大小：`43,637,760` 字节
  - SHA-256：`F8B8248233F32D03DAB7FE7AA3D754FA0241E531FC6F5CB7BF902EBAABFB9444`
- **测试前稳定版基线**：`build/bin/testing/current/Q-Solver-stable-before-test.exe`（根目录 `build/bin/Q-Solver.exe` 未改动）
  - 大小：`43,637,248` 字节
  - SHA-256：`BDC839F2D2A8F576A31D023327567C717F1A421473A1620BC387605E0C01DE06`

## 3. 人工 GUI 验收与晋升结果（PASS）

- **用户实机验收**：**PASS**（第 1 版 2 组布局下第二行将「开始下一套」挤出为孤立第三行；按用户反馈拆分为均衡 3 行 `5 + 3 + 3` 后重新构建并经用户实机确认通过，明确授权晋升、双提交并推送）。
- **稳定版晋升**：已将 `Q-Solver-candidate-change064.exe`（`43,637,760` 字节，SHA-256 `F8B8248233F32D03DAB7FE7AA3D754FA0241E531FC6F5CB7BF902EBAABFB9444`）原子晋升为根目录稳定版 `build/bin/Q-Solver.exe`；旧稳定版已归档至 `build/bin/archive/superseded/change-064/Q-Solver-superseded-by-change064.exe`，验证候选已归档至 `build/bin/archive/validation/change-064/Q-Solver-candidate-change064.exe`（均已生成 `SHA256SUMS`）。
- **备注**：`build/bin/testing/current/Q-Solver-candidate-change064.exe` 因用户测试窗口仍在运行中暂被文件锁占用，关闭测试窗口后可直接删除。
