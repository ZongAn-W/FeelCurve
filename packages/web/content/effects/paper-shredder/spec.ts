import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: paperShredderSpec, instructions } = interactiveSpec({
  slug: "paper-shredder",
  component: "PaperShredder",
  category: "pointer",
  input: "button",
  name: { zh: "碎纸机删除", en: "Paper Shredder" },
  tagline: {
    zh: "点删除让纸页滑入槽口，纸条从下方落下",
    en: "Press delete to feed the sheet in and drop strips below",
  },
  description: {
    zh: "适用于草稿清理和作废凭证。用槽口裁切纸面，按 strips 等分纸条并依次落下。",
    en: "Use this for discarding notes and voiding receipts. Clip the sheet at the slot and stagger equal strips using strips as the count.",
  },
  tags: ["button", "delete", "paper"],
  params: [
    slider("strips", "纸条数量", "Strip count", "", 4, 12, 1, defaults.strips),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "用槽口裁切纸面，按 strips 等分纸条并依次落下。",
    en: "Clip the sheet at the slot and stagger equal strips using strips as the count.",
  },
  boundary: { zh: "复位后只显示 1 张完整纸页。", en: "Reset restores one intact sheet." },
});
