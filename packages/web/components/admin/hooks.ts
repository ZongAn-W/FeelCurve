"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { adminDownload, adminFetch, AdminApiError, toQueryString, type QueryValue } from "@/lib/admin-api";
import { RANGE_PRESETS } from "@/lib/admin-i18n";

export type AdminQueryState<T> = {
  data: T | null;
  loading: boolean;
  refreshing: boolean;
  error: AdminApiError | null;
  reload: () => void;
};

export function useAdminQuery<T>(path: string | null, params?: Record<string, QueryValue>): AdminQueryState<T> {
  const qs = toQueryString(params);
  const key = path ? path + "?" + qs : "";
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<AdminApiError | null>(null);
  const [tick, setTick] = useState(0);
  const lastKey = useRef<string | null>(null);

  const reload = useCallback(() => setTick((value) => value + 1), []);

  useEffect(() => {
    const onRefresh = () => setTick((value) => value + 1);
    window.addEventListener("fc-admin-refresh", onRefresh);
    return () => window.removeEventListener("fc-admin-refresh", onRefresh);
  }, []);

  useEffect(() => {
    if (!path) {
      lastKey.current = null;
      setData(null);
      setLoading(false);
      setRefreshing(false);
      setError(null);
      return;
    }
    const controller = new AbortController();
    const keyChanged = lastKey.current !== key;
    lastKey.current = key;
    if (keyChanged) {
      setData(null);
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    setError(null);
    adminFetch<T>(path, params, { signal: controller.signal })
      .then((result) => {
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (err instanceof AdminApiError) setError(err);
        else setError(new AdminApiError(0, "NETWORK_ERROR"));
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoading(false);
        setRefreshing(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, qs, tick]);

  return { data, loading, refreshing, error, reload };
}

export function useRangeFilter() {
  const searchParams = useSearchParams();
  const requested = searchParams.get("range") ?? "7d";
  const preset = RANGE_PRESETS.some((item) => item.id === requested) ? requested : "7d";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const range = preset === "custom" && from && to ? "custom" : preset === "custom" ? "7d" : preset;
  const params = useMemo<Record<string, QueryValue>>(() => {
    if (range === "custom") return { range: "custom", from, to };
    return { range };
  }, [range, from, to]);
  return { range, from, to, params, searchParams };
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