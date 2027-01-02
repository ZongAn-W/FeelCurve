const origin = (
  process.env.CATALOG_API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:3001"
).replace(/\/+$/, "");

export const dynamic = "force-dynamic";

// Browsers keep the last catalog body and revalidate with ETag. The API remains
// authoritative; a validator response does not resend the catalog.
export async function GET(request: Request) {
  const headers: Record<string, string> = {};
  const validator = request.headers.get("if-none-match");
  if (validator) headers["If-None-Match"] = validator;
  try {
    const response = await fetch(origin + "/api/effects/catalog", {
      cache: "no-store",
      headers,
      signal: AbortSignal.timeout(3000),
    });
    const out = new Headers({
      "Cache-Control": "private, no-cache",
      Vary: "Accept-Encoding",
    });
    for (const name of ["etag", "last-modified"]) {
      const value = response.headers.get(name);
      if (value) out.set(name, value);
    }
    if (response.status === 304) return new Response(null, { status: 304, headers: out });
    if (!response.ok) return new Response("Catalog unavailable", { status: response.status, headers: out });
    out.set("Content-Type", "application/json; charset=utf-8");
    return new Response(await response.text(), { status: 200, headers: out });
  } catch {
    return new Response("Catalog unavailable", {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
}
