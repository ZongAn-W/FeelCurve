import { useLocale } from "@/components/providers/Providers";
import type { Content } from "@/lib/catalog-runtime";
import { AdminApiError, adminFetch } from "@/lib/admin-api";
import { rateEffect, type Rating, type ReviewRow } from "../../../../api/src/catalog/ratings";
export { rateEffect, dimensions, grades, type Rating } from "../../../../api/src/catalog/ratings";
export type Grade = ReturnType<typeof rateEffect>;
export type Row = ReviewRow & {
  builtin: boolean;
  origin?: "official" | "user";
  codeSource?: "official" | "user";
  contentCodeSource?: "official" | "user";
  revision: number;
  status: "draft" | "live" | "hidden" | "deleted";
  hasDraft: boolean;
  tags: string[];
  category: string;
  result: Grade | null;
};
export type Catalog = {
  items: Row[];
  retired: { number: number; name: string; score: string; action: string; note: string }[];
};
export type Detail = Row & {
  content: Content;
  published: Content | null;
  history: {
    id: number;
    createdAt: string;
    action: string;
    rating?: Rating | null;
    previous?: { from: string; to: string; note: string };
    actor: string;
  }[];
};
export type Batch = { batch: string; count: number; at: string; undone: boolean };
export type Preview = {
  token: string;
  changes: {
    slug: string;
    revision: number;
    prev: Rating | null;
    next: Rating;
    before: Grade | null;
    after: Grade;
  }[];
};
export function useCopy() {
  const { locale } = useLocale();
  const t = (zh: string, en: string) => (locale === "zh" ? zh : en);
  const labels: Record<string, string> = {
    live: t("已发布", "Published"),
    draft: t("草稿", "Draft"),
    deleted: t("回收站", "Trash"),
    hidden: t("已下架", "Hidden"),
    publish: t("发布", "Publish"),
    hide: t("下架", "Hide"),
    delete: t("移入回收站", "Move to trash"),
    restore: t("恢复", "Restore"),
    rollback: t("恢复到草稿", "Restore to draft"),
    create: t("新建", "Create"),
    save: t("保存草稿", "Save draft"),
    original: t("内置版本", "Built-in version"),
    "rating-seed": t("初始评级", "Initial rating"),
    discard: t("放弃草稿", "Discard draft"),
    rating: t("修改评级", "Rating edited"),
    "rating-import": t("导入评级", "Ratings imported"),
    "rating-undo": t("撤销导入", "Import reversed"),
    pointer: t("指针交互", "Pointer"),
    text: t("文字", "Text"),
    layout: t("布局", "Layout"),
    scroll: t("滚动", "Scroll"),
  };
  const errors: Record<string, string> = {
    INVALID_DRAFT: t("草稿内容不完整，请检查源码包。", "Check the draft and package contents."),
    INVALID_FORMAT: t(
      "请上传后台导出的 Markdown 或 V2 评级文档。",
      "Upload a ratings export or the V2 review document.",
    ),
    INVALID_ROW: t("表格格式有误，行号", "Invalid table row"),
    INVALID_SCORE: t(
      "请补齐六项整数评分、场景和双语评语，行号",
      "Check all six scores, the scenario, and both notes on line",
    ),
    UNKNOWN_EFFECT: t("档案号或动效标识不匹配，行号", "Mismatched ID or slug on line"),
    DUPLICATE: t("重复记录，行号", "Duplicate entry on line"),
    STALE: t("数据已改变，请刷新后重试。", "Data changed. Refresh and try again."),
    INVALID_CONTENT: t("请检查以下字段", "Check these fields"),
    PACKAGE_MISSING: t("请上传源码包。", "Upload a source ZIP."),
    INVALID_ZIP: t("请检查文件和动效标识。", "Check the ZIP and slug."),
    ZIP_MISSING: t("缺少必需的包文件或源码入口", "Missing package file or entry"),
    ZIP_VERSION: t("不支持这个包格式，请使用版本 1 或 2。", "Use package format 1 or 2."),
    ZIP_MANIFEST: t("请检查包配置", "Check the package manifest"),
    PACKAGE_OUTPUT_SIZE: t(
      "编译产物过大，请压缩素材或精简依赖。",
      "Compress the assets or reduce the bundle size.",
    ),
    ZIP_SIZE: t("压缩包不能超过 4MB。", "ZIP files must be 4 MB or smaller."),
    ZIP_ENTRY: t("请检查文件路径和解压大小。", "Check paths and uncompressed size."),
    RESERVED: t("标识已保留，请换一个。", "This slug is reserved."),
    INVALID_INPUT: t("请检查输入", "Check your input"),
    ZIP_TYPE: t("压缩包中含不支持的文件类型。", "Unsupported ZIP file type."),
    NOT_INITIALIZED: t("请先初始化动效目录。", "Initialize the catalog first."),
  };
  function message(e: unknown) {
    const code = e instanceof AdminApiError ? e.code : e instanceof Error ? e.message : "";
    const [key, ...args] = code.split(" ");
    return errors[key]
      ? [errors[key], ...args].join(" ")
      : t("操作失败，请核对内容后重试。", "Check the content and try again.") + " " + code.slice(0, 300);
  }
  return { locale, t, labels, message };
}
export function transition(rows: Pick<Row, "slug" | "revision">[], action: string, version?: number) {
  return adminFetch("catalog/versions", undefined, {
    body: { items: rows.map(({ slug, revision }) => ({ slug, revision })), action, version },
  });
}
export function announce() {
  try {
    localStorage.setItem("fc-catalog", String(Date.now()));
  } catch {}
}
