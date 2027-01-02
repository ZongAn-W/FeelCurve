import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: emptyLibrarySpec, instructions } = interactiveSpec({
  slug: "empty-library",
  component: "EmptyLibrary",
  category: "layout",
  input: "button",
  name: { zh: "空档案引导", en: "Empty Library" },
  tagline: {
    zh: "载入示例让文件夹翻开，两张照片依次展开",
    en: "Load samples to open the folder and fan out two photos",
  },
  description: {
    zh: "新建资料库时，文件夹翻开露出两张示例照片。清空后照片依次滑回，封面合上。",
    en: "Open a folder to fan out two sample photos in a new library. Clear it to slide both photos back under the cover.",
  },
  tags: ["layout", "archive", "empty"],
  params: [
    slider("travel", "移动距离", "Travel", "px", 6, 30, 2, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
    slider("angle", "文件展开角度", "Fan angle", "°", 4, 24, 2, defaults.angle),
    slider("stagger", "文件间隔", "File delay", "ms", 0, 180, 10, defaults.stagger),
    slider("fold", "封面翻角", "Cover tilt", "°", 10, 60, 5, defaults.fold),
  ],
  geometry: {
    zh: "封面沿底边翻转 fold 度。两张照片从夹内沿相反方向展开，travel 控制行程，angle 控制角度，stagger 控制间隔。清空时倒序收回，保留按钮焦点。突出载入键，保留文件夹高光和照片叠放。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Tilt the cover by fold degrees around its lower edge. Fan two photos out from inside the folder in opposite directions using travel, angle, and stagger. Reverse the order on clear and keep button focus. Emphasize the load button and retain the folder highlight and overlapping photos. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "载入再清空后条数从 2 回到 0。",
    en: "Loading and clearing takes the count from two back to zero.",
  },
});
