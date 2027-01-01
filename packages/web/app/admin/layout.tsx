import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import "../(site)/fonts.css";
import "../(site)/globals.css";
import "./admin.css";
import { CatalogProvider } from "@/components/providers/CatalogProvider";
import { catalogSnapshot } from "@/lib/catalog-server";
import { Providers } from "@/components/providers/Providers";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: "FeelCurve Admin", template: "%s | FeelCurve Admin" },
  description: "FeelCurve operations dashboard.",
  robots: { index: false, follow: false, nocache: true, noarchive: true },
  referrer: "no-referrer",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export const dynamic = "force-dynamic";

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("fc-theme");document.documentElement.dataset.theme=t==="dark"||t==="light"?t:"dark";}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export default async function AdminRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await headers();
  return (
    <html lang="zh-CN" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="fc-admin-body">
        <Suspense
          fallback={
            <div className="fc-admin-gate">
              <div className="fc-splash">
                <div className="fc-spinner" aria-hidden="true" />
                <div className="fc-splash-brand">FeelCurve Admin</div>
              </div>
            </div>
          }
        >
          <Providers><CatalogProvider value={await catalogSnapshot()}>
            <AdminShell>{children}</AdminShell>
          </CatalogProvider></Providers>
        </Suspense>
      </body>
    </html>
  );
}
