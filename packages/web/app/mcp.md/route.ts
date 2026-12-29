import { mcpGuide } from "@/lib/mcp/guide";
import { installInstructions } from "@/lib/mcp/setup";
import { SITE_URL } from "@/lib/site-info";

function guideOrigin(request: Request, url: URL) {
  // Next can normalize a loopback request to localhost. Only restore an explicit
  // loopback Host for a local preview, never a proxy or an arbitrary domain.
  const host = request.headers.get("host") ?? url.host;
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(?::(\d{1,5}))?$/.exec(host);
  if (!local || (local[2] ?? "") !== url.port ||
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return SITE_URL;
  return url.protocol + "//" + host;
}

export function GET(request: Request) {
  const url = new URL(request.url);
  const { searchParams } = url;
  const lang = searchParams.get("lang") === "en" ? "en" : "zh";
  const body = searchParams.get("setup") === "1" ? installInstructions(lang, guideOrigin(request, url)) : mcpGuide(lang);
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Language": lang },
  });
}
