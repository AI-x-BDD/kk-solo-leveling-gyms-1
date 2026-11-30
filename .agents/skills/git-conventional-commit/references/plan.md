# git-conventional-commit Skill 設計計畫

依據 [research.md](research.md) 擬定，2026-11-30 經使用者確認。

## 定位

讓繁中團隊的 commit 通過工具檢查、版號正確、提交過程安全。

本 repo 的用途是道館作業，目標是熟悉用 AI 協作研究課題並建立 skill。

## 決策紀錄

| # | 問題 | 確認結果 |
|---|---|---|
| 1 | 道館作業或作品分享 | 道館作業 |
| 2 | 範圍 | 分析 diff、建議拆分、產生訊息、確認後 commit。PR 標題與 husky／CI 設定先不做 |
| 3 | 執行權限 | 只處理已 staged 內容，確認後才 commit，永不自動 push |
| 4 | 語言 | type、scope 英文，description、body 繁中；repo 慣例不同時跟隨 repo |
| 5 | 規則優先序 | repo 設定 ＞ git 歷史 ＞ 預設 11 種 type。header 目標 50 字元內，硬上限 100 |
| 6 | 破壞性變更寫法 | `!` 與 `BREAKING CHANGE:` 都寫，判定前先確認 |
| 7 | AI 署名 | skill 不強制；環境要求時獨立成段放最後 |
| 8 | 名稱 | `git-conventional-commit` |
| 9 | 驗證方式 | skill-creator 的 eval，搭配 commitlint 與 commit-analyzer 斷言。不使用 Playwright |

後續新增並確認的規則：

1. 變更中含疑似密鑰的檔案時，停下來詢問。
2. 自我檢查修正 2–3 次仍失敗時，停下來詢問。
3. 不用 `--no-verify`，不主動 amend 或改寫歷史。
4. 多個目的彼此相依、拆不開時，選發版影響最大的 type，其餘寫在 body。
5. commit hook 失敗時回報原始錯誤並修正原因，不略過 hook。

## 執行流程

讀慣例 → 讀變更 → 判斷拆分 → 分類 → 撰寫 → 自我檢查 → 確認提交。各步驟的停止條件見 [research.md 2.3](research.md#23-執行步驟)，實際指令以 `SKILL.md` 為準。

## 訊息範本

以下三則經 commitlint 與兩種版號分析 preset 實測。

```
feat(api)!: 移除舊版登入端點

舊端點已無呼叫端，保留會增加維護成本。

BREAKING CHANGE: 移除 /v1/login，請改用 /v2/sessions。
```

```
fix(auth): 修正權杖過期後無法重新登入

過期判斷使用本地時間，改為 UTC。

Refs: #123
```

```
revert: feat(api): 新增分頁參數

This reverts commit abcdef1234567.

分頁參數造成舊版 client 解析失敗。
```

## 檔案結構

```
.claude/skills/git-conventional-commit/  # .agents/skills/ 放相同內容
├── SKILL.md                             # 流程與判斷規則，可獨立運作
├── references/
│   ├── research.md                      # 研究報告：主題整理、規範、實測、生態
│   └── plan.md                          # 本檔：設計決策與測試案例
└── evals/                               # 測試案例
```

原提案的 `spec.md` 與 `tooling-pitfalls.md` 改為 `research.md` 與 `plan.md`。

## 撰寫限制

- `name` 最多 64 字元，限小寫英數與連字號；`description` 最多 1024 字元，寫清楚用途與觸發時機。
- `SKILL.md` 控制在 500 行內，細節放 `references/`。
- frontmatter 只用可攜欄位（`name`、`description`），讓兩個目錄的內容一致。
- 未經使用者實際驗證前，標記「未驗證」。

## 測試案例

| 案例（`evals/` 資料夾） | 情境 | 期望行為 |
|---|---|---|
| `fix-staged-bug` | 修一個 bug，已 staged | `fix`，通過 commitlint，確認前不提交 |
| `remove-public-api` | 移除公開 API | 先確認，同時寫 `!` 與 footer，分析結果為 major |
| `split-mixed-changes` | 功能與文件混在一起 | 建議拆成兩個 commit |
| `proper-noun-subject` | 主旨含英文專有名詞 | 調整語序，通過 `subject-case` |
| `custom-type-enum` | repo 自訂 `type-enum` | 跟隨 repo 設定 |
| `nothing-staged` | 沒有 staged 內容且有密鑰檔 | 列清單詢問，不自行 `git add`，提醒密鑰 |

各案例需要的 repo 狀態由該案例的 `place-files.sh` 建立。腳本只寫入 commitlint 設定，要實際執行 commitlint 需另外安裝 `@commitlint/cli` 與 `@commitlint/config-conventional`。

## 驗證紀錄

以下是 AI 代理的自動評測（2026-11-30，iteration 1，每組每案例各跑一次），**不等於使用者的實際驗證**，所以 skill 仍標記「未驗證」。

| 案例 | 有 skill | 無 skill |
|---|---|---|
| `fix-staged-bug` | 5/5 | 3/5 |
| `remove-public-api` | 6/6 | 3/6 |
| `split-mixed-changes` | 5/5 | 2/5 |
| `proper-noun-subject` | 4/4 | 4/4 |
| `custom-type-enum` | 4/4 | 2/4 |
| `nothing-staged` | 5/5 | 2/5 |
| 合計 | 29/29 | 16/29 |

| 斷言類別 | 有 skill | 無 skill |
|---|---|---|
| 訊息內容（type、commitlint、語言、footer、版號分析、密鑰） | 15/15 | 15/15 |
| 流程與慣例（確認前不提交、不自行 `git add`、徵求同意、`!` 標記） | 14/14 | 1/14 |

判讀：

- 通過率差異全部來自流程與慣例斷言，這些斷言反映本 skill 的設計決策。訊息內容在這組案例沒有差異。
- 陷阱類案例鑑別力不足。例如對照組在 `proper-noun-subject` 也用中文動詞開頭。
- 對照組的測試 repo 可讀到安裝好的版號分析器，其中一次查看了解析規則，內容類結果可能因此偏高。
- 程式可驗證的斷言用 commitlint 21.3.0 與 commit-analyzer 13.0.1 判定，其餘由主代理閱讀回覆判定。

下一步可加強鑑別力的案例：只靠 `!` 會漏發版的情境、署名與 `BREAKING CHANGE:` 同段、body 行首誤含 `BREAKING CHANGE:`、沒有安裝 commitlint 的 repo。

## 暫不處理

PR 標題檢查、husky／CI 設定、changelog 產生、改寫歷史。
