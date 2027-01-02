import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: highlightSearchSpec, instructions } = interactiveSpec({
  slug: "highlight-search",
  component: "HighlightSearch",
  category: "text",
  input: "field",
  name: { zh: "文内高亮检索", en: "Highlight Search" },
  tagline: {
    zh: "输入关键词，匹配文字逐处亮起",
    en: "Type a query to illuminate matching phrases",
  },
  description: {
    zh: "适用于文档查找和笔记搜索。按字面匹配并用 mark 标记，忽略英文大小写。",
    en: "Use this for document lookup and note search. Match literal text case-insensitively and wrap hits in mark elements.",
  },
  tags: ["text", "search", "matches"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按字面匹配并用 mark 标记，忽略英文大小写。灰底检索框配固定宽度计数，琥珀色只标记命中词。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Match literal text case-insensitively and wrap hits in mark elements. Give the gray field a fixed-width count and reserve amber for matches. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "输入句点只匹配句点，清空后命中数为 0。",
    en: "A period matches only itself and clearing resets the count to zero.",
  },
});
