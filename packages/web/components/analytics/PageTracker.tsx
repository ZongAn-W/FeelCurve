"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { normalizeTrackedPath, startHeartbeatTracking, trackPageview } from "@/lib/page-analytics";

/** First-party page counter for public routes. Admin routes use a separate root layout without this component. */
export function PageTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (!pathname) return;
    trackPageview(pathname);
  }, [pathname]);
  useEffect(() => startHeartbeatTracking(), []);
  return null;
}

export function NotFoundTracker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const path = normalizeTrackedPath(window.location.pathname, true);
    if (!path) return;
    trackPageview(window.location.pathname, { notFound: true });
    return startHeartbeatTracking();
  }, []);
  return null;
}

export function pathWithoutQuery(pathname: string): string {
  return normalizeTrackedPath(pathname) ?? "/";
}
