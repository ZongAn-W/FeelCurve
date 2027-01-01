"use client";
import { createContext, useContext, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { runtimeModules, type Snapshot } from "@/lib/catalog-runtime";

const resolve = (snapshot: Snapshot) => ({
  modules: runtimeModules(snapshot),
  featured: snapshot.initialized ? snapshot.featured : null,
});
const Context = createContext(resolve({ initialized: false }));
export function CatalogProvider({ value, children }: { value: Snapshot; children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    function refresh(e: StorageEvent) {
      if (e.key === "fc-catalog") router.refresh();
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [router]);
  const data = useMemo(() => resolve(value), [value]);
  return <Context.Provider value={data}>{children}</Context.Provider>;
}
export function useCatalog() {
  return useContext(Context);
}
