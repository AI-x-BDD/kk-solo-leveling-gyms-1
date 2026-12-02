import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PromptApp } from "@/components/PromptApp";
import { CONTENT_UPDATED, FAQ, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const FEATURES = [
  ["卡片式管理", "每個提示詞一張卡片，標題、內容、標籤一眼看完，一鍵複製。"],
  ["資料夾分類", "用資料夾歸納不同用途的提示詞，刪除資料夾時內容會保留。"],
  ["標籤篩選", "替卡片加上標籤，點選多個標籤即可交叉篩選。"],
  ["最愛標記", "常用的提示詞標上星號，隨時只看最愛。"],
  ["Ctrl + F 快速搜尋", "全文搜尋標題、內容與標籤，可再依標籤、最愛過濾，Enter 直接複製。"],
  ["匯入匯出 JSON", "用通用的 JSON 格式備份與搬家，不被任何平台綁住。"],
] as const;

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              "@id": `${SITE_URL}/#app`,
              name: SITE_NAME,
              url: SITE_URL,
              description: SITE_DESCRIPTION,
              applicationCategory: "ProductivityApplication",
              operatingSystem: "Any（支援現代瀏覽器）",
              inLanguage: "zh-Hant",
              dateModified: CONTENT_UPDATED,
              offers: { "@type": "Offer", price: "0", priceCurrency: "TWD" },
            },
            {
              "@type": "FAQPage",
              mainEntity: FAQ.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ],
        }}
      />

      <section className="hero">
        <h1>卡片式提示詞管理平台</h1>
        <p>
          把散落四處的 AI 提示詞集中整理：資料夾分類、標籤篩選、最愛標記，按 Ctrl + F 秒找。
          免註冊，資料留在你的瀏覽器，可匯入匯出 JSON。
        </p>
      </section>

      <PromptApp />

      <section className="intro" aria-labelledby="features-title">
        <h2 id="features-title">功能特色</h2>
        <ul className="feature-list">
          {FEATURES.map(([title, text]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="intro" aria-labelledby="faq-title">
        <h2 id="faq-title">常見問題</h2>
        <dl className="faq">
          {FAQ.map((f) => (
            <div key={f.question}>
              <dt>{f.question}</dt>
              <dd>{f.answer}</dd>
            </div>
          ))}
        </dl>
        <p>
          想了解完整操作與備份檔格式？請看 <Link href="/guide">使用說明</Link>。
        </p>
      </section>
    </>
  );
}
