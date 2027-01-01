import { livePromptModules } from "@/content/effects/prompt-modules";
import { exportFile, publicEffectSpec, type ExportFormat } from "./effect-export";
import { readEffectPageState } from "./effect-url";
import { SITE_URL } from "./site-info";

// Next may rewrite request.url to localhost. Preserve the browser's loopback
// address in development, but never publish a proxy's internal host.
function presetOrigin(request: Request, url: URL) {
  const host = request.headers.get("host");
  if (!host) return url.origin;
  if (/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(host)) {
    return `${url.protocol}//${host}`;
  }
  return SITE_URL;
}

export function effectResponse(request: Request, slug: string, format: ExportFormat, modules = livePromptModules) {
  const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
  const module = modules.find(({ spec }) => spec.slug === slug);
  if (!module) return new Response(null, { status: 404, headers });

  const url = new URL(request.url);
  const { state } = readEffectPageState(url.search, module.spec, "zh");
  const file = exportFile(publicEffectSpec(module, state, presetOrigin(request, url)), format);
  return new Response(file.body, {
    headers: { ...headers, "Content-Type": file.type },
  });
}
