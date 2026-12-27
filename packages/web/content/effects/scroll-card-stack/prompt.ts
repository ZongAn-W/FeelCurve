import { componentPrompt } from "../shared/component-prompt";
import { progressRule, scrollBounds } from "../shared/scroll";
import { scrollCardStackSpec } from "./spec";

export const buildScrollCardStackPrompt = componentPrompt(scrollCardStackSpec, {
  geometry: {
    zh: "设视口高 H，n 张卡等高 H - (n - 1) × gap，阶段 s = p × (n - 1)。第 i 张从 0 计，顶边位置为 i × gap + clamp(i - s, 0, 1) × (H - i × gap)，缩放为 scale ^ max(0, s - i)。",
    en: "For viewport height H and n cards, use height H - (n - 1) × gap and phase s = p × (n - 1). For zero-based card i, set y = i × gap + clamp(i - s, 0, 1) × (H - i × gap) and scale by scale ^ max(0, s - i).",
  },
  behavior: [progressRule, scrollBounds, {
    zh: "卡片按原顺序叠放，以顶部中心为缩放原点。把卡片裁切在视口内，保留有序列表语义。",
    en: "Layer cards in list order, scale from the top center, clip to the viewport, and preserve ordered list semantics.",
  }],
  avoid: {
    zh: "不要按滚轮次数切换索引或重排卡片。",
    en: "Do not count wheel events or reorder cards.",
  },
});
