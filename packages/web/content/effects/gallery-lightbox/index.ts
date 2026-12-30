import { GalleryLightboxDemo } from "@/components/effects/GalleryLightboxDemo";
import type { EffectModule } from "../types";
import { buildGalleryLightboxPrompt } from "./prompt";
import { galleryLightboxSpec } from "./spec";

export const galleryLightbox: EffectModule = {
  spec: galleryLightboxSpec,
  buildPrompt: buildGalleryLightboxPrompt,
  Demo: GalleryLightboxDemo,
};
