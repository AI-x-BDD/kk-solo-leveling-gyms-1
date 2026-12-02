import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { CONTENT_UPDATED, SITE_NAME, SITE_URL } from "@/lib/site";

const TITLE = "使用說明與匯入匯出格式";
const DESCRIPTION =
  "Prompt Hub 的操作教學：新增卡片、資料夾、標籤、最愛、Ctrl+F 快速搜尋，以及匯入匯出 JSON 的欄位格式與備份建議。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/guide" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/guide", type: "article" },
};

const EXAMPLE = `{
  "app": "prompt-hub",
  "version": 1,
  "exportedAt": "2026-12-02T08:00:00.000Z",
  "folders": [
    { "id": "f1", "name": "寫作" }
  ],
  "prompts": [
    {
      "id": "p1",
      "title": "文章摘要",
      "content": "請將以下文章整理成三個重點：…",
      "folderId": "f1",
      "tags": ["摘要", "繁體中文"],
      "favorite": true,
      "createdAt": "2026-12-02T08:00:00.000Z",
      "updatedAt": "2026-12-02T08:00:00.000Z"
    }
  ]
}`;

export default function GuidePage() {
  return (
    <article className="doc">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: TITLE,
          description: DESCRIPTION,
          inLanguage: "zh-Hant",
          dateModified: CONTENT_UPDATED,
          mainEntityOfPage: `${SITE_URL}/guide`,
          publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        }}
      />
      <h1>{TITLE}</h1>
      <p>
        <Link href="/">← 回到提示詞庫</Link>
      </p>

      <h2>基本操作</h2>
      <ul>
        <li>
          <strong>新增提示詞：</strong>按「＋ 新增提示詞」，填寫標題、內容、資料夾與標籤後儲存。
        </li>
        <li>
          <strong>複製：</strong>卡片上的「複製」會把提示詞內容放進剪貼簿。
        </li>
        <li>
          <strong>資料夾：</strong>左側可新增、改名、刪除資料夾；刪除資料夾時，其中的提示詞會移到「未分類」。
        </li>
        <li>
          <strong>標籤：</strong>點選標籤列上的標籤即可篩選，選多個時必須全部符合。
        </li>
        <li>
          <strong>最愛：</strong>點卡片右上角的星號標記；工具列的「★ 最愛」可只看最愛。
        </li>
      </ul>

      <h2>調整卡片順序</h2>
      <p>
        直接拖曳卡片，放到想要的位置；也可以按卡片右下角的「←」「→」往前或往後移一位（鍵盤、觸控裝置適用）。
        整個提示詞庫只有一套順序，新增的卡片會放在最前面，編輯卡片不會改變它的位置。
      </p>
      <p>
        套用資料夾、標籤或「只看最愛」時也能調整，只會改變畫面上這些卡片彼此的先後，被隱藏的卡片位置不變。
      </p>

      <h2>快速搜尋（Ctrl + F）</h2>
      <p>
        在頁面任何位置按 <kbd>Ctrl</kbd> + <kbd>F</kbd>（Mac 為 <kbd>⌘</kbd> + <kbd>F</kbd>，
        <kbd>Ctrl</kbd>／<kbd>⌘</kbd> + <kbd>K</kbd> 也可以）開啟快速搜尋。輸入關鍵字會同時比對標題、內容與標籤，
        可再用標籤和「只看最愛」縮小範圍。<kbd>↑</kbd> <kbd>↓</kbd> 選擇、<kbd>Enter</kbd> 複製並關閉、
        <kbd>Esc</kbd> 關閉。
      </p>
      <p>
        注意：本站會攔截瀏覽器原生的 Ctrl + F 頁內搜尋；若想使用原生搜尋，請改按 F3，或從瀏覽器選單開啟。
      </p>

      <h2>資料存放與備份</h2>
      <p>
        所有資料只存在你目前瀏覽器的 localStorage，不會傳到任何伺服器。因此換瀏覽器、換電腦，或清除網站資料後，
        資料不會跟著走。請定期按「匯出」下載備份，需要時在另一個瀏覽器按「匯入」。
      </p>
      <p>
        匯入採「合併」策略：同一個 id 的提示詞保留較新的版本，其餘新增，不會刪除你現有的資料。
      </p>
      <p>
        如果你手動編輯了匯出的 JSON 卻沒有改 <code>updatedAt</code>，同 id 的提示詞會因「更新時間相同但內容不同」
        被視為衝突，匯入時會先跳出確認，讓你選擇以匯入檔覆蓋或保留現有內容。想讓修改直接生效，也可以把該筆的
        <code>updatedAt</code> 改成比原本更新的時間。
      </p>

      <h2>匯入匯出格式（JSON）</h2>
      <p>匯出檔是 UTF-8 的 JSON，目前版本為 1：</p>
      <pre>
        <code>{EXAMPLE}</code>
      </pre>
      <table>
        <thead>
          <tr>
            <th>欄位</th>
            <th>說明</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>version</td>
            <td>必填，目前固定為 1</td>
          </tr>
          <tr>
            <td>folders[].id / name</td>
            <td>資料夾的唯一代號與名稱</td>
          </tr>
          <tr>
            <td>prompts[].id / title / content</td>
            <td>必填：唯一代號、標題、內容</td>
          </tr>
          <tr>
            <td>prompts 的順序</td>
            <td>陣列的順序就是卡片的顯示順序（排在前面的先顯示），沒有另外的排序欄位</td>
          </tr>
          <tr>
            <td>prompts[].folderId</td>
            <td>所屬資料夾 id；找不到對應資料夾時視為未分類</td>
          </tr>
          <tr>
            <td>prompts[].tags</td>
            <td>字串陣列；會去除重複與開頭的 #</td>
          </tr>
          <tr>
            <td>prompts[].favorite</td>
            <td>是否為最愛，布林值</td>
          </tr>
          <tr>
            <td>createdAt / updatedAt</td>
            <td>ISO 8601 時間字串，缺少時以匯入當下時間補上</td>
          </tr>
        </tbody>
      </table>
    </article>
  );
}
