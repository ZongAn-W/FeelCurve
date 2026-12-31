import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: notificationBellSpec, instructions } = interactiveSpec({
  slug: "notification-bell",
  component: "NotificationBell",
  category: "pointer",
  input: "button",
  name: { zh: "订阅铃铛", en: "Notification Bell" },
  tagline: {
    zh: "开启提醒时铃铛左右摇动，关闭后提示点消失",
    en: "Turn alerts on to ring the bell and off to remove the dot",
  },
  description: {
    zh: "适用于到货提醒和更新订阅。以铃铛顶部为轴，在正负 angle 之间逐次减小摆幅。",
    en: "Use this for stock alerts and update subscriptions. Pivot at the top and decay the swing between positive and negative angle.",
  },
  tags: ["toggle", "bell", "subscribe"],
  params: [
    slider("angle", "摇摆角度", "Swing angle", "°", 8, 36, 4, defaults.angle),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "铃身从顶部左右摆动，最大摆角为 angle，逐次衰减。铃舌稍后反向摆动，弧线消散后保留金色铃身和红点。关闭时恢复银色。",
    en: "Swing the bell from its top with a peak angle of angle degrees. Let the clapper trail in the opposite direction. Fade the arcs and keep the gold bell and red dot until the user switches back to silver.",
  },
  boundary: {
    zh: "关闭提醒时停止摇摆，不申请系统通知权限。",
    en: "Stop the swing when alerts are off and never request device permissions.",
  },
});
