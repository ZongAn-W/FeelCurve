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
    zh: "演示入场检票或优惠券核销。拖动时票根从上往下张开，松手后保留检票结果，再点一次即可复原。",
    en: "Use a ticket for event check-in or coupon redemption. The stub peels away from the top and stays detached after release. Tap again to reset.",
  },
  tags: ["ticket", "drag", "perforation"],
  params: [
    slider("threshold", "撕取距离", "Tear distance", "px", 24, 80, 4, defaults.threshold),
    slider("duration", "过渡时长", "Transition duration", "ms", 120, 720, 20, defaults.duration),
  ],
  geometry: {
    zh: "用相同的锯齿轮廓拼合票身与票根。按水平位移与 threshold 的比值将票根绕左下角旋转 0 到 7 度。只在松手时确认，沿用原生按钮的点按和键盘操作，拖动后忽略紧随的点击。",
    en: "Match the serrated edges. Rotate the stub around its lower left corner from 0 to 7 degrees as horizontal travel reaches threshold. Commit on release. Support taps, Enter, and Space on a native button and suppress the click after a drag.",
  },
  boundary: {
    zh: "拖动后松手，达到 threshold 才撕下。拉回线内、失焦或取消时复原。再次点按可复原，aria-pressed 与检票状态一致。",
    en: "Detach on drag release at or beyond threshold. Restore on retreat, blur, or cancellation. Tap again to reset and keep aria-pressed in sync.",
  },
});
