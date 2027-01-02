import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: springRopeSpec, instructions } = interactiveSpec({
  slug: "spring-rope",
  component: "SpringRope",
  category: "pointer",
  input: "drag",
  name: { zh: "弹性绳索", en: "Spring Rope" },
  tagline: {
    zh: "上下拉动绳结，松手后绳索往复振荡",
    en: "Pull the knot vertically and release it to set the string vibrating",
  },
  description: {
    zh: "适用于拉弦反馈和弹性分隔线。固定两端，二次曲线控制点的偏移为绳结偏移的两倍。",
    en: "Use this for string gestures and interactive dividers. Pin both ends and offset the quadratic control point by twice the knot displacement.",
  },
  tags: ["rope", "drag", "spring"],
  params: [
    slider("stretch", "拉伸上限", "Stretch limit", "px", 16, 60, 4, defaults.stretch),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "固定两端，二次曲线控制点的偏移为绳结偏移的两倍。绳索两端保持清晰，底板直接裁切。舞台外围不另加描边。",
    en: "Pin both ends and offset the quadratic control point by twice the knot displacement. Keep both anchors visible on a clean clipped surface. Leave the stage unframed.",
  },
  boundary: {
    zh: "再次拖动立即中止上次回弹，最终绳结回到中线。",
    en: "Interrupt the rebound on a new drag and settle at the midpoint.",
  },
});
