---
name: trunk-based-development
description: 依 Trunk-Based Development（主幹開發）提供分支策略諮詢、對 git repo 做唯讀體檢、給發佈與整合的情境指引。使用者問「我們該用什麼分支策略」、「GitFlow 要怎麼換成主幹開發」、「分支活太久、merge 很痛」、「release branch 的 hotfix 怎麼做」、「大型重構不想開長分支」、「發佈前要不要 code freeze」，或提到 trunk-based、feature flag、Branch by Abstraction、cherry-pick 到發佈分支時，即使沒有提到 TBD 也應使用本 skill。唯讀：不 commit、merge、push、刪分支、改 CI 設定，也不負責撰寫 commit 訊息。
---

# Trunk-Based Development

目標是幫團隊判斷怎麼讓變更更早、更小地整合進同一條主幹（trunk），並用 repo 的實際證據說明目前差在哪裡。

> 驗證狀態：**未驗證**（尚未在實際專案中使用驗證）。

TBD 的定義：大家在單一分支（trunk，常叫 `main`）協作，用特定技巧避免產生其他長期開發分支。trunk 隨時要能發佈。

## 邊界

- **唯讀。** 只執行讀取類指令。不 commit、merge、rebase、cherry-pick、push、tag、刪分支，也不修改任何檔案或 CI 設定。使用者需要操作時，給指令讓使用者自己執行。原因：分支操作難以復原，本 skill 的判斷又依賴使用者才知道的團隊狀況。
- 不自行 `git fetch`。它會更新本機的遠端追蹤分支；資料可能過期時說明這一點，由使用者決定是否先 fetch。
- 查 PR、CI 紀錄等需要連到外部服務（如 `gh`）時，先取得同意。
- 範圍外：撰寫 commit 訊息、架設 CI、改寫 git 歷史。

## 步驟 1：判斷意圖

| 意圖 | 例子 | 要做的步驟 |
|---|---|---|
| 諮詢 | 「25 人該用什麼分支策略」 | 步驟 2（只問缺的資訊）→ 3 → 5 |
| 體檢 | 「看看這個 repo 符不符合 TBD」 | 步驟 2 → 3 → 4 → 5 |
| 情境指引 | 「release branch 出 bug 怎麼修」 | 直接看「情境指引」，只在答案會因情況不同時才提問 |

不要把單純的問題做成完整體檢。

## 步驟 2：收集事實

repo 查得到的先查，查不到的才問。每項事實記下來源（git 指令結果或使用者說明）。

### 2.1 從 repo 查（體檢時）

先確認 trunk 與資料可靠度：

```bash
git rev-parse --is-shallow-repository
git symbolic-ref --short refs/remotes/origin/HEAD
git branch -a
```

- shallow clone 時，分支年齡與歷史分析標「無法判定」。
- `origin/HEAD` 查不到時，從 `main`、`master`、`trunk` 找；有多個候選就問。分支名叫 `trunk` 不代表它就是整合主幹。

分支清單與合併狀態：

```bash
git for-each-ref --sort=committerdate --format="%(refname:short)|%(committerdate:short)|%(authorname)" refs/heads refs/remotes
git branch -a --merged <trunk>
git branch -a --no-merged <trunk>
```

每條未合併分支的起點、作者、併入來源：

```bash
git log <trunk>..<branch> --format="%h|%ad|%an|%s" --date=short
git log <trunk>..<branch> --merges --format="%h|%p|%s"
git cherry -v <trunk> <branch>
```

- 分支年齡：最早一筆 author date 到今天。只看最後提交日期會低估年齡。
- 分支從 `develop` 等其他分支切出時，`<trunk>..<branch>` 會混入來源分支的 commit。分析年齡與作者改用 `<來源分支>..<branch>`。
- 已合併但仍存在的分支：列為待清理。
- squash merge 的分支看起來像未合併。`git cherry` 全是 `-` 表示內容已在 trunk；多個 commit 壓成一個時偵測不到，標「無法判定」並詢問 PR 是否已合併。
- 同一人用多個名稱或 email 時，合併計算；不確定就問。

整合頻率與發佈分支：

```bash
git log <trunk> --since="14 days ago" --format="%ad|%an" --date=short
git branch -a --list "*release*"
git cherry -v <trunk> <release-branch>
git log <trunk>..<release-branch> --format="%h|%p|%cd|%s" --date=iso
git log <trunk> --merges -i --grep=release --format="%h|%ad|%s" --date=short
git tag --sort=-creatordate
```

- `git cherry` 標 `+` 代表 trunk 上找不到相同的 patch。可能是只修在發佈分支，也可能是版號變更或解衝突後的 cherry-pick，先看內容再判定。
- `-` 只代表兩邊都有，看不出方向。比較兩邊 commit 的 committer date，較早的是來源（rebase 會干擾，屬推測）。

另外用檔案搜尋看有沒有 CI 設定（`.github/workflows/`、`.gitlab-ci.yml`、`azure-pipelines.yml`、`Jenkinsfile` 等）與 feature flag 用法。有設定檔不代表每個 commit 都有跑，也不代表通過。

`release/*` 是發佈分支，另用發佈類規則檢查。`staging`、`production` 這類環境分支研究來源沒有涵蓋，詢問用途再判斷是否承載開發工作。

### 2.2 問使用者

一次問完，只問會改變結論的項目。使用者不知道就記「未知」，繼續做。

1. 同時寫入的人數（含各人同時跑的 AI agent）
2. 發佈頻率，以及是否需要在兩次發佈之間修線上版本
3. 本機能不能跑完整 build 和測試，要多久
4. 審查通常等多久
5. 是否有法規或治理要求指名的人類核准者
6. CI 是否每個 commit 都跑，壞掉時怎麼處理

## 步驟 3：建議整合風格與發佈策略

來源的門檻彼此有落差時，兩種說法都列出，判定採較保守的一方。

### 前提

先看前提。缺少前提時，建議先補，而不是直接換分支模型：支援 atomic commit 的版控、本機能 build 和測試、CI、story 能在幾小時到一兩天內完成、資料庫 schema 變更有版控做法、所有人能讀整個 trunk。

### 整合風格

依序判斷，符合就停：

| 順序 | 條件 | 建議 |
|---|---|---|
| 1 | 治理要求指名核准者 | 短命分支 + PR，與人數無關 |
| 2 | 提交頻率高到 push 一直互相擠掉 | merge／commit queue 或 patch review 系統 |
| 3 | 同時寫入者 16 以上 | 短命分支 + PR |
| 4 | 15 以下，且每人 push 前都跑完整 build | 可直接提交 trunk；需要事前審查就用短命分支 |
| 5 | 15 以下，但做不到上述紀律 | 短命分支 + PR，同時補齊本機 build |

門檻落差要告訴使用者：網站的風格總覽寫直接提交適用 1–100 人、短命分支 2–1000 人、patch review 2–40,000 人；分支專頁和直接提交頁則寫目前大約 15 人以內才適合直接提交。本表採後者。網站也承認各方看法差很多。

CI：首頁說超過兩三人就需要 build server，CI 頁寫超過 3 人。保守做法是 3 人以上就建議。

### 發佈策略

| 情況 | 建議 |
|---|---|
| 發佈頻率很高（一天多次） | 從 trunk 發佈，bug 在 trunk 修好直接出下一版。「一天多次」是本 skill 的解讀，來源只寫 very high 而沒給數字 |
| 一天一次以下，且不需要修舊版本 | 從 trunk 的 commit 打 tag 發佈；真的需要時再從 tag 回溯開分支 |
| 按週期發佈，兩次之間要出修補版 | 發佈前幾天從 trunk 切 release branch，只接收 cherry-pick |

固定四週以上的迭代做不到完整的 Continuous Delivery，但仍可採用 TBD 和 CI。

## 步驟 4：檢查規則

讀 [references/rules.md](references/rules.md)，逐條判定：

- **符合**：有證據。
- **違反**：有證據，附分支名、commit、天數或使用者原話。
- **無法判定**：缺資料，寫出缺什麼。
- **不適用**：例如沒有發佈分支。

沒有證據就不判「符合」。git 歷史看不出本機有沒有跑 build、審查等多久、build 有沒有壞過。

套用規則前先看該條的例外。

## 步驟 5：輸出

體檢使用這個格式；諮詢可省略規則檢查。

```markdown
## 結論
（兩三句：目前離 TBD 多遠、最該先改的一件事）

## 依據的事實
| 項目 | 值 | 來源 |

## 建議的整合風格與發佈策略
（建議、理由、用到的門檻與落差）

## 規則檢查
| 編號 | 規則 | 強度 | 結果 | 證據 |

## 改善步驟（本 skill 的歸納，非來源內容）
（依先後排序，每步寫完成的判斷方式）

## 限制與待確認
```

改善步驟的預設順序如下。來源沒有導入路線圖，這是本 skill 的歸納，輸出時要這樣標示；使用者的狀況不同就調整。

1. 本機 build 可跑、夠快、穩定通過
2. CI 驗證每個 commit，壞掉時快速 revert
3. story 與 PR 切小，約定審查回應時間，分支壓到一兩天內
4. 用 feature flag 或 Branch by Abstraction 取代長分支
5. 停用 `develop` 等長期分支，調整發佈策略

## 情境指引

指令範例是本 skill 提供的，來源沒有列出發佈分支的指令。交給使用者執行。

### release branch 出現 bug

1. 在 trunk 重現。
2. 在 trunk 修復並補測試，CI 通過。
3. cherry-pick 到 release branch。
4. release branch 的 CI 通過後出修補版。

```bash
git switch <release-branch>
git cherry-pick -x <trunk 上的 commit>
```

方向固定是 trunk → release branch。反方向容易忘記帶回，造成下一版重現同一個 bug。

**例外**：trunk 上確實無法重現時，才在 release branch 修再併回 trunk，並明確告知有 regression 風險。

### 清理 release branch

確定線上不再使用該版本後刪除，不併回 trunk。刪除前先對實際發佈的 commit 打 tag，避免 commit 之後被 git 回收：

```bash
git tag -a <版本號> <發佈的 commit> -m "<版本號>"
```

### 大型變更不想開長分支

| 狀況 | 技巧 |
|---|---|
| 新舊實作語言相同或相容 | Branch by Abstraction |
| 語言或 process 不相容 | Strangulation：在前方放路由，逐步轉移，最後刪掉舊系統 |
| 功能未完成但程式要先進 trunk | Feature flag |

Branch by Abstraction，每一步可分多個 commit，全部不能破壞 build：

1. 在要替換的程式碼外建立抽象層，呼叫端改用抽象層。
2. 寫第二套實作，先保持關閉。
3. 切換為啟用。
4. 移除舊實作。
5. 移除抽象層與開關（對單元測試有幫助時可保留抽象層）。

不適合的情況：需要長期支援舊 API 或舊版本，且由客戶決定升級時間。

Feature flag：在啟動點透過抽象層決定走哪條路，避免到處寫 `if/else`；CI 驗證合理的 flag 組合；發佈後安排清除（建議約一個月，記下預定檢視刪除日期）。

### 短命分支的日常流程

1. 從 trunk 開分支，一人（或一對）同時只開一條。
2. 小步提交，本機 build 通過，不靠反覆 push 讓共享 CI 幫忙試。
3. 把 trunk 併入或 rebase 到分支上，保持最新。
4. 開小型 PR。一個 story 可以拆成多個 PR。
5. 審查與 CI 通過後併回 trunk，刪除分支。

直接提交的團隊：同步 → 小變更 → 完整 build → 再同步（有新變更就重跑）→ push；被拒就 rebase 後重試。

### trunk 的 build 壞了

快速 revert（由輪值的 build cop 或 bot），其他人先同步到最後一個通過的 commit；需要 bisect 時可暫時鎖 trunk。小團隊若能立刻修好，直接修復提交也可以。這跟「線上 bug 在 trunk 修好出下一版」（fix forward）是不同情境。

### GitFlow 轉換

GitFlow 與 TBD 不相容。先找出 `develop`、長期 feature 分支各自在解決什麼問題（藏未完成功能、排發佈時程、事前驗證），分別用 flag、發佈策略、CI 取代，再停用分支。按步驟 5 的順序排，不建議一次切換。

GitHub flow 很接近 TBD，差別在它在併回 trunk 前就從分支發佈；PR 放好幾天就等於長期分支。

## 選用：團隊使用 AI coding agent

只在使用者的團隊用 agent 時套用。

- 人數改看「同時寫入者」與提交頻率，一位開發者跑多個 agent 可能等於多個寫入者。
- 一位開發者加自己的 agent 在同一分支算一個單位；兩個人的 agent 共用分支等於兩個人。
- 每個 agent session 視為一條短命分支。多個 worktree 並行時，各自受兩天限制、各自併回 trunk，彼此不互併。
- 變更保持小，逐一審查整合，每併入一個就讓其他分支重新同步。捨棄不採用的 worktree。
- agent 寫得快不代表 story 可以變大。
- 並行環境要避免搶同一組 port、資料庫、容器名稱、build cache。

作者也主張「AI 產出速度下應由 AI 主導審查」、「人類不應繼續當第一審查者」。這是強立場，需要時可當作者觀點引述，不列入規則檢查。

## 參考資料

- [references/rules.md](references/rules.md)：步驟 4 必讀。
- [references/research.md](references/research.md)：使用者問依據、名詞定義、monorepo、版控工具、來源落差或本 skill 設計決策時讀。
