import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: paperPlaneSendSpec, instructions } = interactiveSpec({
  slug: "paper-plane-send",
  component: "PaperPlaneSend",
  category: "pointer",
  input: "button",
  name: { zh: "发送纸飞机", en: "Paper Plane Send" },
  tagline: {
    zh: "点按发送，纸飞机向右上方飞出后归位",
    en: "Press Send to launch a paper plane up and to the right before it returns",
  },
  description: {
    zh: "适用于即时消息和反馈提交。水平飞行 travel 像素，垂直上移一半距离，淡出后从左侧返回。",
    en: "Use this for instant messages and feedback forms. Travel right by travel pixels and up by half that amount, then fade and reenter from the left.",
  },
  tags: ["button", "send", "flight"],
  params: [
    slider("travel", "飞行距离", "Flight distance", "px", 20, 80, 10, defaults.travel),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "立体纸飞机先向左下蓄力，再向右飞 travel 像素、向上飞一半距离。留一道淡出的尾迹，飞机从左侧归位后显示已发送。飞行期间忽略重复触发。",
    en: "Pull the folded plane back, then fly right by travel pixels and up by half that amount. Fade the trail, reenter from the left, and show Sent on landing. Ignore repeat requests in flight.",
  },
  boundary: {
    zh: "示例只播放反馈，每次结束后纸飞机回到按钮旁。",
    en: "Simulate the send locally and return the plane to its starting point.",
  },
});
