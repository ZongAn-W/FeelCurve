import { componentPrompt } from "../shared/component-prompt";
import { animatedTagInputSpec } from "./spec";

export const buildAnimatedTagInputPrompt = componentPrompt(animatedTagInputSpec, {
  geometry: {
    zh: "用底色区分标签和输入区，聚焦时输入区变为淡蓝紫色，超过上限时变为柔和的红色。输入容器宽占舞台，标签在 32px 高的行内换行排列，间距为 gap，单个标签最大宽度 140px 并裁切过长文字。",
    en: "Separate tags from the field with solid fills. Tint the field indigo on focus and red on an attempt to exceed the limit. Fill the stage width. Tags wrap in a 32px-tall flow with a gap between them, cap each tag at 140px, and truncate longer text.",
  },
  behavior: [
    {
      zh: "中文输入法组字时按 Enter 只确认候选词，不创建标签；空文本和纯空格不提交。",
      en: "During Chinese IME composition Enter confirms the candidate without adding a tag, and empty or whitespace-only text is ignored.",
    },
    {
      zh: "Tab 聚焦输入框，Backspace 在空输入时删除最后一个标签，每个删除按钮可用键盘触发。",
      en: "Tab to the field, Backspace on an empty field removes the last tag, and each remove button is keyboard accessible.",
    },
    {
      zh: "根据上面的参数设置缓动时长与位移幅度。开启减少动态效果时跳过动画，直接显示结果。",
      en: "Use the parameters above for timing and travel. Skip motion for reduced motion and show the result immediately.",
    },
  ],
  avoid: {
    zh: "示例不把输入法组字中的回车当成提交，也不把新标签重复加回已删除位置。示例只维护输入框里的标签，不负责去重或保存。",
    en: "Never submit an Enter that belongs to IME composition or resurrect a deleted tag. The demo keeps tags in local input state and leaves deduplication or saving to the host.",
  },
});
