import { livePromptModules } from "@/content/effects/prompt-modules";
import { readEffectSource } from "@/lib/effect-source";
import { headers } from "next/headers";
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = livePromptModules.find((m) => m.spec.slug === slug);
  if (!mod) return new Response(null, { status: 404 });
  const origin = process.env.CATALOG_API_ORIGIN || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:3001";
  const auth = await fetch(origin + "/api/admin/catalog/" + slug, {
    headers: { cookie: (await headers()).get("cookie") ?? "" },
    cache: "no-store",
    redirect: "error",
  });
  if (!auth.ok) return new Response(null, { status: 403 });
  return new Response(await readEffectSource(mod.spec.sourcePath), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
