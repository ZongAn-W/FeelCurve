"use client";
import { createContext, useContext, useMemo, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { runtimeModules, type Snapshot } from "@/lib/catalog-runtime";

const EMPTY: Snapshot = { initialized: false };
const resolve = (snapshot: Snapshot) => ({
  modules: runtimeModules(snapshot),
  featured: snapshot.initialized ? snapshot.featured : null,
});
const Context = createContext(resolve(EMPTY));
let etag: string | null = null;
export function CatalogProvider({ value, children }: { value: Snapshot; children: React.ReactNode }) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState(value);
  useEffect(() => {
    function refresh(e: StorageEvent) {
      if (e.key === "fc-catalog") {
        etag = null;
        router.refresh();
      }
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [router]);
  useEffect(() => {
    let stopped = false;
    let controller: AbortController | undefined;
    let inFlight: Promise<void> | null = null;
    async function load() {
      // Coalesce focus, visibility and interval refreshes into one request.
      // Aborting an in-flight catalog download would discard it and restart
      // the whole transfer whenever the user switches tabs.
      if (stopped || inFlight || document.visibilityState === "hidden") return;
      const current = new AbortController();
      controller = current;
      const request = (async () => {
        const timeout = window.setTimeout(() => current.abort(), 30_000);
        try {
          const response = await fetch("/api/catalog", {
            headers: etag ? { "If-None-Match": etag } : {},
            // Store the response for conditional revalidation. The server keeps
            // ETag freshness authoritative without resending unchanged bytes.
            cache: "no-cache",
            signal: current.signal,
          });
          if (response.status === 304) return;
          if (!response.ok) return;
          etag = response.headers.get("etag");
          const next = (await response.json()) as Snapshot;
          if (!stopped && next.initialized && Array.isArray(next.items)) setSnapshot(next);
        } catch {
          // The build-time official catalog is already usable when the API is down.
        } finally {
          window.clearTimeout(timeout);
          if (controller === current) controller = undefined;
        }
      })();
      inFlight = request;
      try {
        await request;
      } finally {
        if (inFlight === request) inFlight = null;
      }
    }
    const timer = window.setInterval(() => void load(), 60_000);
    const onFocus = () => void load();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void load();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    void load();
    return () => {
      stopped = true;
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);
  const data = useMemo(() => resolve(snapshot), [snapshot]);
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useCatalog() {
  return useContext(Context);
}
