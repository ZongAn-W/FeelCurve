import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: skeletonToContentSpec, instructions } = interactiveSpec({
  slug: "skeleton-to-content",
  component: "SkeletonToContent",
  category: "layout",
  input: "button",
  name: { zh: "加载完成过渡", en: "Skeleton to Content" },
  tagline: {
    zh: "点按加载占位，头像和文字依次浮现",
    en: "Tap the placeholders to reveal the portrait and text in sequence",
  },
  description: {
    zh: "适用于个人资料和结果列表。为头像和两行文字预留固定空间，每一项延后 stagger 毫秒。",
    en: "Use this for profile previews and search results. Reserve space for a portrait and two lines and offset each reveal by stagger milliseconds.",
  },
  tags: ["skeleton", "loading", "reveal"],
  params: [
    slider("stagger", "行间延迟", "Row delay", "ms", 0, 160, 20, defaults.stagger),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "为头像和两行文字预留固定空间，每一项延后 stagger 毫秒。头像与文字拉开间距，骨架与内容共用底板。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Reserve space for a portrait and two lines and offset each reveal by stagger milliseconds. Space the avatar away from the text and keep one surface through the loading transition. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "切换前后卡片高度一致，占位块不参与朗读。",
    en: "Preserve card height and hide placeholders from screen readers.",
  },
});
