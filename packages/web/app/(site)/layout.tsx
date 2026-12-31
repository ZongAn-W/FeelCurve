import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import { Analytics } from "@/components/analytics/Analytics";
import { PageTracker } from "@/components/analytics/PageTracker";
import { Providers } from "@/components/providers/Providers";
import { SiteTopBar } from "@/components/site/SiteTopBar";
import { siteVerification } from "@/lib/seo";
import { shareImage, SITE_URL } from "@/lib/site-info";

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#070a12" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { images: [shareImage] },
  twitter: { card: "summary_large_image", images: [shareImage] },
  verification: siteVerification(process.env),
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("fc-theme");document.documentElement.dataset.theme=t==="dark"||t==="light"?t:"dark";}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-CN"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <Providers>
          <PageTracker />
          <SiteTopBar />
          {children}
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
