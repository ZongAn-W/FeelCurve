import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: fracturedTypeSpec, instructions } = interactiveSpec({
  slug: "fractured-type",
  component: "FracturedType",
  category: "text",
  input: "button",
  name: { zh: "裂纹标题", en: "Fractured Type" },
  tagline: {
    zh: "划过标题让笔画沿裂纹分开，点按固定",
    en: "Hover to split the lettering along a jagged seam and tap to pin it",
  },
  description: {
    zh: "用于活动标题和作品链接。指针控制裂纹的高度，分开的两半露出双色切面，固定后移出仍可查看。",
    en: "Use this for event headlines or portfolio links. Move the pointer to position the seam. Pin the split to keep the two colored edges visible.",
  },
  tags: ["text", "fracture", "clip-path"],
  params: [
    slider("gap", "裂纹宽度", "Split gap", "px", 4, 28, 2, defaults.gap),
    slider("duration", "过渡时长", "Transition duration", "ms", 80, 720, 40, defaults.duration),
  ],
  geometry: {
    zh: "两份文字共用一条锯齿折线，分别裁出上半和下半。把裂纹中心限制在字框高度的 32% 至 68%，上下各移动 gap 的一半，过渡用时 duration 毫秒。触屏、回车和空格可固定或合拢。读屏只读一次标题。",
    en: "Use one jagged polyline to clip two copies of the title into complementary halves. Clamp the seam center to 32% through 68% of the box height. Shift each half by half the gap over duration milliseconds. Tap, Enter, or Space pins or closes the split. Announce the title once.",
  },
  boundary: {
    zh: "移出时只合拢未固定的标题。再次激活、失焦或按 Escape 后合拢，文字位置和周围布局不变。",
    en: "Close on pointer exit unless pinned. Close on repeated activation, blur, or Escape without shifting the layout.",
  },
});
