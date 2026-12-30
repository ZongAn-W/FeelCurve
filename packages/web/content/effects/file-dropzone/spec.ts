import { slider } from "../shared/component-stacks";
import { interactiveSpec } from "../shared/interactive-spec";
import { defaults } from "./constants";

export const { spec: fileDropzoneSpec, instructions } = interactiveSpec({
  slug: "file-dropzone",
  component: "FileDropzone",
  category: "layout",
  input: "button",
  name: { zh: "文件拖放区", en: "File Drop Zone" },
  tagline: {
    zh: "拖入文件或点按添加示例，文件名浮入列表",
    en: "Drop a file or tap to add a sample and reveal its name",
  },
  description: {
    zh: "适用于附件预览和选稿。仅保留最近两个文件名，撤回时移除末项。",
    en: "Use this for attachment previews and sample selection. Keep the last two names locally and undo the last addition.",
  },
  tags: ["list", "upload", "drop"],
  params: [
    slider("lift", "上浮距离", "Lift", "px", 4, 16, 2, defaults.lift),
    slider("duration", "动画时长", "Duration", "ms", 100, 1200, 20, defaults.duration),
  ],
  geometry: {
    zh: "仅保留最近两个文件名，撤回时移除末项。",
    en: "Keep the last two names locally and undo the last addition.",
  },
  boundary: {
    zh: "添加 2 次再撤回剩 1 项，不读取或上传内容。",
    en: "Two additions and one undo leave one name without reading or uploading contents.",
  },
});
