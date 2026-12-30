"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { adminDownload, adminFetch, AdminApiError, toQueryString, type QueryValue } from "@/lib/admin-api";
import { adminRange, reportHref } from "@/lib/admin-range";

export type AdminQueryState<T> = {
  data: T | null;
  loading: boolean;
  refreshing: boolean;
  error: AdminApiError | null;
  reload: () => void;
};

export function useAdminQuery<T>(path: string | null, params?: Record<string, QueryValue>): AdminQueryState<T> {
  const qs = toQueryString(params);
  const [data, setData] = useState<T | null>(null);
  const [pending, setPending] = useState(Boolean(path));
  const [error, setError] = useState<AdminApiError | null>(null);
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((value) => value + 1), []);

  useEffect(() => {
    setData(null);
    setError(null);
    setPending(Boolean(path));
  }, [path, qs]);

  useEffect(() => {
    if (!path) return;
    let controller: AbortController;
    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setError(null);
      setPending(true);
      try {
        const result = await adminFetch<T>(path, params, { signal });
        if (!signal.aborted) setData(result);
      } catch (err) {
        if (signal.aborted) return true;
        setError(err instanceof AdminApiError ? err : new AdminApiError(0, "NETWORK_ERROR"));
        return false;
      } finally {
        if (!signal.aborted) setPending(false);
      }
      return true;
    };
    const onRefresh = (event: Event) => {
      const request = load();
      (event as CustomEvent<Promise<boolean>[]>).detail?.push(request);
    };
    void load();
    window.addEventListener("fc-admin-refresh", onRefresh);
    return () => {
      controller.abort();
      window.removeEventListener("fc-admin-refresh", onRefresh);
    };
    // The serialized query represents the request parameters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, qs, tick]);

  return { data, loading: pending && data === null, refreshing: pending && data !== null, error, reload };
}

export function useRangeFilter() {
  const searchParams = useSearchParams();
  const { range, from, to } = adminRange(searchParams);
  const params = useMemo<Record<string, QueryValue>>(() => {
    if (range === "custom") return { range: "custom", from, to };
    return { range };
  }, [range, from, to]);
  const href = (path: string) => reportHref(path, { range, from, to });
  return { range, from, to, params, searchParams, href };
}

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useCsvExport(path: string) {
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const timer = useRef<number | null>(null);

  const clearMessage = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    setMessage(null);
  }, []);

  const run = useCallback(
    async (params: Record<string, QueryValue>, formatMessage: (result: { count: number; total: number; truncated: boolean }) => string, errorText: string) => {
      if (exporting) return;
      setExporting(true);
      setMessage(null);
      try {
        const result = await adminDownload(path, params);
        setMessage({ tone: "ok", text: formatMessage(result) });
      } catch (err) {
        const code = err instanceof AdminApiError ? err.code : "NETWORK_ERROR";
        setMessage({ tone: "error", text: errorText + (code ? " (" + code + ")" : "") });
      } finally {
        setExporting(false);
        if (timer.current) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setMessage(null), 6000);
      }
    },
    [exporting, path],
  );

  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  return { exporting, message, run, clearMessage };
}