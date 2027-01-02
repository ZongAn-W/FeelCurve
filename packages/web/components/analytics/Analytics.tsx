"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import {
  UMAMI_SCRIPT_URL,
  UMAMI_WEBSITE_ID,
} from "@/lib/analytics-config";

export function Analytics() {
  const pathname = usePathname();
  if (!UMAMI_SCRIPT_URL || !UMAMI_WEBSITE_ID) return null;
  // Private assets never load third-party analytics. Public links to /me use
  // full navigation so a script loaded on another page is not carried over.
    if (pathname === "/me" || pathname?.startsWith("/me/")) return null;
    if (pathname === "/s" || pathname?.startsWith("/s/")) return null;

  return (
    <Script
      src={UMAMI_SCRIPT_URL}
      strategy="afterInteractive"
      async
      data-exclude-search="true"
      data-website-id={UMAMI_WEBSITE_ID}
    />
  );
}
