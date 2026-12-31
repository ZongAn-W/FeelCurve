import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: hangingGallerySpec, instructions } = interactiveSpec({
  slug: "hanging-gallery",
  component: "HangingGallery",
  category: "pointer",
  input: "drag",
  name: { zh: "悬挂画廊", en: "Hanging Gallery" },
  tagline: {
    zh: "左右拖动换画，松手后画片绕各自的挂点摆动",
    en: "Drag to change prints and release to let them swing from their pins",
  },
  description: {
    zh: "适合浏览版画和明信片。整排挂点沿绳移动，画片随拖动方向倾斜，松手后逐渐摆正。",
    en: "Browse a collection of prints or postcards. The pins slide along the rail while the prints trail behind and swing back into place.",
  },
  tags: ["carousel", "pendulum", "gallery"],
  params: [
    slider("angle", "最大摆角", "Swing angle", "°", 4, 28, 2, defaults.angle),
    slider("duration", "回摆时长", "Swing duration", "ms", 400, 1600, 40, defaults.duration),
  ],
  geometry: {
    zh: "五张画片循环排列，每格宽度为容器的 34%。每张图和吊线共用顶部旋转中心，摆角不超过 angle 度。松手后在 duration 毫秒内按正弦波摆动，振幅乘以 (1−t)²。点按或按回车看下一张，方向键前后切换。",
    en: "Loop five prints at 34% of the container width per slot. Rotate each string and print together about its pin, up to angle degrees. After release, damp a sinusoidal swing by (1−t)² over duration milliseconds. Tap or press Enter to advance and use the arrow keys in either direction.",
  },
  boundary: {
    zh: "水平拖动不足 40px 时回位，达到 40px 后松手只切一张。取消、失焦或拉回时保留原图。",
    en: "Return to the same print below 40px. At or above 40px, change by one print on release. Keep the current print on cancellation, blur, or retreat.",
  },
});
