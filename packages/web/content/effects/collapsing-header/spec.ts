import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: collapsingHeaderSpec, instructions } = interactiveSpec({
  slug: "collapsing-header",
  component: "CollapsingHeader",
  category: "scroll",
  input: "scroll",
  name: { zh: "滚动缩小标题栏", en: "Collapsing Header" },
  tagline: {
    zh: "向下滚动时，大标题缩进顶栏，回滚时展开",
    en: "Scroll down to shrink a large heading into the top bar and back up to expand it",
  },
  description: {
    zh: "适用于收件箱和文章列表。前半程把字号从 size 缩到 16px，后半程保持固定。",
    en: "Use this for inbox views and article lists. Reduce the heading from size to 16px over the first half and hold it there.",
  },
  tags: ["scroll", "header", "title"],
  params: [
    slider("size", "标题字号", "Heading size", "px", 28, 48, 2, defaults.size),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1000, 50, defaults.distance),
  ],
  geometry: {
    zh: "前半程把字号从 size 缩到 16px，后半程保持固定。",
    en: "Reduce the heading from size to 16px over the first half and hold it there.",
  },
  boundary: {
    zh: "列表从标题下方经过，不能盖住顶栏。",
    en: "Keep the header above the passing rows.",
  },
});
