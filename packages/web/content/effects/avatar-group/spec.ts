import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: avatarGroupSpec, instructions } = interactiveSpec({
  slug: "avatar-group",
  component: "AvatarGroup",
  category: "layout",
  input: "button",
  name: { zh: "协作头像组", en: "Avatar Group" },
  tagline: {
    zh: "点头像或按方向键，当前成员浮起并显示分工",
    en: "Choose an avatar or use arrow keys to raise it and reveal the role",
  },
  description: {
    zh: "适用于协作成员和值班安排。按索引提高层级并更新姓名与在线状态。",
    en: "Use this for team members and shift planning. Raise the selected layer by index and update the name and availability.",
  },
  tags: ["layout", "avatar", "team"],
  params: [
    slider("overlap", "重叠宽度", "Overlap", "px", 2, 20, 2, defaults.overlap),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "按索引提高层级并更新姓名与在线状态。",
    en: "Raise the selected layer by index and update the name and availability.",
  },
  boundary: { zh: "从第 1 人向左切到第 4 人。", en: "Left from member one wraps to member four." },
});
