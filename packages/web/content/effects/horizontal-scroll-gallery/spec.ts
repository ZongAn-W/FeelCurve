import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: horizontalScrollGallerySpec, instructions } = interactiveSpec({
  slug: "horizontal-scroll-gallery",
  component: "HorizontalScrollGallery",
  category: "scroll",
  input: "scroll",
  name: { zh: "纵向滚动转横向画廊", en: "Horizontal Scroll Gallery" },
  tagline: {
    zh: "纵向滚动时，三张风景图依次从右侧移入",
    en: "Scroll down to pull three landscapes into view from the right",
  },
  description: {
    zh: "适用于旅行相册和产品巡览。轨道左移量等于进度乘以两个画面宽度和两段间距。",
    en: "Use this for travel albums and product tours. Translate left by progress times two frame widths plus two gaps.",
  },
  tags: ["scroll", "gallery", "horizontal"],
  params: [
    slider("gap", "画面间距", "Frame gap", "px", 4, 28, 4, defaults.gap),
    slider("distance", "滚动行程", "Scroll distance", "px", 200, 1000, 50, defaults.distance),
  ],
  geometry: {
    zh: "轨道左移量等于进度乘以两个画面宽度和两段间距。",
    en: "Translate left by progress times two frame widths plus two gaps.",
  },
  boundary: {
    zh: "在两端完整显示首图和尾图，回滚时按原路返回。",
    en: "Align the first and last frames at the limits and retrace on reverse.",
  },
});
