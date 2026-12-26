import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import { Analytics } from "@/components/analytics/Analytics";
import { Providers } from "@/components/providers/Providers";
import { SITE_URL } from "@/lib/site-info";

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#070a12" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "FeelCurve · 手感",
  description:
    "调好动效，复制给 AI。15 个可在线试玩调参的微交互组件，复制提示词就能放进项目里。",
  keywords: [
    "动效提示词",
    "micro-interaction",
    "animation prompt",
    "vibe coding",
    "framer motion",
    "tailwind",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "FeelCurve · 手感",
    description:
      "看得上的动效，复制成提示词。带完整规格、文件契约和验收清单的动效提示词库。",
    url: "/",
    siteName: "FeelCurve",
    locale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FeelCurve · 手感",
    description:
      "看得上的动效，复制成提示词。带完整规格、文件契约和验收清单的动效提示词库。",
  },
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
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
