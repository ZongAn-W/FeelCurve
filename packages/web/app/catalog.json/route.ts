import { publicCatalog } from "@/lib/public-catalog";

import { serverModules } from "@/lib/catalog-server";

export async function GET() {
  return Response.json(publicCatalog(await serverModules()), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
