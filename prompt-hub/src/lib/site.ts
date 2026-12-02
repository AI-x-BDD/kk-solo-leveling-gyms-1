export const SITE_NAME = "Prompt Hub";
export const SITE_TITLE = "Prompt Hub｜卡片式提示詞管理平台";
export const SITE_DESCRIPTION =
  "免註冊的提示詞（Prompt）管理工具：用卡片整理、資料夾分類、標籤篩選、最愛標記，Ctrl+F 快速搜尋，資料存在你的瀏覽器並可匯入匯出 JSON。";

function resolveSiteUrl(): string {
  // 1. 明確指定（自訂網域時使用）
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // 2. Vercel 自動提供的正式環境網域（不含協定）
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  // 3. 本機開發
  return "http://localhost:3000";
}

/** 網站正式網址，結尾不加斜線。 */
export const SITE_URL = resolveSiteUrl().replace(/\/+$/, "");

/** Vercel 的預覽部署：不讓搜尋引擎收錄，避免與正式站內容重複。 */
export const IS_PREVIEW = process.env.VERCEL_ENV === "preview";

/** 固定日期，避免每次建置都宣稱「剛更新」；內容有實質改版時再手動調整。 */
export const CONTENT_UPDATED = "2026-12-02";

export const FAQ: { question: string; answer: string }[] = [
  {
    question: "我的提示詞存在哪裡？會上傳到伺服器嗎？",
    answer:
      "不會上傳。所有提示詞都只存在你瀏覽器的 localStorage，本站沒有後端資料庫，也不需要註冊或登入。",
  },
  {
    question: "換電腦或換瀏覽器，怎麼帶走我的提示詞庫？",
    answer:
      "按「匯出」下載 JSON 備份檔，到另一台裝置開啟本站後按「匯入」即可合併進去。清除瀏覽器資料前，請務必先匯出備份。",
  },
  {
    question: "快速搜尋怎麼用？",
    answer:
      "按 Ctrl + F（Mac 為 ⌘ + F，也可用 Ctrl／⌘ + K）開啟快速搜尋，輸入關鍵字，可再用標籤與「只看最愛」過濾，Enter 直接複製提示詞。",
  },
  {
    question: "匯出的檔案是什麼格式？可以用在別的工具嗎？",
    answer:
      "是通用的 JSON 格式，包含 version、folders、prompts 欄位，說明請見使用說明頁。你可以用任何程式讀取、轉換或版本控管。",
  },
];
