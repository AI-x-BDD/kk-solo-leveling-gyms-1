/** 輸出結構化資料（JSON-LD）。把 < 跳脫掉，避免內容提早結束 script 標籤。 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
