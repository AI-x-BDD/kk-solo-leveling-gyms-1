# Prompt Hub

卡片式提示詞管理平台（網頁公開版）。免註冊，資料只存在使用者瀏覽器的 localStorage，可匯入匯出 JSON。

## 功能

- 卡片式管理提示詞（新增、編輯、刪除、一鍵複製）
- 拖曳卡片調整順序（也可用卡片上的 ← → 按鈕，支援鍵盤）：整個提示詞庫只有一套手動順序，新增的卡片放最前面；套用資料夾、標籤或最愛篩選時也能拖，只調整可見卡片的相對順序，被隱藏的卡片位置不變；順序會存進匯出的 JSON（`prompts` 陣列的順序）
- 資料夾分類（刪除資料夾時，內容移到「未分類」）
- 標籤篩選（多選為 AND）
- 最愛標記與「只看最愛」
- `Ctrl/⌘ + F`（或 `Ctrl/⌘ + K`）快速搜尋：比對標題、內容、標籤，可再依標籤、最愛過濾，Enter 複製
- 匯入／匯出通用 JSON 格式（匯入採合併：同 id 取較新版本，不刪除現有資料；更新時間相同但內容不同時，會先詢問要覆蓋或保留）
- SEO：metadata、canonical、Open Graph、`robots.txt`、`sitemap.xml`、JSON-LD（WebApplication、FAQPage、TechArticle）、使用說明頁

## 開發

需要 Node.js v22。

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm run start
```

## 網站網址

canonical、sitemap 與 Open Graph 都由以下網址組出（依序採用）：

1. `NEXT_PUBLIC_SITE_URL`：部署時設定成實際網域（例如 `https://prompts.example.com`，結尾不加斜線）。
2. `http://localhost:3000`：本機開發。

Node 版本由 `package.json` 的 `engines` 鎖定為 22.x。

## 匯出格式

見網站的 `/guide` 頁，或 [src/lib/types.ts](src/lib/types.ts) 的 `Library` 型別（`version: 1`）。

## 已知限制

- 資料只在單一瀏覽器內；換裝置需自行匯出再匯入。
- 本站攔截 `Ctrl/⌘ + F`，會取代瀏覽器原生的頁內搜尋。
- 沒有 Open Graph 預覽圖。
- 卡片排序採瀏覽器原生拖放，手機觸控的拖曳支援因瀏覽器而異；觸控裝置請用 ← → 按鈕。
- 匯入合併時，既有卡片保持原位，新匯入的卡片接在最後面；快速搜尋的結果同樣依手動順序，不再依更新時間。
- 尚未有自動化測試。
