import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";

export const textStickerHighlightSpec: EffectSpec = {
  slug: "text-sticker-highlight",
  status: "live",
  category: "text",
  name: {
  zh: "荧光笔高亮",
  en: "Marker Highlight",
},
  tagline: {
  zh: "悬停或聚焦短语时，半透明高亮色块从左到右刷过文字底部",
  en: "Hover or focus the phrase and a translucent marker sweep passes behind its lower half",
},
  stageHint: {
  zh: "把指针移到短语上或聚焦它",
  en: "Hover the phrase or focus it",
},
  description: {
  zh: "用于强调卖点和关键词。高亮层位于文字后方，略倾斜并盖住文字下半部，离开时收回，不影响字间距和行高。",
  en: "For emphasis on selling points and keywords. A tilted marker stroke sits behind the lower half of the text, retracts on leave, and leaves tracking and line height untouched.",
},
  tags: ["text", "highlight", "marker", "background"],
  params: [
    slider("duration", "刷过时长", "Reveal duration", "ms", 200, 600, 20, 380),
    slider("thickness", "高亮高度", "Marker height", "%", 40, 100, 5, 65),
    slider("skew", "倾斜角度", "Tilt angle", "°", -4, 4, 1, -1),
  ],
  stacks: interactionStacks("TextStickerHighlight", "text-sticker-highlight", {
    zh: "短语可聚焦，聚焦时高亮出现，移走焦点后收回，不拦截空格与 Enter 的默认行为，正文按完整短语朗读。移出且失去焦点时高亮沿原方向向左收回，再次进入从左侧重新开始，不留下半截色块。",
    en: "Give the phrase focus to reveal the marker, retract it on blur, leave Space and Enter unclaimed, and keep the copy readable as one phrase. Leaving and losing focus retracts the marker leftward, re-entry starts from the left, and no partial stroke remains.",
  }),
  sourcePath: "components/effects/TextStickerHighlight.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "把指针移到短语上或聚焦它，高亮层在 duration 内从文字左侧展开到右侧，文字始终在高亮前方，整体宽度不跳动。",
      "移出且失去焦点时高亮沿原方向向左收回，再次进入从左侧重新开始，不留下半截色块。",
      "短语可聚焦，聚焦时高亮出现，移走焦点后收回，不拦截空格与 Enter 的默认行为，正文按完整短语朗读。",
      "把 thickness 设为 100%、skew 设为 -4° 时高亮层不超出舞台上下边界，文字不换行，减少动态效果时直接切换高亮。",
      "把指针移到短语上或聚焦它后快速重复操作，以最后一次输入为准，画面不叠加残影，焦点保持可见。",
      "开启 prefers-reduced-motion 后跳过多余动画，高亮层在 duration 内从文字左侧展开到右侧，文字始终在高亮前方，整体宽度不跳动。",
      "切换浅色与深色主题并缩到窄屏，主体完整可见，文字按当前语言显示。",
    ],
    en: [
      "Hover the phrase or focus it: the marker expands from left to right within duration, glyphs stay in front, and total width never jumps.",
      "Leaving and losing focus retracts the marker leftward, re-entry starts from the left, and no partial stroke remains.",
      "Give the phrase focus to reveal the marker, retract it on blur, leave Space and Enter unclaimed, and keep the copy readable as one phrase.",
      "At full text height and a minus four degree tilt, the marker stays inside the stage, copy keeps one line, and reduced motion toggles the highlight directly.",
      "Repeat the action quickly after hover the phrase or focus it. The latest input wins, no artifacts stack up, and focus stays visible.",
      "With prefers-reduced-motion, skip extra animation and the marker expands from left to right within duration, glyphs stay in front, and total width never jumps.",
      "The subject stays visible in light and dark themes on a narrow screen, with text in the active language.",
    ],
  },
};
