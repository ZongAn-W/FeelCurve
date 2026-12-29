import { pendingVerification, slider } from "../shared/component-stacks";
import { interactionStacks } from "../shared/interaction-stacks";
import type { EffectSpec } from "../types";
import { defaults } from "./constants";

const slug = "image-magnifier";
export const imageMagnifierSpec: EffectSpec = {
  slug,
  status: "live",
  category: "layout",
  name: { zh: "图片放大镜", en: "Image Magnifier" },
  tagline: {
    zh: "拖动圆形镜片，放大局部并读取中心色号",
    en: "Drag a lens to magnify a detail and sample its center",
  },
  description: {
    zh: "从渐变背景中提取按钮配色。拖动圆形镜片，放大局部并读取中心色号。",
    en: "Sample button colors from a gradient. Drag a lens to magnify a detail and sample its center.",
  },
  stageHint: {
    zh: "拖动镜片或按方向键取色",
    en: "Drag the lens or move it with arrow keys",
  },
  tags: ["eyedropper", "loupe", "壁纸取色"],
  params: [
    slider("zoom", "放大倍率", "Magnification", "×", 2, 6, 1, defaults.zoom),
    slider("duration", "过渡时长", "Transition duration", "ms", 0, 600, 20, defaults.duration),
  ],
  stacks: interactionStacks("ImageMagnifier", slug, {
    zh: "中心点取整到百分比，松手提交，Escape 或指针取消时还原取色位置。",
    en: "Round coordinates to whole percentages. Commit on release and restore the sample on Escape or pointer cancellation.",
  }),
  sourcePath: "components/effects/ImageMagnifier.tsx",
  verified: pendingVerification,
  checklist: {
    zh: [
      "从中心向右移 10%，镜内外中心对齐，取色读数随位置变化。",
      "方向键每次移动 5%，坐标限制在 0–100%。",
      "中心点取整到百分比，松手提交，Escape 或指针取消时还原取色位置。",
      "镜片移到左上角读出 #FFB440，移到底边读出 #000000。",
      "快速重复操作后以最后一次输入为准，焦点仍可见。",
      "开启 prefers-reduced-motion 后跳过过渡，结果立即可见。",
      "在窄屏切换深浅主题，控件不被裁切，操作不会打开详情。",
    ],
    en: [
      "Move 10% right of center. The lens stays aligned with the sample and the color changes.",
      "Arrow keys move 5% per press and stop at 0% and 100%.",
      "Round coordinates to whole percentages. Commit on release and restore the sample on Escape or pointer cancellation.",
      "Read #FFB440 at the top left and #000000 at the bottom edge.",
      "Repeat the action quickly. The latest input wins and focus stays visible.",
      "With prefers-reduced-motion the result appears without a transition.",
      "Switch themes on a narrow screen. Controls stay visible and interacting with the card never opens the detail page.",
    ],
  },
};
