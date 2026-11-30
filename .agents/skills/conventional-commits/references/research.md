# Conventional Commits 研究報告

研究日期：2026-11-30。工具行為會隨版本改變，引用前請對照[實測環境](#實測環境)的版本。

## 目錄

1. [重點結論](#1-重點結論)
2. [主題整理](#2-主題整理)：關鍵字、方法論、執行步驟、規則、適用條件、例外
3. [規範 v1.0.0](#3-規範-v100)
4. [工具實測](#4-工具實測)
5. [生態現況](#5-生態現況)
6. [限制與來源](#6-限制與來源)

## 1. 重點結論

- **格式正確不代表會發版。** 只寫 `feat!:` 時，semantic-release 預設設定完全不發版，commitlint 卻照樣通過。
- **中文團隊有專屬陷阱。** `fix: Safari 無法登入` 會被 commitlint 預設規則擋下。
- **規範留白很多。** type 清單、長度、大小寫、時態、revert 格式都由工具或團隊決定，必須先讀 repo 設定。
- **單純產生訊息沒有差異化。** 同類 skill 很多，conventional-changelog 官方也有一個。價值要放在判斷、檢查與安全流程。

## 2. 主題整理

### 2.1 關鍵字

| 關鍵字 | 意思 |
|---|---|
| Conventional Commits（慣例式提交） | 讓人與工具都能讀懂 commit 訊息的格式約定 |
| type（類型） | 變更的性質，例如 `feat`、`fix` |
| scope（作用範圍） | 受影響的模組或區塊，選填 |
| description（描述） | 冒號後的簡短摘要，工具中常稱 subject |
| header / body / footer | 標題行／說明原因的正文／結構化的頁腳資訊 |
| BREAKING CHANGE（重大變更） | 使用者必須調整用法的變更 |
| SemVer（語意化版本） | `MAJOR.MINOR.PATCH` 版號規則 |
| git trailer | 訊息末段的 `Key: value` 資訊，git 可解析 |
| atomic commit（原子提交） | 一個 commit 只做一件事 |
| staged changes（暫存變更） | 已 `git add`、將進入下一個 commit 的內容 |
| commitlint / config-conventional | 訊息檢查工具／常用的規則組 |
| `commit-msg` hook / husky | 提交當下執行檢查的時機／管理 hook 的工具 |
| preset | 版號工具解析訊息所用的規則組，如 `angular`、`conventionalcommits` |
| semantic-release / release-please | 依 commit 決定版號並發布的工具 |
| squash merge | 把一個 PR 的多個 commit 壓成一個後合併 |
| changelog | 版本變更紀錄，可由 commit 產生 |

### 2.2 方法論

核心想法是讓 commit 訊息成為機器可讀的約定，版號與 changelog 才能由它推導。套用時依循五個原則：

- **依影響分類。** type 看這次變更對使用者與發版的影響，不只看改了哪些檔案。
- **一次一個目的。** 混合多個目的時優先拆分。
- **repo 優先。** 專案設定與既有慣例高於 skill 的預設。
- **用工具查證。** 有 commitlint 就實際執行，不只靠推論。
- **人做決定。** 破壞性變更的判定與提交動作都要先確認。

### 2.3 執行步驟

| 步驟 | 做什麼 | 停下來詢問的條件 |
|---|---|---|
| 1 讀慣例 | 讀 commitlint 與 release 設定，再看近期 git 歷史 | 設定與歷史互相矛盾 |
| 2 讀變更 | 讀 staged diff | 沒有 staged 內容，或含疑似密鑰檔案 |
| 3 判斷拆分 | 檢查是否混合多個目的 | 建議拆分時 |
| 4 分類 | 決定 type、scope、是否破壞性變更 | 判定為破壞性變更，或無法判斷意圖 |
| 5 撰寫 | 依範本寫 header、body、footer | 缺少變更原因，且 diff 看不出來 |
| 6 自我檢查 | 對照規則與實測陷阱；執行 repo 的 commitlint | 修正 2–3 次仍失敗 |
| 7 確認提交 | 顯示完整訊息，同意後 `git commit`，回報結果。不 push | 每次都要確認 |

### 2.4 規則

#### 選擇 type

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

任何 type 只要含破壞性變更，都升 major。公開介面變嚴格，或移除原本支援的用法，就屬於破壞性變更。

#### 格式與提交規則

| # | 規則 | 依據 |
|---|---|---|
| R1 | header 為 `type(scope)!: description`，使用半形冒號加一個空格 | 規範、實測 |
| R2 | type 小寫。type、scope 用英文，description、body 用繁中 | 設計決策 |
| R3 | header 目標 50 字元內，上限 100；body 每行上限 100 | 設計決策、config-conventional |
| R4 | description 不以大寫英文字母開頭，結尾不加句號 | 實測；不加全形句號是本 skill 的要求 |
| R5 | body 與 footer 之前各空一行；body 說明原因 | 規範 |
| R6 | 破壞性變更同時寫 `!` 與大寫 `BREAKING CHANGE:` | 設計決策、實測 |
| R7 | body 任何一行不以 `BREAKING CHANGE:` 開頭，除非真的是破壞性變更 | 實測 |
| R8 | 署名不強制；環境要求時獨立成段放最後 | 設計決策 |
| R9 | 只提交已 staged 內容；確認後才 commit；不 push | 設計決策 |
| R10 | 不用 `--no-verify`，不主動 amend 或改寫歷史 | 安全考量 |

### 2.5 適用條件

| 情境 | 是否套用 |
|---|---|
| 使用者要求寫 commit 訊息、提交或檢查訊息格式 | 套用 |
| repo 有 Conventional Commits 的檢查或發版設定，或歷史已採用 | 套用 |
| 新 repo，沒有任何慣例 | 套用預設規則 |
| repo 明顯採用其他格式，如 scope 開頭 | 跟隨 repo |
| 使用者指定其他格式 | 依使用者指示 |
| push、開 PR、設定 husky 或 CI、改寫歷史 | 不在範圍 |

### 2.6 例外

| 例外情況 | 處理方式 |
|---|---|
| merge commit | 保留 git 預設訊息 |
| revert | 保留 `This reverts commit <sha>.` |
| `fixup!`、`squash!`、`amend!` | 保留 git 格式 |
| repo 自訂 type、scope 或長度 | 以 repo 設定為準 |
| 主旨想用大寫英文詞開頭 | 改成中文動詞開頭 |
| 含網址的長行（body、footer） | config-conventional 不受 100 字元限制，網址不折行 |
| 多個目的但彼此相依、拆不開 | 選發版影響最大的 type，其餘寫在 body |
| 版本仍是 0.x | 照常標示破壞性變更，版號結果由發版工具設定決定 |
| commit hook 失敗 | 回報原始錯誤並修正原因，不略過 hook |

## 3. 規範 v1.0.0

以下為摘要改寫，原文以 CC BY 3.0 授權發布。

| 主題 | 規範內容 |
|---|---|
| `feat` | 新增功能時必須使用。對應 SemVer MINOR |
| `fix` | 修正 bug 時必須使用。對應 PATCH |
| 其他 type | 允許自訂。除非含破壞性變更，否則沒有版號效果 |
| scope | 選填，是描述程式區塊的名詞，放在括號內 |
| 破壞性變更 | 用 `!` 或 footer 標示，任何 type 皆可，對應 MAJOR。有 `!` 時 footer 可省略 |
| footer | 仿 git trailer：`Token: 值` 或 `Token #值`。token 用 `-` 代替空白，`BREAKING CHANGE` 例外 |
| 大小寫 | 工具不得區分大小寫，唯 `BREAKING CHANGE` 必須大寫。`BREAKING-CHANGE` 為同義詞 |
| 多種 type | FAQ 建議盡量拆成多個 commit |
| revert | 規範未定義。FAQ 建議可用 `revert:` 加 `Refs:` footer |

繁體中文版把規則中的冒號誤譯為「分號」，並多出英文版沒有的 `improvement` type 建議。`improvement` 會被 commitlint 預設規則擋下。以英文版為準。

## 4. 工具實測

以下結果是實際執行得到的。版號欄位來自 `@semantic-release/commit-analyzer` 的分析結果，沒有執行完整發版流程。「不發版」代表分析器沒有回傳版號類型。

### 破壞性變更

| 寫法 | angular（預設） | conventionalcommits | 判讀 |
|---|---|---|---|
| `feat!: …` | 不發版 | major | 靜默漏發，連 minor 都沒有 |
| `refactor!: …` | 不發版 | major | 同上 |
| `feat!:` ＋ `BREAKING CHANGE:` | major | major | 最穩的寫法 |
| `feat:` ＋ `BREAKING CHANGE:` | major | major | 可用 |
| `fix:` ＋ `BREAKING-CHANGE:` | patch | major | 規範說同義，angular preset 不認 |
| `fix:` ＋ 小寫 `breaking change:` | major | major | 規範要求大寫，工具仍觸發 |
| body 某一行以 `BREAKING CHANGE:` 開頭 | major | major | 說明文字誤升大版 |

angular preset 的 header 正規式是 `^(\w*)(?:\((.*)\))?: (.*)$`，不接受 `!`，因此整個 header 解析失敗。

### 中文訊息與 commitlint（config-conventional）

| 訊息 | 結果 | 說明 |
|---|---|---|
| `feat: 新增使用者登入功能` | 通過 | |
| `feat: API 支援分頁` | 擋下 | `subject-case` |
| `feat: GitHub 登入` | 擋下 | `subject-case` |
| `fix: Safari 無法登入` | 擋下 | `subject-case` |
| `docs: README 補充安裝步驟` | 擋下 | `subject-case` |
| `feat: 支援 API 分頁` | 通過 | 中文動詞開頭即可避開 |
| `feat: iOS 登入` | 通過 | 小寫字母開頭 |
| `fix: 修正登入錯誤。` | 通過 | 全形句號不受「禁止句號」規則限制 |
| `feat：新增登入`（全形冒號） | 擋下 | 解析不出 type，也不發版 |
| `Feat: add x` | 擋下 | 工具區分大小寫，也不發版 |
| header 共 100 字元（中文 94 字） | 通過 | 以字元數計算，顯示寬度約兩倍 |
| body 單行 101 個中文字 | 擋下 | 中文段落需要手動換行 |

### git trailer 與署名

| footer 排法 | `git interpret-trailers --parse` 讀到 |
|---|---|
| `BREAKING CHANGE:` 與 `Co-Authored-By:` 同一段 | 兩者都讀不到 |
| `Refs #123` 與 `Co-Authored-By:` 同一段 | 兩者都讀不到 |
| `BREAKING-CHANGE:` 與 `Co-Authored-By:` 同一段 | 兩者都讀到（但 angular preset 不認連字號寫法） |
| 兩段之間空一行 | 讀到 `Co-Authored-By` |

### revert

| 寫法 | 版號分析 |
|---|---|
| git 原生 `Revert "…"` ＋ `This reverts commit <sha>.` | patch |
| `revert: <原 header>` ＋ `This reverts commit <sha>.` | patch |
| FAQ 建議的 `revert:` ＋ `Refs:` | 不發版 |

### 實測環境

| 元件 | 版本 |
|---|---|
| Node.js / git | 22.23.5 / 2.45.1.windows.1 |
| @commitlint/cli、config-conventional | 21.3.0 |
| @semantic-release/commit-analyzer | 13.0.1 |
| conventional-changelog-angular（分析器使用） | 8.3.1 |
| conventional-changelog-conventionalcommits | 10.4.1 |

## 5. 生態現況

### 規則基準比較

| 項目 | config-conventional | Angular 指南 |
|---|---|---|
| type | 11 種：build chore ci docs feat fix perf refactor revert style test | 8 種：build ci docs feat fix perf refactor test |
| 長度 | header、body、footer 每行 100 | 指南未列上限 |
| 主旨 | 禁止特定大小寫格式與半形句號 | 祈使句現在式、首字母小寫、不加句號 |
| body | 選填；缺空行只警告 | `docs` 以外必填，至少 20 字元 |

Git 官方文件另建議摘要行不超過 50 字元。

### 版號與發布工具

| 工具 | 行為 | 依據 |
|---|---|---|
| semantic-release | 預設 angular preset。`feat` → minor，`fix`、`perf`、revert → patch，`docs`、`chore` 等不發版。不支援指定 0.x 起始版號 | 文件、預設規則檔、部分實測 |
| release-please | 只有 `feat`、`fix`、`deps` 等會開發版 PR，支援 `!`。預設下 0.3.1 遇破壞性變更升 1.0.0，開啟 `bump-minor-pre-major` 才升 0.4.0。`Release-As:` 可指定版號。官方強烈建議 squash merge | 文件與原始碼判讀，未執行 |

### 採用時的配套

- **本機檢查：** commitlint 掛在 husky 的 `commit-msg` hook（不是 `pre-commit`）。
- **Squash merge：** 進主幹的通常是 PR 標題，常用 `amannn/action-semantic-pull-request@v6` 檢查。需在 GitHub 啟用預設使用 PR 標題，否則單一 commit 的 PR 會帶入該 commit 訊息。
- **預設略過的訊息：** commitlint 會忽略 merge、`Revert …`、`fixup!`、`squash!`、`amend!`、純版號等訊息。

### 反對意見

[Sumner Evans，2026-06-02](https://sumnerevans.com/posts/software-engineering/stop-using-conventional-commits/) 主張 scope 比 type 重要，type 多半與描述重複；自動 changelog 與版號推斷會被 revert 和誤判打亂。他建議改用 scope 開頭的格式，如 Linux、Go、Git 的慣例。對 skill 的啟示：repo 沒有採用 Conventional Commits 時，不應強行套用。

## 6. 限制與來源

### 限制

- 未驗證 GitHub 對共同作者的辨識，也未在 Codex 上測試任何行為。
- release-please 沒有實際執行；1.0.0 的結果依原始碼中的版號策略類別判讀。
- 未研究 commitizen、git-cliff、changesets 等工具。
- 社群同類 skill 只看過搜尋摘要與官方說明頁，沒有逐一審閱內容。
- 反對意見只深入讀了一篇文章。

### 來源

- [規範英文版](https://www.conventionalcommits.org/en/v1.0.0/)
- [規範繁中版](https://www.conventionalcommits.org/zh-hant/v1.0.0/)
- [Angular 指南](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md)
- [config-conventional](https://github.com/conventional-changelog/commitlint/tree/master/%40commitlint/config-conventional)
- [commitlint 本機設定](https://commitlint.js.org/guides/local-setup.html)
- [semantic-release](https://github.com/semantic-release/semantic-release)
- [semantic-release FAQ](https://semantic-release.gitbook.io/semantic-release/support/faq)
- [commit-analyzer](https://github.com/semantic-release/commit-analyzer)
- [release-please](https://github.com/googleapis/release-please)
- [git-commit](https://git-scm.com/docs/git-commit)
- [git-interpret-trailers](https://git-scm.com/docs/git-interpret-trailers)
- [action-semantic-pull-request](https://github.com/amannn/action-semantic-pull-request)
- [Claude Code skills](https://code.claude.com/docs/en/skills)
- [Skill 撰寫指引](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- [官方 agent skill](https://conventional-changelog.js.org/getting-started/agent-skills/)
