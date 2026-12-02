# Prompt Hub

卡片式提示詞管理平台（網頁公開版）。免註冊，資料只存在使用者瀏覽器的 localStorage，可匯入匯出 JSON。

## 功能

- 卡片式管理提示詞（新增、編輯、刪除、一鍵複製）
- 資料夾分類（刪除資料夾時，內容移到「未分類」）
- 標籤篩選（多選為 AND）
- 最愛標記與「只看最愛」
- `Ctrl/⌘ + F`（或 `Ctrl/⌘ + K`）快速搜尋：比對標題、內容、標籤，可再依標籤、最愛過濾，Enter 複製
- 匯入／匯出通用 JSON 格式（匯入採合併：同 id 取較新版本，不刪除現有資料）
- SEO：metadata、canonical、Open Graph、`robots.txt`、`sitemap.xml`、JSON-LD（WebApplication、FAQPage、TechArticle）、使用說明頁

## 開發

需要 Node.js v22。

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build && npm run start
```

部署時設定環境變數 `NEXT_PUBLIC_SITE_URL`（見 `.env.example`），canonical、sitemap 與 Open Graph 會用它組出正式網址。

## 匯出格式

見網站的 `/guide` 頁，或 [src/lib/types.ts](src/lib/types.ts) 的 `Library` 型別（`version: 1`）。

## 已知限制

- 資料只在單一瀏覽器內；換裝置需自行匯出再匯入。
- 本站攔截 `Ctrl/⌘ + F`，會取代瀏覽器原生的頁內搜尋。
- 沒有 Open Graph 預覽圖。
- 尚未有自動化測試。
