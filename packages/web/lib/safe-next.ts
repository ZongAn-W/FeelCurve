const LOOP_PATHS = ["/login", "/register", "/forgot-password"];

/**
 * Accept only same-site return paths. Auth pages reject external origins,
 * protocol-relative URLs, backslashes, auth API paths, and login loops.
 */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  if (value.includes("\\") || /[\u0000-\u001f\u007f]/.test(value)) return "/";
  let parsed: URL;
  try {
    parsed = new URL(value, "https://feelcurve.invalid");
  } catch {
    return "/";
  }
  if (parsed.origin !== "https://feelcurve.invalid") return "/";
  const path = parsed.pathname;
  if (path.startsWith("/api/") || path === "/api" || path.startsWith("/auth/")) {
    return "/";
  }
  if (
    LOOP_PATHS.some(
      (loop) => path === loop || path.startsWith(`${loop}/`),
    )
  ) {
    return "/";
  }
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}
