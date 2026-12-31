import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: tearOffTicketSpec, instructions } = interactiveSpec({
  slug: "tear-off-ticket",
  component: "TearOffTicket",
  category: "pointer",
  input: "drag",
  name: { zh: "撕取票根", en: "Tear-Off Ticket" },
  tagline: {
    zh: "向右拉动票根，沿齿孔撕开入场券",
    en: "Pull right to tear the stub along the perforations",
  },
  description: {
    zh: "向右拉动票根，主票微微后倾。松手撕下票根，检票章随即落下。点按主票可复原。",
    en: "Pull right to tilt the ticket back. Release to tear off the stub and stamp the pass. Tap the ticket to reset.",
  },
  tags: ["ticket", "drag", "perforation"],
  params: [
    slider("threshold", "撕取距离", "Tear distance", "px", 24, 80, 4, defaults.threshold),
    slider("duration", "过渡时长", "Transition duration", "ms", 120, 720, 20, defaults.duration),
  ],
  geometry: {
    zh: "齿孔对齐。水平位移除以 threshold，进度限制在 0 到 1。票根向右平移并绕左下角旋转至 14°，主票反向倾斜 2°。松手达标后票根飞出淡去，经过 duration 的 65% 再让印章缩小回弹。保留点按和键盘操作，忽略拖动后的点击。",
    en: "Align the perforations. Divide horizontal travel by threshold and clamp to 0–1. Slide the stub right and rotate up to 14° around its lower left corner. Tilt the ticket back 2°. On a successful release, send the stub outward and fade it out. Start the stamp at 65% of duration and let it bounce into place. Support taps and keyboard activation. Suppress the click after a drag.",
  },
  boundary: {
    zh: "拖动后松手，达到 threshold 才撕下。拉回线内、失焦或取消时复原。再次点按可复原，aria-pressed 与检票状态一致。",
    en: "Detach on drag release at or beyond threshold. Restore on retreat, blur, or cancellation. Tap again to reset and keep aria-pressed in sync.",
  },
});
