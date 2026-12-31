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
    zh: "点按播放或暂停，唱臂随之落下或抬起。沿唱片转动手指来调整进度，演示不播放声音。",
    en: "Tap to play or pause and watch the tonearm move. Turn the record to scrub through the timeline. The demo is silent.",
  },
  tags: ["vinyl", "record", "rotation"],
  params: [
    slider("angle", "唱臂转角", "Arm rotation", "°", 12, 36, 3, defaults.angle),
    slider("period", "单圈时长", "Cycle duration", "ms", 1200, 12000, 200, defaults.period),
  ],
  geometry: {
    zh: "唱臂绕顶端转动 angle 度。唱片在 500ms 内加速或刹停，匀速每圈用时 period 毫秒。按住盘面暂停马达，累计相邻指针角度的最短差值来调整进度，松手恢复先前播放状态。左右键每次调整四分之一圈。",
    en: "Pivot the arm by angle degrees. Ramp up or brake over 500ms with period milliseconds per turn at full speed. Pause the motor while dragging and accumulate the shortest angular change between pointer samples. Resume the prior playback state on release. Arrow keys scrub a quarter turn.",
  },
  boundary: {
    zh: "只模拟播放状态，不请求音频，停转时保留角度。",
    en: "Simulate playback without audio requests and preserve the angle at rest.",
  },
});
