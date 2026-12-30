import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: vinylPlayerSpec, instructions } = interactiveSpec({
  slug: "vinyl-player",
  component: "VinylPlayer",
  category: "layout",
  input: "playback",
  name: { zh: "黑胶唱片播放器", en: "Vinyl Player" },
  tagline: {
    zh: "点按唱片，唱臂落下，唱片加速旋转，再点一次停转",
    en: "Tap to lower the arm and spin up the record, then tap again to brake",
  },
  description: {
    zh: "适用于播放控件和唱片收藏。唱臂绕顶端旋转 angle 度，唱片在半秒内逐渐改变转速。",
    en: "Use this for playback controls and record collections. Pivot the arm by angle and ramp the rotation speed over half a second.",
  },
  tags: ["vinyl", "record", "rotation"],
  params: [
    slider("angle", "唱臂转角", "Arm rotation", "°", 12, 36, 3, defaults.angle),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "唱臂绕顶端旋转 angle 度，唱片在半秒内逐渐改变转速。",
    en: "Pivot the arm by angle and ramp the rotation speed over half a second.",
  },
  boundary: {
    zh: "只模拟播放状态，不请求音频，停转时保留角度。",
    en: "Simulate playback without audio requests and preserve the angle at rest.",
  },
});
