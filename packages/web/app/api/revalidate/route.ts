import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";

export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

// This endpoint is for the API process only. It is never called from a browser
// and stays closed when no secret is configured.
export async function POST(request: Request) {
  if (!authorized(request)) return new Response("Unauthorized", { status: 401 });
  let tags: unknown;
  try {
    const body = (await request.json()) as { tags?: unknown };
    tags = body.tags;
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === "string")) {
    return new Response("Bad request", { status: 400 });
  }
  if (tags.includes("catalog")) {
    revalidateTag("catalog", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/effects/[slug]", "page");
    revalidatePath("/sitemap.xml");
  }
  return Response.json({ revalidated: true });
}
