# TBD 規則檢查表

體檢時逐條判定「符合／違反／無法判定／不適用」。依據的來源頁面是 `https://trunkbaseddevelopment.com/` 下的路徑。

強度：**必須**、**禁止**是來源明確要求；**應該**是建議或偏好。強度分級是本 skill 依來源語氣歸納的。

## 整合與建置

| 編號 | 強度 | 規則 | 怎麼查 | 例外與注意 | 來源 |
|---|---|---|---|---|---|
| I1 | 必須 | 每位成員至少每 24 小時提交一次到 trunk | 近 14 天 trunk 的作者與日期 | 休假、squash、代為合併都會影響，只能當指標；不確定就問 | `/` |
| I2 | 必須 | 不破壞 build，每個進 trunk 的 commit 都能上線 | CI 紀錄、詢問；revert commit 頻率可當線索 | trunk 偶爾會壞，重點是快速復原 | `/5-min-overview/`、`/observed-habits/` |
| I3 | 必須 | commit／push 前在本機跑 build | 詢問 | 來源多處要求完整 build，`/fast-green-builds/` 允許用 Test Impact Analysis 只跑受影響測試、全套交給 CI。保守判定採完整 build，使用 TIA 時註明 | `/styles/`、`/fast-green-builds/` |
| I4 | 必須 | 有 CI 守護 trunk（3 人以上建議，超過 3 人必須） | CI 設定檔；是否每個 commit 都跑要問 | 極小團隊靠本機 build 可延後建置 | `/continuous-integration/` |
| I5 | 應該 | trunk build 壞掉時快速 revert，不讓全隊等修復 | 詢問 | 小團隊能立刻修好時可直接修復 | `/fast-green-builds/` |
| I6 | 應該 | build 快：幾分鐘可維持節奏 | 詢問 build 時間 | 30 分鐘以上每天只能提交少數幾次 | `/deciding-factors/` |
| I7 | 應該 | flaky test 盡快修復或隔離 | 詢問、搜尋被跳過的測試 | 隔離後要追蹤 | `/fast-green-builds/` |
| I8 | 應該 | 不把共享 CI 當個人 build（反覆 push 看結果） | 分支上連串的修 CI commit 是線索 | 本機跑不了的檢查放 PR 或 merge queue job | `/youre-doing-it-wrong/` |

## 分支

只適用於 trunk 以外的開發分支，發佈分支看下一節。

| 編號 | 強度 | 規則 | 怎麼查 | 例外與注意 | 來源 |
|---|---|---|---|---|---|
| B1 | 必須 | 短命分支只存活一兩天，審查等待也算 | 最早 author date 到今天（或合併日） | 超過 2 天判違反；squash 合併的分支先確認狀態 | `/short-lived-feature-branches/` |
| B2 | 必須 | 一條分支一位開發者 | 分支獨有 commit 的作者 | 結對夥伴、本人的 coding agent 算同一單位 | `/short-lived-feature-branches/` |
| B3 | 應該 | 一人（或一對）同時只有一條分支 | 未合併分支依作者分組 | 多個 worktree 並行時，各條仍受 B1 並獨立併回 | `/short-lived-feature-branches/` |
| B4 | 禁止 | 併到他人的短命分支，含自己兩條進行中分支互併 | 分支內 merge commit 的第二個 parent 是否來自 trunk | 把 trunk 併入分支是允許的 | `/short-lived-feature-branches/` |
| B5 | 禁止 | 分支做到一半就併回 trunk | trunk 上同一分支多次 merge | 該次併入的內容可獨立上線時允許 | `/short-lived-feature-branches/` |
| B6 | 禁止 | 從短命分支併到發佈分支 | 發佈分支的 merge commit | 無 | `/short-lived-feature-branches/` |
| B7 | 應該 | 合併後刪除分支 | `git branch -a --merged` | 審查紀錄保留在平台上即可 | `/5-min-overview/` |
| B8 | 禁止 | 有其他長期開發分支（`develop`、長期專案分支、多條 trunk） | 分支清單與年齡 | 發佈分支另計；環境分支先問用途 | `/alternative-branching-models/` |

## 審查

| 編號 | 強度 | 規則 | 怎麼查 | 例外與注意 | 來源 |
|---|---|---|---|---|---|
| V1 | 應該 | 審查不堆積：幾分鐘最佳，幾十分鐘可接受，超過一兩小時拖累週期 | 詢問或 PR 紀錄 | 開源專案陌生貢獻者的 PR 慢審可接受；結對可視為審查 | `/continuous-review/` |
| V2 | 應該 | 退件理由客觀且公開，不因「只有我能改這裡」退件 | 詢問 | 可依目錄控管寫入權限 | `/continuous-review/` |

## 發佈

沒有發佈分支時，R1–R7 標不適用。

| 編號 | 強度 | 規則 | 怎麼查 | 例外與注意 | 來源 |
|---|---|---|---|---|---|
| R1 | 應該 | 發佈分支在需要時才切（如發佈前幾天） | 分支點日期與發佈日期 | 可從較早的正常 commit 切，或從 tag 回溯開 | `/branch-for-release/` |
| R2 | 禁止 | 在發佈分支持續開發 | 分支獨有且非 cherry-pick 的 commit | 版號變更等發佈雜項另外判斷 | `/branch-for-release/` |
| R3 | 應該 | bug 先在 trunk 修，再 cherry-pick 到發佈分支 | `git cherry` 與 committer date | trunk 無法重現時可反向，需接受 regression 風險 | `/branch-for-release/` |
| R4 | 禁止 | 用 merge 把 trunk 併進發佈分支，或發佈分支互併 | 發佈分支的 merge commit | 連續 cherry-pick 全部 commit 視同 merge | `/youre-doing-it-wrong/` |
| R5 | 禁止 | 發佈分支結束時整條併回 trunk | trunk 上的 release merge | R3 的例外 | `/youre-doing-it-wrong/` |
| R6 | 應該 | 不再使用的發佈分支刪除，刪前對發佈 commit 打 tag | tag 清單與分支清單 | 無 | `/branch-for-release/` |
| R7 | 禁止 | 同一條發佈分支沿用多個主要版本 | 分支壽命與其上的版本 tag | 兩條發佈分支短暫並存可接受 | `/youre-doing-it-wrong/` |
| R8 | 應該 | 沒有 code freeze，發佈前後提交節奏不變 | 發佈日前後的提交量、詢問 | 少數人可專注修發佈版 bug | `/observed-habits/` |

## 大型變更

| 編號 | 強度 | 規則 | 怎麼查 | 例外與注意 | 來源 |
|---|---|---|---|---|---|
| C1 | 應該 | 跨多個 commit 的未完成工作用 flag 或 Branch by Abstraction 隱藏，不開長分支 | 長分支內容、flag 用法 | 見 SKILL.md 的不適用情況 | `/committing-straight-to-the-trunk/` |
| C2 | 應該 | CI 驗證合理的 flag 組合 | CI 設定 | 沒用 flag 標不適用 | `/feature-flags/` |
| C3 | 應該 | 用不到的 flag 要清掉 | flag 建立日期、清單 | 約一個月是建議值 | `/feature-flags/` |

## 反模式對照

| 反模式 | 對應規則 |
|---|---|
| 只是把分支取名為 trunk | B1、B2、B8 |
| 把發佈分支的修復 cherry-pick 回 trunk | R3 |
| 對發佈分支用 merge 而非 cherry-pick | R4 |
| 「短命」分支活太久 | B1 |
| 多人共用短命分支 | B2 |
| 發佈前開發節奏改變（freeze、unmerge） | R8 |
| 長期沿用同一條發佈分支 | R7 |
| 發佈分支之間互併 | R4 |
| 發佈分支結束時整條併回 | R5 |
| 靠 push 到 PR 分支確認 build 是否通過 | I8 |
