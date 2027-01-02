import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: commentFeedSpec, instructions } = interactiveSpec({
  slug: "comment-feed",
  component: "CommentFeed",
  category: "layout",
  input: "field",
  name: { zh: "批注跟进", en: "Comment Feed" },
  tagline: {
    zh: "输入批注并回车，新消息从下方浮入",
    en: "Type a comment and press Enter to bring it in from below",
  },
  description: {
    zh: "适用于审阅意见和工单回复。去掉首尾空白，累计条数并展示最新两条。",
    en: "Use this for review notes and ticket replies. Trim each entry, count submissions, and show the latest two.",
  },
  tags: ["list", "comment", "reply"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "去掉首尾空白，累计条数并展示最新两条。计数靠左，编辑区用灰底，输入后点亮发送键。用底色分层，去掉常驻外框，保留键盘焦点。",
    en: "Trim each entry, count submissions, and show the latest two. Left-align the count, use a gray editor, and highlight Send once there is text. Separate surfaces with fills, omit permanent outlines, and keep keyboard focus visible.",
  },
  boundary: {
    zh: "提交空格不增加条数，中文选词回车不发送。",
    en: "Whitespace and Enter during composition add no replies.",
  },
});
