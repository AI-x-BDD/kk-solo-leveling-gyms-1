import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { IS_PREVIEW, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s｜${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "提示詞管理",
    "Prompt 管理",
    "Prompt 管理工具",
    "AI 提示詞整理",
    "ChatGPT 提示詞",
    "提示詞資料夾",
    "提示詞標籤",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: IS_PREVIEW ? { index: false, follow: false } : { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f3" },
    { media: "(prefers-color-scheme: dark)", color: "#16161a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant">
      <body>
        <a className="skip-link" href="#main">
          跳到主要內容
        </a>
        <header className="site-header">
          <Link href="/" className="brand">
            <span aria-hidden="true">🗂️</span> {SITE_NAME}
          </Link>
          <nav aria-label="網站導覽">
            <Link href="/">提示詞庫</Link>
            <Link href="/guide">使用說明</Link>
          </nav>
        </header>
        <main id="main" className="page">
          {children}
        </main>
        <footer className="site-footer">
          <p>資料只存在你的瀏覽器，不會上傳。清除瀏覽器資料前請先匯出備份。</p>
        </footer>
      </body>
    </html>
  );
}
