---
name: git-conventional-commit
description: 依 Conventional Commits（慣例式提交）分析 git 變更、建議拆分、撰寫並檢查繁體中文 commit 訊息，經使用者確認後提交。使用者說「幫我 commit」、「提交這次變更」、「寫 commit 訊息」、「檢查這個 commit 格式」，或提到 commitlint 失敗、semantic-release 沒有發版、BREAKING CHANGE、revert 訊息時，即使沒有提到 Conventional Commits 也應使用本 skill。不處理 push、開 PR、husky 或 CI 設定、改寫 git 歷史。
---

# Conventional Commits

目標是讓 commit 訊息通過專案的檢查工具、讓版號推導正確，且提交過程安全。

> 驗證狀態：**未驗證**（尚未在實際專案中使用驗證）。

## 執行步驟

| 步驟 | 做什麼 | 停下來詢問的條件 |
|---|---|---|
| 1 讀慣例 | 讀 commitlint 與 release 設定，再看 `git log --oneline -20` | 歷史明顯採用另一套格式，與設定矛盾 |
| 2 讀變更 | `git status --short` 與 `git diff --staged` | 沒有 staged 內容，或變更含疑似密鑰 |
| 3 判斷拆分 | 檢查 staged 內容是否混合多個目的 | 建議拆分時 |
| 4 分類 | 決定 type、scope、是否為破壞性變更 | 判定為破壞性變更，或看不出意圖 |
| 5 撰寫 | 依規則寫 header、body、footer | 缺少變更原因，且 diff 看不出來 |
| 6 自我檢查 | 對照規則；repo 有 commitlint 就實際執行 | 修正 2–3 次仍失敗 |
| 7 確認提交 | 顯示完整訊息，取得同意後提交並回報結果 | 每次都要確認 |

### 步驟 1：找設定

- commitlint：`commitlint.config.*`、`.commitlintrc*`、`package.json` 的 `commitlint` 欄位
- 發版：`.releaserc*`、`release.config.*`、`release-please-config.json`、`package.json` 的 `release` 欄位

優先序：**repo 設定 ＞ git 歷史慣例 ＞ 本檔預設**。使用者明確指定格式時，依使用者指示。

### 步驟 2：沒有 staged 內容或發現密鑰

- 沒有 staged 內容：列出變更清單，問要納入哪些檔案。暫存區代表使用者的選擇，所以未經同意不執行 `git add` 或 `git restore --staged`。
- `.env`、私鑰、憑證、diff 內的 token 或密碼：指出檔案並詢問，回覆中不要複述密鑰內容。

### 步驟 6：用工具檢查

把訊息寫到 repo 外的暫存檔（UTF-8、無 BOM），避免 shell 引號與編碼問題：

```bash
npx --no -- commitlint < /path/to/message.txt
```

`--no` 讓 `npx` 不下載套件。repo 沒有裝 commitlint 時，改用下方規則人工檢查，並告知使用者沒有執行工具。

### 步驟 7：確認後提交

「幫我 commit」是啟動流程的要求，使用者還沒看過訊息，所以不算同意。顯示完整訊息並等待回覆；同意後執行 `git commit -F <暫存檔>`，回報 commit hash。不 push。

## 選擇 type

依這次變更**對使用者與發版的影響**判斷，不只看改了哪些檔案。repo 有自訂清單時用 repo 的。

| type | 使用時機 | semantic-release 預設 |
|---|---|---|
| `feat` | 新增使用者可用的功能 | minor |
| `fix` | 修正錯誤行為 | patch |
| `perf` | 改善效能 | patch |
| `revert` | 還原先前的 commit | patch（需含還原的 sha 行） |
| `refactor` | 重整程式，不修 bug 也不加功能 | 不發版 |
| `docs` | 只改文件 | 不發版 |
| `test` | 新增或修正測試 | 不發版 |
| `style` | 不影響程式行為的排版調整 | 不發版 |
| `build` | 建置系統或外部相依套件 | 不發版 |
| `ci` | CI 設定與腳本 | 不發版 |
| `chore` | 以上都不適用的雜項維護 | 不發版 |

## 格式規則

```
type(scope)!: description

body

footer

署名
```

1. type、scope 用英文且 type 小寫；description、body 用繁體中文。repo 慣例不同時跟隨 repo。
2. 半形冒號加一個空格。全形冒號 `：` 會讓工具解析不出 type。
3. header 目標 50 字元內，上限 100。body 每行上限 100，中文段落要手動換行。
4. description **以中文動詞開頭**，不以大寫英文字母開頭。`fix: Safari 無法登入` 會被 commitlint 的 `subject-case` 擋下，`fix: 修正 Safari 無法登入` 會通過。
5. description 結尾不加句號（半形、全形都不加）。
6. body、footer 之前各空一行。body 說明原因。
7. scope 選填；repo 有固定清單或歷史慣例時沿用。

## 破壞性變更

公開介面變嚴格，或移除原本支援的用法，就屬於破壞性變更。任何 type 都可能是。先向使用者確認判定，同時提出建議訊息。

**`!` 與 footer 兩者都寫：**

```
feat(api)!: 移除舊版登入端點

舊端點已無呼叫端，保留會增加維護成本。

BREAKING CHANGE: 移除 /v1/login，請改用 /v2/sessions。
```

原因：semantic-release 預設的 `angular` preset 不認得 `!`，只寫 `feat!:` 會**完全不發版**，而 commitlint 照樣通過。

- 使用大寫 `BREAKING CHANGE:`。`BREAKING-CHANGE:` 在 `angular` preset 下無效。
- 不是破壞性變更時，body 任何一行都不要以 `BREAKING CHANGE:` 開頭（小寫也一樣），否則會誤升大版。需要提到這個詞時放在句中。
- 版本仍是 0.x 時照常標示，版號結果由發版工具設定決定。

## Footer 與署名

- 一般 footer 用 `Token: 值`，例如 `Refs: #123`。
- 署名（如 `Co-Authored-By:`）本 skill 不要求。使用者或環境要求時，**獨立成段放最後**：與 `BREAKING CHANGE:` 寫在同一段時，`git interpret-trailers` 會讀不到署名。

## 拆分與例外

staged 內容混合多個目的時，列出建議的分組與各自的訊息，同意後才調整暫存區。彼此相依、拆不開時，選發版影響最大的 type，其餘寫在 body。

| 例外情況 | 處理方式 |
|---|---|
| merge commit | 保留 git 預設訊息 |
| revert | 用 `revert: <原 header>` 或 git 預設訊息，保留 `This reverts commit <sha>.`，否則不發版 |
| `fixup!`、`squash!`、`amend!` | 保留 git 格式 |
| repo 自訂 type、scope 或長度 | 以 repo 設定為準 |
| body、footer 含網址的長行 | 網址不折行 |
| commit hook 失敗 | 回報原始錯誤並修正原因 |

## 適用範圍

- 套用：寫訊息、提交、檢查訊息格式；repo 沒有任何慣例時用本檔預設。
- 跟隨 repo：repo 明顯採用其他格式（如 `subsystem: 說明`）時沿用該格式，不強推 Conventional Commits；步驟 2、3、7 仍適用。
- 範圍外：push、開 PR、設定 husky 或 CI、改寫歷史。不主動 amend，也不使用 `--no-verify`。

## 參考資料

平常不需要讀。遇到下列情況再開啟：

- [references/research.md](references/research.md)：使用者問規則的依據、工具實測結果、規範原文重點或名詞定義時。
- [references/plan.md](references/plan.md)：要修改或擴充本 skill、查設計決策與測試案例時。
