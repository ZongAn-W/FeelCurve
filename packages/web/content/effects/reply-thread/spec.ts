import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: replyThreadSpec, instructions } = interactiveSpec({
  slug: "reply-thread",
  component: "ReplyThread",
  category: "layout",
  input: "field",
  name: { zh: "嵌套回复树", en: "Reply Thread" },
  tagline: {
    zh: "展开子回复，再输入文字把回复挂到原文下",
    en: "Expand a thread and add a reply beneath its parent",
  },
  description: {
    zh: "适用于讨论串和批注回复。保留父内容和连接线，折叠时隐藏子项。",
    en: "Use this for discussion threads and review replies. Keep the parent and connector and hide replies on collapse.",
  },
  tags: ["list", "comments", "thread"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "保留父内容和连接线，折叠时隐藏子项。",
    en: "Keep the parent and connector and hide replies on collapse.",
  },
  boundary: { zh: "追加 1 条后折叠再展开仍有 2 条。", en: "Add one reply and reopen to find two." },
});
