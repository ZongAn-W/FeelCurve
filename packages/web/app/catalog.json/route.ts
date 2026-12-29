import { publicCatalog } from "@/lib/public-catalog";

export const dynamic = "force-static";

export function GET() {
  return Response.json(publicCatalog(), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
