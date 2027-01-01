import { serverModules } from "@/lib/catalog-server";
import { effectResponse } from "@/lib/effect-response";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return effectResponse(request, (await params).slug, "json", await serverModules());
}
