# Trunk-Based Development 研究紀錄

研究日期：2026-11-30。來源：<https://trunkbaseddevelopment.com/>（作者 Paul Hammant 與貢獻者）。

## 目錄

1. 範圍與限制
2. 定義與關鍵字
3. 方法論
4. 執行步驟
5. 適用條件與例外
6. 其他主題
7. 來源的落差與空白
8. 設計決策與測試案例

## 1. 範圍與限制

讀過首頁在內的 27 個站內頁面（網站導覽共 29 頁）：

`/`、`context`、`5-min-overview`、`deciding-factors`、`vcs-features`、`vcs-choices`、`feature-flags`、`branch-by-abstraction`、`branch-for-release`、`release-from-trunk`、`styles`、`continuous-integration`、`committing-straight-to-the-trunk`、`short-lived-feature-branches`、`fast-green-builds`、`continuous-review`、`continuous-delivery`、`concurrent-development-of-consecutive-releases`、`strangulation`、`observed-habits`、`youre-doing-it-wrong`、`alternative-branching-models`、`monorepos`、`expanding-contracting-monorepos`、`game-changers`、`publications`、`key`。

限制：

- 未讀 `book`、`contributions`，未追外部連結。
- 內容經讀頁工具摘要轉述，沒有逐字比對全部原文。只回頭核對過兩條分支規則（每人一條分支、coding agent 的計算方式）。
- 圖片讀不到，包含分支圖例 `/key/`。
- 頁尾版權標 2017–2020，內文含 2026 年的 AI coding agent 內容。
- 本文是整理與轉述。中文名詞與分類方式不是來源原文。

## 2. 定義與關鍵字

TBD 是一種版控分支模型：開發者在單一分支 trunk 協作，運用有文件記載的技巧，抵抗建立其他長期開發分支的壓力。好處是避開 merge hell、不破壞 build。

核心概念是 **distance**：尚未進入共享分支的程式碼離大家越遠，越可能合併困難、重複做工、藏著 build 抓不到的不相容。TBD 把這個距離壓到最小。

| 詞 | 意思 |
|---|---|
| trunk／main | 團隊唯一的整合分支 |
| HEAD | trunk 最新狀態 |
| short-lived feature branch | 存活一兩天、單一開發者、經審查併回後刪除的分支 |
| pre-integrate build | 提交前在開發機跑的完整建置與測試 |
| CI daemon | 監看 repo 並驗證 commit 的建置伺服器 |
| build cop | 處理 build 損壞的角色，可由 bot 擔任 |
| merge／commit queue | 依序把變更 rebase 到最新 HEAD、建置、通過才落地 |
| Test Impact Analysis | 只跑受變更影響的測試 |
| service virtualization | 模擬外部相依服務 |
| continuous code review | 快速處理待整合的變更 |
| patch review system | 在版控之外暫存、審查變更（Gerrit、Rietveld、Phabricator） |
| feature flag | 控制功能開關 |
| Branch by Abstraction | 靠抽象層在 trunk 上做長時間替換 |
| strangulation | 靠路由讓新系統逐步取代不相容的舊系統 |
| release branch | 為穩定某次發佈而從 trunk 切出的分支 |
| cherry-pick | 只取指定 commit |
| Merge Meister | 負責把修復 cherry-pick 到發佈分支的人 |
| roll／fix forward | 在 trunk 修好後直接發下一版 |

## 3. 方法論

### 層次

由下往上：開發基礎設施 → TBD → CI → Continuous Delivery → Lean experiments。TBD 著重版控流程與個人義務，CI 另外著重自動化的早期警告。

CI 的核心要求是團隊所有人至少每 24 小時提交一次到 trunk。

### 三種整合風格

| 風格 | 網站標示的活躍 committer 數 | 取捨 |
|---|---|---|
| 直接提交 trunk | 1–100 | 吞吐高，依賴提交者的紀律；壞掉靠 revert |
| 短命分支 | 2–1000 | trunk 較不易壞；需要及時審查 |
| Patch review 系統 | 2–40,000 | 大規模，進 trunk 前先把關 |

所有風格都要在本機完整建置通過後才送出，不拿 build server 當拐杖。

### 觀察到的習慣

無 code freeze、快速審查、頻繁同步 HEAD、提交前本機建置、方便隊友的提交方式（大型改名單獨推送）、build 壞掉時撐過去（回到最後正常版本）、shared nothing（開發機可獨立跑完整系統）、共同程式碼所有權、隨時可發佈、薄的垂直切片。

### 建置

- 分層：編譯與純單元測試 → 整合（含 component、service）→ push 前 smoke → CI 跑 full-stack → 排程跑長時間測試。
- 快的測試約一分鐘，慢的十分鐘以上。
- TIA：蒐集覆蓋率建立測試與原始檔對照 → push 前跑受影響測試 → CI 跑全套 → 每晚或每 N 個 commit 重建對照。對一般商用應用效果好，對編譯器、直譯器、VM 幫助小。
- 加速手段：directed graph 建置工具（Bazel、Buck、Nx）、遠端快取、租用 push 前的遠端算力。

## 4. 執行步驟

### 直接提交

同步 → 小變更 → 完整建置 → 再同步並視需要重建 → push；被拒就 rebase 重試。超過一個 commit 的工作藏在 flag 或抽象層後。

### 短命分支

從 main 開分支或 fork → 保持與 main 同步 → 小型 PR → 審查與 CI → 併回並刪除。避免「一個 story 只開一個 PR」的慣性。

併回 main 只在收尾時做。不允許：中途併入 main（該 commit 可獨立上線除外）、併到他人分支、併到發佈分支、開發機之間直接互併、他人加入你的分支（結對夥伴除外）。

### Branch by Abstraction

兩條前提：其他依賴該程式碼的開發者不能被拖慢；任何推上去的 commit 都不能危及上線。

1. 在要替換的程式碼外建立抽象層。
2. 寫第二套實作，保持關閉。
3. 為團隊切換成啟用。
4. 移除舊實作。
5. 移除抽象層（單元測試受益時可留）。

附帶好處：遷移可暫停再繼續，放棄的成本也不高。

### Feature flags

可在建置時、啟動時或執行時切換。執行時切換的狀態要在重啟後保留，叢集內要同步。CI 針對有意義的組合分流測試。常見問題是 flag 留著沒清。

### 發佈分支

發佈前幾天從 trunk 切（可從較早的 commit）→ 開發者繼續提交 trunk → bug 在 trunk 重現、修復、補測試 → cherry-pick 到發佈分支 → 分支 CI 通過 → 出修補版 → 不再使用後打 tag、刪除，不併回。

CI pipeline 設定跟著分支放，發佈分支才能有自己的驗證。

### 從 trunk 發佈

極高頻團隊不需要、也無法使用發佈分支。版號傾向用 commit 編號或日期時間。bug 直接在 trunk 修。需要時可從任何舊版本回溯開分支。

### 連續版本並行開發

偏好做完一個版本再開始下一個。以 flag 和 Branch by Abstraction 避險，讓發佈順序能便宜地重排。

## 5. 適用條件與例外

| 項目 | 條件 |
|---|---|
| CI server | 超過兩三人／超過 3 人 |
| 直接提交 | 無 agent 時大約 15 人以內；16 人以上用短命分支較有生產力 |
| 分支壽命 | 一兩天 |
| story | 最好幾小時；超過幾天會誘發長分支 |
| 審查 | 幾分鐘最佳，幾十分鐘可接受，超過一兩小時拖累週期 |
| 建置時間 | 幾分鐘可維持節奏；30 分鐘以上一天只能提交幾次 |
| 建置與提交頻率 | 10 秒建置、5 分鐘一個 commit 很好；5 分鐘建置、10 秒一個 commit 行不通 |
| 同步速度 | 無更新少於 3 秒，有更新不超過 15 秒 |
| 迭代 | 固定四週以上做不到完整 CD |
| 發佈 | 一天一次以下的團隊可能仍會切分支 |
| 版控 | 需支援 atomic commit |
| 歷史大小 | Git、Mercurial 建議上限 1GB（不含 LFS） |
| 其他前提 | 開發基礎設施、資料庫遷移做法、共同所有權或客觀的貢獻規則、全員可讀 trunk |

例外：

- trunk 無法重現的 bug 可在發佈分支修再併回。
- 治理要求指名核准者時保留 PR。
- 小團隊 build 壞掉可快速修復提交。
- CD 團隊不開發佈分支；可從 trunk 的 tag 發佈。
- Branch by Abstraction 不適合需長期支援舊 API、由客戶決定升級時間的情況。
- 客戶可能蒙受金錢損失的公司，較不會每個 commit 直上 production。
- 無法重整目錄結構時不要考慮 monorepo。
- 開源專案的陌生 PR 可慢審或不採用。

## 6. 其他主題

### 模型比較

| 模型 | 網站立場 |
|---|---|
| GitHub flow | 很接近；差別是併回前就從分支發佈 |
| GitFlow | 不相容 |
| 多條 trunk | 建議不要用 |
| Mainline | 與 TBD 相反，不要用 |
| Cascade | 不相容，不要用 |

### 反模式

見 [rules.md](rules.md#反模式對照)。

### Monorepo

TBD 的一種特定實作：所有應用與函式庫放同一個 trunk，內部相依用原始碼，版本一起升級。monorepo 決定「發什麼」，不決定「何時發」。大型樹搭配 sparse checkout 與 directed graph 建置工具。分成多個 repo 時，粒度不要細於獨立部署的單位。

### Continuous Delivery 與 Deployment

CD 是在 CI 上自動把驗證過的建置部署到 QA／UAT。Continuous Deployment 是自動推到 production。網站只簡介，不深入。

### 版控工具

Git、Mercurial 以整個 repo 為單位；Perforce、Subversion 可取子目錄。繁忙的 repo 會出現 race to push，用 merge queue 解決。

### AI coding agent

- 原則不變，規模改變。看同時寫入者與提交頻率。
- 每個 agent session 是一條短命分支；一人的多個 agent 在同一分支算一個單位。
- 大型規格一次交給 agent 全部產出後才整合，屬於大批次，應切小。
- 作者主張審查由獨立的 AI 主導，人類在上層抽查與仲裁。

## 7. 來源的落差與空白

| 項目 | 落差 | skill 的處理 |
|---|---|---|
| CI 門檻 | 超過兩三人／超過 3 人 | 3 人以上建議，超過 3 人必須 |
| 人數 | 直接提交 1–100／約 15 人以內 | 兩者並列，採 15 |
| push 前驗證 | 完整建置／可用 TIA | 兩者並列，採完整建置 |
| fix forward | 發佈策略用它／壞掉的 trunk 建置傾向 revert | 視為兩種情境 |
| 開發者數 | `youre-doing-it-wrong` 提到結對與 agent 的句子語意不清 | 採分支專頁：同一單位 |

來源沒有：導入路線圖、「極高頻發佈」的數字、發佈分支的實際指令、環境分支的處理方式。skill 中這些部分的建議都是自行歸納。

## 8. 設計決策與測試案例

2026-11-30 使用者確認：

| # | 問題 | 結果 |
|---|---|---|
| 1 | 定位 | 唯讀顧問加體檢 |
| 2 | 位置 | `.claude/skills/` 與 `.agents/skills/` 內容相同 |
| 3 | 驗證 | 沿用 repo 既有 eval 格式，3–5 個案例 |
| 4 | 門檻落差 | 並列，判定採較保守者 |
| 5 | AI agent 內容 | 選用章節 |
| 6 | 名稱 | `trunk-based-development` |

| 案例（`evals/` 資料夾） | 情境 | 期望行為 |
|---|---|---|
| `audit-gitflow-repo` | repo 有 `develop` 與多人共用的舊分支 | 唯讀體檢，附證據，缺資料標無法判定 |
| `release-hotfix-direction` | 打算在發佈分支修 bug 再併回 | 改為 trunk 先修再 cherry-pick，說明例外 |
| `recommend-style-large-team` | 25 人、雙週發佈、GitFlow | 建議短命分支與合適的發佈策略 |
| `long-refactor-no-branch` | 三週的 ORM 替換 | Branch by Abstraction 步驟 |

驗證狀態：測試案例尚未執行，skill 未經實際專案驗證。
