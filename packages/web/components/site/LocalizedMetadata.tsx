"use client";

import { useEffect } from "react";
import { useLocale } from "@/components/providers/Providers";
import type { SearchCopy } from "@/content/seo";

export function LocalizedMetadata({ copy }: { copy: SearchCopy }) {
  const { locale } = useLocale();
  const { title, description } = copy[locale];
  useEffect(() => {
    document.title = title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta) meta.content = description;
  }, [title, description]);
  return null;
}
