"use client";

import { usePathname } from "next/navigation";
import { TopBar } from "./TopBar";

export function SiteTopBar() {
  const pathname = usePathname();
  const detail = /^\/effects\/([^/]+)$/.exec(pathname);
  const slug = detail?.[1];

  return (
    <TopBar
      compact={Boolean(slug)}
      homeAction={Boolean(slug)}
      transitionSlug={slug}
    />
  );
}
