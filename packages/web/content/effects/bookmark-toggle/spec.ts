import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: bookmarkToggleSpec, instructions } = interactiveSpec({
  slug: "bookmark-toggle",
  component: "BookmarkToggle",
  category: "pointer",
  input: "button",
  name: { zh: "收藏书签", en: "Bookmark Toggle" },
  tagline: {
    zh: "点按书签，图标向上弹起并切换填色",
    en: "Tap the bookmark to pop it upward and toggle the fill",
  },
  description: {
    zh: "适用于文章收藏和地点保存。以底边为支点向上移动 lift 像素，落下时短暂压扁。",
    en: "Use this for reading lists and saved places. Lift the mark by lift pixels and compress it briefly on landing with a bottom pivot.",
  },
  tags: ["toggle", "bookmark", "save"],
  params: [
    slider("lift", "弹起距离", "Pop height", "px", 4, 24, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "书签以底边为支点上移 lift 像素，轻微倾斜，落下时压扁后回弹。收藏时从底部向上填色并画出勾号，取消时收回勾号和填色。",
    en: "Lift the ribbon by lift pixels and tilt it around the base. Compress it briefly on landing. Fill upward and draw a check when saved. Retract the check and fill when removed.",
  },
  boundary: {
    zh: "选中时保留实心图标，再次点按恢复空心。",
    en: "Keep a filled mark while selected and restore the outline on the next tap.",
  },
});
