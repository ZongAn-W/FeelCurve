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
    async function load() {
      controller?.abort();
      controller = new AbortController();
      try {
        const response = await fetch("/api/catalog", {
          headers: etag ? { "If-None-Match": etag } : {},
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 304) return;
        if (!response.ok) return;
        etag = response.headers.get("etag");
        const next = (await response.json()) as Snapshot;
        if (!stopped && next.initialized && Array.isArray(next.items)) setSnapshot(next);
      } catch {
        // The build-time official catalog is already usable when the API is down.
      }
    }
    const timer = window.setInterval(load, 60_000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    void load();
    return () => {
      stopped = true;
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, []);
  const data = useMemo(() => resolve(snapshot), [snapshot]);
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useCatalog() {
  return useContext(Context);
}
