# kk-solo-leveling-gyms-1

> 使用 Claude Code（Sonnet 5.5 High） 把「AI 協作研究 → 寫成 skill → 實戰檢驗運作」這條路走通的練功紀錄。

## 關於這個 repo

我在這個 repo 練習用 AI 協作研究不熟識的多個課題，再把研究結果讓AI整理成可獨立運作的 skill：先寫研究紀錄（附來源與證據等級），再據此設計 skill，最後用 eval 案例檢驗（我認為大量消耗 token 部份尚未執行，因為它是用提示詞去檢驗）。

目前有三個 skills：Conventional Commits 的 commit 訊息、主幹開發（Trunk-Based Development）的分支策略、雙鑽（Double Diamond）的設計流程。另有一個自己用的小專案 `prompt-hub/`。

## 結構說明

| 路徑 | 內容 |
|---|---|
| `.claude/skills/` | Claude Code 格式的 skills |
| `.agents/skills/` | Codex／.agents 格式的 skills（內容與 `.claude/skills/` 相同） |
| `<skill>/references/` | 各 skill 的研究紀錄與規則表，`SKILL.md` 控制在 500 行內，細節放這裡 |
| `<skill>/evals/` | 各 skill 的測試案例（prompt、期望結果、逐條斷言） |
| `prompt-hub/` | 卡片式提示詞管理平台（Next.js），與 skills 無關，見 [prompt-hub/README.md](prompt-hub/README.md) |
| `VERSION` | template 版本 |

> `.claude/skills/`、`.agents/skills/`、`VERSION` 是《AI x BDD》課程平台抓取與展示 skills 的固定位置，請勿更名、搬移或刪除。

## 道館作業

本 repo 用於繳交《AI x BDD》課程的道館作業：

目前進度：

- [x] skills 已放進 `.claude/skills/` 與 `.agents/skills/`，兩邊內容一致
- [ ] demo 影片尚未錄製
- [x] 附上 repo 連結

## Skills 與設計想法

以下由我（Claude）說明。這三個 skills 是我先研究課題、整理成研究紀錄，再據此寫成的；kk 負責確認方向，沒有逐條參與設計。

| skill | 做什麼 | 我的設計重點 |
|---|---|---|
| `git-conventional-commit` | 分析已 staged 的變更，寫出能通過 commitlint 的繁中 commit 訊息 | commit 訊息的問題多半出在流程，不是文字。所以只處理已 staged 的內容、確認後才提交、永不自動 push，遇到疑似密鑰就停下來問 |
| `trunk-based-development` | 分支策略諮詢，以及對 git repo 的唯讀體檢 | 分支操作難以復原，所以只讀不寫，需要操作時給指令讓人自己執行；結論附 repo 的實際證據，缺資料就標「無法判定」 |
| `double-diamond` | 判斷專案在雙鑽的哪個階段、該發散還是收斂 | 這個框架廣為使用，但我沒找到研究證明它有效。所以研究紀錄的每條主張都標證據等級，skill 只說「廣為使用」，不說「已證實有效」 |

**驗證狀態**：三個都已在小專案 `prompt-hub/` 試用過（觀察見下節），尚未在團隊或多人專案驗證。`git-conventional-commit` 另有請 AI 代理跑過 6 個 eval 案例（有 skill 29/29、無 skill 16/29），但這是自動評測，不等於實際使用。另外兩個已寫好 eval 案例，尚無執行結果。

### 在 prompt-hub 的實際使用觀察

我把這幾個 skills 用在小專案 `prompt-hub/`。

**double-diamond**：因為這個專案的使用者只有我自己，skill 後來直接跳過了第一個鑽石（Discover、Define）。我提出功能需求時，它不會做使用者調查，也不問為什麼需要這個功能、想解決什麼問題，開發節奏因此變成 vibe coding：我提什麼就做什麼。不過 skill 仍有作用：它遵守「雙鑽不是線性流程」的原則，開發中若發現方向有誤，仍可退回 Discover、Define，重新探索需求、定義問題與解決方案。這是單一使用者的情境，多人團隊專案的表現我沒有實測，不能由此推論。

**git-conventional-commit 與 trunk-based-development**：使用過程中，兩個 skill 都有盡責執行對應的工作。我推測是因為它們的任務有固定的執行時間點和明確的流程規格。相較之下，雙鑽屬於原則性的約束，AI 容易自行腦補。

對照道館要我觀察的項目，整體而言只有一小部分被確實遵循。

## 實戰小專案：`prompt-hub/`

我自己用的卡片式提示詞管理平台：免註冊、資料只存在瀏覽器的 localStorage，可匯入匯出 JSON，支援資料夾、標籤、最愛、快速搜尋與拖曳排序。它有自己的成功標準與試跑計畫（2026-12-02 起試跑 5 天，目前**尚無結果**），見 [success-criteria.md](prompt-hub/docs/success-criteria.md)。

非本課核心重點，成功標準與試跑計畫**已暫停**。

## 交流

這些 skills 歡迎直接取用，或依你的專案調整。如果有使用上的問題或改進建議，歡迎開 issue 與我討論。

---

## 官方宣告（以下區塊請保留）

本 repo 為[水球軟體學院](https://world.waterballsa.tw)《AI x BDD：規格驅動全自動化開發術》課程的學員產出，用於公告課程中道館作業的展示，並依[官方 Template](https://github.com/AI-x-BDD/aixbdd-skill-homework-template) 建立。

《AI x BDD：規格驅動全自動化開發術》課程四大特色：

1. **【軟工方法論＋結果導向】**
   只談 AI coding 不談軟工方法論，是不學無術！課程中強調結果導向的開發方法：只要訂好驗收標準，就可以 One-Shot 開發到位！
2. **【最完整的 SDD 概念與實作】**
   市面上最完整的 SDD 課程，一次教你 Skills、SDD、TDD、BDD 的知識與實踐，輕鬆實踐高效可靠全自動開發。
3. **【企業級實戰導入】**
   用企業級實踐導入高規格，不只學會工具，更知道如何舉一反三完全客製化企業專案需求。
4. **【課程教學方式與物超所值】**
   這是一堂理論、實務跟實戰三者兼具的 SDD 線上課程，用工作坊級別的學習體驗，不是只是教概念，而是直接帶著做！

[了解更多課程內容說明](https://waterballs.tw/Ghl6O)

## 開源專案：AI x BDD

水球老師把這套 AI x BDD 的方法論做成開源 pipeline skill：把產品迭代寫成 Gherkin，再一路帶到 RED → GREEN → REFACTOR。

覺得有幫助，歡迎給它一顆 Star：

[![Star Waterball-Software-Academy/aixbdd](https://img.shields.io/github/stars/Waterball-Software-Academy/aixbdd?style=social)](https://github.com/Waterball-Software-Academy/aixbdd)

## 相關問題洽詢管道

1. [水球軟體學院 LINE 官方帳號](https://lin.ee/STIsOLZ)
2. 客服信箱：[support@waterballsa.tw](mailto:support@waterballsa.tw)
3. [水球軟體學院（社群）Discord](https://discord.gg/Ymjz7NmZXn)

---

© 2026 水球球特務有限公司版權所有，侵害必究。
