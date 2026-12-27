import { componentPrompt } from "../shared/component-prompt";
import { progressRule, scrollBounds } from "../shared/scroll";
import { scrollTextRevealSpec } from "./spec";

export const buildScrollTextRevealPrompt = componentPrompt(scrollTextRevealSpec, {
  geometry: {
    zh: "设 n 为单元数，i 从 0 开始。亮度 t = clamp((p × (n - 1 + width) - i) / width, 0, 1)。透明度从 opacity / 100 插值到 1，模糊半径为 blur × (1 - t)。",
    en: "For n units indexed from 0, compute t = clamp((p × (n - 1 + width) - i) / width, 0, 1). Interpolate opacity from opacity / 100 to 1 and apply blur × (1 - t) in pixels.",
  },
  behavior: [progressRule, scrollBounds, {
    zh: "中文按字素簇拆分，英文保留完整单词。保留标点和空格。为读屏保留一份原文，视觉分段设 aria-hidden。",
    en: "Use grapheme clusters for Chinese and whole words for English. Keep punctuation and spaces. Provide the full text once for screen readers and mark the visual spans aria-hidden.",
  }],
  avoid: {
    zh: "不要用定时器逐字播放，也不要改字号或字距。",
    en: "Avoid timed playback and changes to font size or tracking.",
  },
});
