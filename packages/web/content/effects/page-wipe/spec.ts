import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: pageWipeSpec, instructions } = interactiveSpec({
  slug: "page-wipe",
  component: "PageWipe",
  category: "layout",
  input: "button",
  name: { zh: "遮罩页面转场", en: "Page Wipe" },
  tagline: {
    zh: "点按换页，色块遮住画面后向另一侧退场",
    en: "Tap to switch pages behind a color panel that exits on the opposite side",
  },
  description: {
    zh: "适用于章节切换和专题封面。遮罩滑入和滑出各占 duration 的一半，完全覆盖时停留 pause 毫秒。",
    en: "Use this for chapter transitions and feature covers. Spend half of duration on each leg and hold full coverage for pause milliseconds.",
  },
  tags: ["transition", "mask", "page"],
  params: [
    slider("pause", "遮罩停留", "Cover hold", "ms", 0, 400, 40, defaults.pause),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "遮罩滑入和滑出各占 duration 的一半，完全覆盖时停留 pause 毫秒。",
    en: "Spend half of duration on each leg and hold full coverage for pause milliseconds.",
  },
  boundary: {
    zh: "只在完全遮住画面时换页，过渡中忽略重复点击。",
    en: "Swap only under full cover and ignore taps during the transition.",
  },
});
