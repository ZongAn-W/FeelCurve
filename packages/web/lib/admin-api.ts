import { API_ORIGIN, readError } from "./auth";

export class AdminApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(code);
    this.name = "AdminApiError";
    this.status = status;
    this.code = code;
  }
}

export type QueryValue = string | number | boolean | null | undefined;

export function toQueryString(params?: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  if (!params) return "";
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  return search.toString();
}

function notifyAuthFailure(status: number) {
  if (typeof window !== "undefined" && (status === 401 || status === 403)) {
    window.dispatchEvent(new CustomEvent("fc-admin-auth", { detail: { status } }));
  }
}

async function toError(response: Response): Promise<AdminApiError> {
  try {
    const error = await readError(response);
    return new AdminApiError(response.status, error.message);
  } catch {
    return new AdminApiError(response.status, "REQUEST_FAILED");
  }
}

export async function adminFetch<T>(
  path: string,
  params?: Record<string, QueryValue>,
  init?: { signal?: AbortSignal; method?: string; body?: unknown },
): Promise<T> {
  const qs = toQueryString(params);
  const url = API_ORIGIN + "/api/admin/" + path + (qs ? "?" + qs : "");
  const hasBody = init?.body !== undefined;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (hasBody) headers["Content-Type"] = "application/json";
  let response: Response;
  try {
    response = await fetch(url, {
      credentials: "include",
      cache: "no-store",
      method: init?.method ?? (hasBody ? "POST" : "GET"),
      body: hasBody ? JSON.stringify(init.body) : undefined,
      signal: init?.signal,
      headers,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new AdminApiError(0, "NETWORK_ERROR");
  }
  if (!response.ok) {
    const error = await toError(response);
    notifyAuthFailure(response.status);
    throw error;
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new AdminApiError(500, "INVALID_RESPONSE");
  }
}

export type ExportResult = { count: number; total: number; truncated: boolean };

export async function adminDownload(
  path: string,
  params: Record<string, QueryValue>,
): Promise<ExportResult> {
  const qs = toQueryString(params);
  const url = API_ORIGIN + "/api/admin/export/" + path + (qs ? "?" + qs : "");
  let response: Response;
  try {
    response = await fetch(url, { credentials: "include", cache: "no-store" });
  } catch {
    throw new AdminApiError(0, "NETWORK_ERROR");
  }
  if (!response.ok) {
    const error = await toError(response);
    notifyAuthFailure(response.status);
    throw error;
  }
  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") ?? "";
  const match = /filename="?([^";]+)"?/i.exec(disposition);
  const filename = match?.[1] ?? ("feelcurve-" + path + ".csv");
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(href), 4000);
  return {
    count: Number(response.headers.get("X-Export-Count") ?? "0"),
    total: Number(response.headers.get("X-Export-Total") ?? "0"),
    truncated: response.headers.get("X-Export-Truncated") === "true",
  };
}
