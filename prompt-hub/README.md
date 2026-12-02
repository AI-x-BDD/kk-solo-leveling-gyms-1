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

## 部署到 Vercel

本專案位於 repo 的 `prompt-hub/` 子資料夾，匯入 Vercel 時：

1. **Add New → Project**，選擇這個 GitHub repo。
2. **Root Directory** 設為 `prompt-hub`（必填，否則 Vercel 找不到 `package.json`）。
3. Framework Preset 會自動偵測為 Next.js，Build／Install 指令維持預設。Node 版本由 `package.json` 的 `engines` 鎖定為 22.x。
4. 網站網址：
   - 使用 Vercel 預設網域：不用設定，會自動採用 `VERCEL_PROJECT_PRODUCTION_URL`（需保持「Automatically expose System Environment Variables」開啟，預設即開啟）。
   - 使用自訂網域：在 Project Settings → Environment Variables 新增 `NEXT_PUBLIC_SITE_URL`（例如 `https://prompts.example.com`，結尾不加斜線），然後重新部署。
5. 預覽部署（非 Production）會自動輸出 `noindex` 與 `Disallow: /`，不會被搜尋引擎收錄。

canonical、sitemap 與 Open Graph 都由上述網址組出。

## 匯出格式

見網站的 `/guide` 頁，或 [src/lib/types.ts](src/lib/types.ts) 的 `Library` 型別（`version: 1`）。

## 已知限制

- 資料只在單一瀏覽器內；換裝置需自行匯出再匯入。
- 本站攔截 `Ctrl/⌘ + F`，會取代瀏覽器原生的頁內搜尋。
- 沒有 Open Graph 預覽圖。
- 尚未有自動化測試。
