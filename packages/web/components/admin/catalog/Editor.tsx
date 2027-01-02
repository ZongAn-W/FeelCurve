"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useRef, Component, type ReactNode } from "react";
import { useAdminQuery } from "../hooks";
import { PageHeader, AdminErrorState } from "../ui";
import { useCatalog } from "@/components/providers/CatalogProvider";
import { withDemo } from "@/components/site/useEffects";
import { getEffectModule } from "@/content/effects/registry";
import {
  defaultParams,
  normalizeParams,
  PROMPT_STACKS,
  VARIANTS,
  type Params,
  type Localized,
  type PromptStack,
  type Variant,
} from "@/content/effects/types";
import { moduleFromContent, type Content } from "@/lib/catalog-runtime";
import { compile, downloadPackage, packageData, downloadEditable } from "@/lib/catalog-package";
import { adminFetch } from "@/lib/admin-api";
import { example } from "./example";
import { dimensions, rateEffect, announce, transition, useCopy, type Detail, type Rating } from "./model";

const empty = () => ({ zh: "", en: "" });
export function blankContent(slug: string) {
  const c = example(slug);
  Object.assign(c.spec, {
    name: empty(),
    tagline: empty(),
    description: empty(),
    tags: [],
    checklist: { zh: Array(7).fill(""), en: Array(7).fill("") },
  });
  c.guide.scenarios = c.guide.scenarios.map(empty);
  c.guide.tip = empty();
  c.guide.limit = empty();
  c.guide.notes = [empty(), empty()];
  c.guide.related = [];
  c.seo = { zh: { title: "", description: "" }, en: { title: "", description: "" } };
  c.search = [];
  c.instructions = { geometry: empty(), behavior: [empty()], avoid: empty() };
  for (const s of Object.values(c.spec.stacks)) {
    s.files = s.files.map((f) => f.replace("SlidingSwitch", "Component").replace("sliding-switch", slug));
    s.notes = { zh: [""], en: [""] };
  }
  return c;
}

class Boundary extends Component<{ children: ReactNode; label: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <span role="alert">{this.props.label}</span> : this.props.children;
  }
}
export function Editor({ slug }: { slug: string }) {
  const q = useAdminQuery<Detail>("catalog/" + slug);
  const { locale, t } = useCopy();
  if (q.error) return <AdminErrorState error={q.error} onRetry={q.reload} locale={locale} />;
  if (!q.data) return <p>{t("正在读取动效…", "Loading effect…")}</p>;
  return <Workspace key={slug} initial={q.data} />;
}
function Workspace({ initial }: { initial: Detail }) {
  const { locale, t, labels, message } = useCopy(),
    router = useRouter(),
    { modules } = useCatalog();
  const [row, setRow] = useState(initial),
    [c, set] = useState(initial.content),
    [dirty, mark] = useState(false);
  const [tab, section] = useState(0),
    [lang, language] = useState(locale),
    [theme, stage] = useState<"dark" | "light">("light");
  const [stack, chooseStack] = useState<PromptStack>("react"),
    [variant, chooseVariant] = useState<Variant>("full"),
    [scope, choose] = useState(0);
  const [tuned, tune] = useState<Params>({}),
    [compact, card] = useState(false),
    [play, replay] = useState(0);
  const [busy, working] = useState(false),
    [note, tell] = useState(""),
    [code, source] = useState("");
  const [rating, rate] = useState<Rating>(
    row.rating ?? { scores: [0, 0, 0, 0, 0, 0], scene: "", notes: ["", ""] },
  );
  const [ratingDirty, editRating] = useState(false);
  const slug = row.slug,
    s = c.spec,
    guide = c.guide;
  const file = useRef<HTMLInputElement>(null);
  const [syncContent, setSyncContent] = useState(false);
  const result = rating.scores.every(Boolean) ? rateEffect(rating.scores) : null;
  const params = normalizeParams(s, { ...defaultParams(s), ...(compact ? s.previewParams : {}), ...tuned });
  const prompts = moduleFromContent(c);
  // A package chosen in this draft is a fresh user upload. Keep the published
  // official implementation for historical migration package IDs, but preview
  // the newly selected package immediately instead of waiting for a reload.
  const contentSource = initial.contentCodeSource ?? initial.codeSource;
  const previewSource =
    c.packageId &&
    (contentSource === "user" || c.packageId !== initial.content.packageId)
      ? "user"
      : "official";
  const Demo = useMemo(
    () =>
      withDemo(
        moduleFromContent(c, { slug, content: c, codeSource: previewSource }),
        true,
      ).Demo,
    [c.packageId, initial.content.packageId, contentSource, slug],
  );
  const scopeKey = [
    lang + ".all.all",
    lang + "." + stack + ".all",
    lang + ".all." + variant,
    lang + "." + stack + "." + variant,
  ][scope];
  const output = prompts.buildPrompt({ params, stack, variant, lang });
  const tabs = [
    t("基本信息", "Basics"),
    t("适用场景", "Use cases"),
    t("参数与预设", "Parameters"),
    t("提示词", "Prompts"),
    t("评级", "Ratings"),
    t("源码", "Source"),
    t("发布记录", "History"),
  ];
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dirty || ratingDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, ratingDirty]);
  useEffect(() => {
    if (tab !== 5) return;
    let alive = true;
    source("");
    const request = c.packageId
      ? packageData(slug, c.packageId, true).then(
          (p) =>
            p.info.runtime +
            " · v" +
            p.info.version +
            " · " +
            p.info.source +
            "\n\n" +
            p.source +
            "\n\n" +
            p.license,
        )
      : fetch("/admin/catalog/" + slug + "/source").then((r) => (r.ok ? r.text() : ""));
    request
      .then((v) => {
        if (alive) source(v);
      })
      .catch(() => {
        if (alive) source("");
      });
    return () => {
      alive = false;
    };
  }, [tab, c.packageId, slug]);
  function mutate(fn: (draft: Content) => void) {
    const copy = structuredClone(c);
    fn(copy);
    set(copy);
    mark(true);
    tell("");
  }
  function change(fn: (data: Rating) => void) {
    const copy = structuredClone(rating);
    fn(copy);
    rate(copy);
    editRating(true);
    tell("");
  }
  async function run(fn: () => Promise<void>) {
    working(true);
    tell("");
    try {
      await fn();
    } catch (e) {
      tell(message(e));
    } finally {
      working(false);
    }
  }
  function setRatingFrom(next: Detail) {
    rate(next.rating ?? { scores: [0, 0, 0, 0, 0, 0], scene: "", notes: ["", ""] });
  }
  async function refresh() {
    const next = await adminFetch<Detail>("catalog/" + slug);
    setRow(ratingDirty ? { ...next, ratingRev: row.ratingRev } : next);
    if (!ratingDirty) setRatingFrom(next);
    set(next.content);
    mark(false);
    announce();
    router.refresh();
  }
  async function save() {
    const next = await adminFetch<Detail>("catalog", undefined, {
      method: "PUT",
      body: { slug, revision: row.revision, content: c },
    });
    setRow(ratingDirty ? { ...next, ratingRev: row.ratingRev } : next);
    if (!ratingDirty) setRatingFrom(next);
    mark(false);
    return next;
  }
  function action(a: string, version?: number) {
    if (!confirm(labels[a] + " · " + slug + "?")) return;
    void run(async () => {
      if (dirty && a !== "publish" && a !== "discard")
        throw Error(t("请先保存草稿。", "Save the draft first."));
      const next = dirty && a === "publish" ? await save() : row;
      await transition([next], a, version);
      await refresh();
      tell(t("操作完成", "Done"));
    });
  }
  function field(title: string, value: string, write: (v: string) => void, large = false) {
    return (
      <label>
        {title}
        {large ? (
          <textarea rows={3} value={value} onChange={(e) => write(e.target.value)} />
        ) : (
          <input value={value} onChange={(e) => write(e.target.value)} />
        )}
      </label>
    );
  }
  function pair(title: string, v: Localized, update: (d: Content, x: Localized) => void, large = false) {
    return (
      <div className="cm-grid">
        {(["zh", "en"] as const).map((l) => (
          <div key={l}>
            {field(
              title + " · " + (l === "zh" ? "中文" : "English"),
              v[l],
              (text) => mutate((d) => update(d, { ...v, [l]: text })),
              large,
            )}
          </div>
        ))}
      </div>
    );
  }
  function list(title: string, items: string[], write: (v: string[]) => void) {
    return field(title, items.join("\n"), (v) => write(v.split("\n")), true);
  }
  const state = row.status;
  return (
    <div className="cm">
      <PageHeader
        title={s.name[locale] || slug}
        description={
          String(row.number).padStart(3, "0") +
          " · " +
          slug +
          " · " +
          labels[state] +
          (dirty || ratingDirty
            ? t(" · 未保存", " · Unsaved")
            : row.hasDraft && state !== "draft"
              ? t(" · 有草稿", " · Draft saved")
              : "")
        }
      >
        <Link
          className="fc-btn"
          href="/admin/catalog"
          onClick={(e) => {
            if ((dirty || ratingDirty) && !confirm(t("丢弃未保存的编辑？", "Discard unsaved edits?")))
              e.preventDefault();
          }}
        >
          {t("返回列表", "All effects")}
        </Link>
        {state === "live" && (
          <>
            <a target="_blank" rel="noreferrer" className="fc-btn" href={"/effects/" + slug}>
              {t("线上版本", "Live page")}
            </a>
            <button className="fc-btn" disabled={busy} onClick={() => action("hide")}>
              {labels.hide}
            </button>
          </>
        )}
        {state !== "deleted" && (
          <>
            <button
              className="fc-btn"
              disabled={busy || !dirty}
              onClick={() =>
                run(async () => {
                  await save();
                  tell(t("草稿已保存", "Draft saved"));
                })
              }
            >
              {labels.save}
            </button>
            <button
              className="fc-btn fc-btn-primary"
              disabled={busy || (!dirty && !row.hasDraft && state === "live")}
              onClick={() => action("publish")}
            >
              {labels.publish}
            </button>
          </>
        )}
      </PageHeader>
      <div className="cm-status">
        {tabs.map((title, i) => (
          <button
            key={i}
            aria-pressed={tab === i}
            onClick={() => {
              section(i);
              tell("");
            }}
          >
            {title}
          </button>
        ))}
      </div>
      {note || busy ? (
        <div className="cm-notice" role="status">
          {busy ? t("处理中…", "Working…") : note}
        </div>
      ) : null}
      <div className="cm-notice" role="status">
        {initial.codeSource === "user"
          ? t("当前发布版本使用上传包，在独立沙箱中运行。", "This published version uses an uploaded package in a separate sandbox.")
          : t("当前发布版本使用站点官方组件。", "This published version uses the site’s official component.")}
        {row.builtin && initial.codeSource === "user" && (
          <button type="button" className="fc-btn fc-btn-sm" onClick={() => section(5)}>
            {t("查看回滚入口", "Open rollback controls")}
          </button>
        )}
      </div>
      <div className="cm-work">
        <fieldset className="fc-card cm-section" disabled={busy || state === "deleted"}>
          <h2>{tabs[tab]}</h2>
          {tab === 0 && (
            <>
              {pair(t("名称", "Name"), s.name, (d, x) => (d.spec.name = x))}
              {pair(t("简介", "Tagline"), s.tagline, (d, x) => (d.spec.tagline = x))}
              {pair(t("描述", "Description"), s.description, (d, x) => (d.spec.description = x), true)}
              {pair(
                t("操作提示", "Interaction hint"),
                s.stageHint ?? empty(),
                (d, x) => (d.spec.stageHint = x.zh || x.en ? x : undefined),
              )}
              <div className="cm-grid">
                <label>
                  {t("分类", "Category")}
                  <select
                    value={s.category}
                    onChange={(e) => mutate((d) => (d.spec.category = e.target.value as typeof s.category))}
                  >
                    {["pointer", "text", "layout", "scroll"].map((k) => (
                      <option key={k} value={k}>
                        {labels[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("实测状态", "Test status")}
                  <select
                    value={s.verified.status}
                    onChange={(e) =>
                      mutate((d) => (d.spec.verified = { status: e.target.value as "pending" | "verified" }))
                    }
                  >
                    <option value="pending">{t("待实测", "Untested")}</option>
                    <option value="verified">{t("已实测", "Tested")}</option>
                  </select>
                </label>
              </div>
              {pair(
                t("实测说明", "Test notes"),
                s.verified.note ?? empty(),
                (d, x) => (d.spec.verified.note = x.zh || x.en ? x : undefined),
                true,
              )}
              <div className="cm-grid">
                {list(t("标签，每行一个", "Tags, one per line"), s.tags, (v) =>
                  mutate((d) => (d.spec.tags = v)),
                )}
                {list(t("搜索词，每行一个", "Search terms, one per line"), c.search, (v) =>
                  mutate((d) => (d.search = v)),
                )}
              </div>
              {pair(t("搜索标题", "SEO title"), { zh: c.seo.zh.title, en: c.seo.en.title }, (d, x) => {
                d.seo.zh.title = x.zh;
                d.seo.en.title = x.en;
              })}
              {pair(
                t("搜索摘要", "SEO description"),
                { zh: c.seo.zh.description, en: c.seo.en.description },
                (d, x) => {
                  d.seo.zh.description = x.zh;
                  d.seo.en.description = x.en;
                },
                true,
              )}
            </>
          )}
          {tab === 1 && (
            <>
              {guide.scenarios.map((v, i) => (
                <div key={i}>
                  {pair(t("场景 ", "Scenario ") + (i + 1), v, (d, x) => (d.guide.scenarios[i] = x), true)}
                </div>
              ))}
              {pair(t("限制", "Limit"), guide.limit, (d, x) => (d.guide.limit = x))}
              <label>
                {t("指南参数", "Guide parameter")}
                <select value={guide.param} onChange={(e) => mutate((d) => (d.guide.param = e.target.value))}>
                  {s.params
                    .filter((p) => p.kind === "number")
                    .map((p) => (
                      <option key={p.key}>{p.key}</option>
                    ))}
                </select>
              </label>
              {pair(t("调参建议", "Tuning tip"), guide.tip, (d, x) => (d.guide.tip = x), true)}
              {guide.notes.map((v, i) => (
                <div key={i}>
                  {pair(t("接入说明", "Integration note"), v, (d, x) => (d.guide.notes[i] = x), true)}
                </div>
              ))}
              <button
                className="fc-btn"
                disabled={guide.notes.length >= 4}
                onClick={() => mutate((d) => d.guide.notes.push(empty()))}
              >
                ＋ {t("说明", "Note")}
              </button>
              <button
                className="fc-btn"
                disabled={guide.notes.length <= 2}
                onClick={() => mutate((d) => d.guide.notes.pop())}
              >
                −
              </button>
              {guide.related.map((v, i) => (
                <div key={i}>
                  <label>
                    {t("关联动效", "Related effect")}
                    <select
                      value={v.slug}
                      onChange={(e) => mutate((d) => (d.guide.related[i].slug = e.target.value))}
                    >
                      <option value="">{t("请选择", "Choose")}</option>
                      {modules
                        .filter((m) => m.spec.slug !== slug)
                        .map(({ spec }) => (
                          <option key={spec.slug} value={spec.slug}>
                            {spec.name[locale]}
                          </option>
                        ))}
                    </select>
                  </label>
                  {pair(t("推荐理由", "Reason"), v.reason, (d, x) => (d.guide.related[i].reason = x))}
                </div>
              ))}
              <button
                className="fc-btn"
                disabled={guide.related.length >= 3}
                onClick={() => mutate((d) => d.guide.related.push({ slug: "", reason: empty() }))}
              >
                ＋ {t("关联动效", "Related effect")}
              </button>
              <button
                className="fc-btn"
                disabled={guide.related.length <= 2}
                onClick={() => mutate((d) => d.guide.related.pop())}
              >
                −
              </button>
            </>
          )}
          {tab === 2 && (
            <>
              {s.params.map((p, i) => (
                <section key={i}>
                  <h3>{p.key}</h3>
                  {pair(t("参数名称", "Label"), p.label, (d, x) => (d.spec.params[i].label = x))}
                  {p.kind === "number" && (
                    <div className="cm-grid">
                      {(["min", "max", "step", "unit"] as const).map((key, j) => (
                        <label key={key}>
                          {t(["最小值", "最大值", "步进", "单位"][j], key)}
                          <input
                            type={key === "unit" ? "text" : "number"}
                            step="any"
                            defaultValue={p[key]}
                            onChange={(e) =>
                              mutate((d) => {
                                const def = d.spec.params[i];
                                if (def.kind === "number") {
                                  if (key === "unit") def.unit = e.target.value;
                                  else def[key] = Number(e.target.value);
                                }
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                  )}
                  <div className="cm-grid">
                    {[
                      c.presets[0].label[locale],
                      t("默认", "Default"),
                      c.presets[1].label[locale],
                      t("卡片预览", "Card"),
                    ].map((label, j) => {
                      const v =
                        [
                          c.presets[0].params[p.key],
                          p.default,
                          c.presets[1].params[p.key],
                          s.previewParams?.[p.key],
                        ][j] ?? p.default;
                      const write = (next: boolean | number) =>
                        mutate((d) => {
                          if (j === 1) Object.assign(d.spec.params[i], { default: next });
                          else if (j === 3) d.spec.previewParams = { ...d.spec.previewParams, [p.key]: next };
                          else d.presets[j === 0 ? 0 : 1].params[p.key] = next;
                        });
                      return (
                        <label key={j}>
                          {label}
                          {typeof v === "boolean" ? (
                            <input type="checkbox" checked={v} onChange={(e) => write(e.target.checked)} />
                          ) : (
                            <input
                              type="number"
                              step="any"
                              value={v}
                              onChange={(e) => write(Number(e.target.value))}
                            />
                          )}
                        </label>
                      );
                    })}
                  </div>
                </section>
              ))}
              {c.presets.map((preset, i) => (
                <div key={i}>
                  {pair(t("预设名称", "Preset name"), preset.label, (d, x) => (d.presets[i].label = x))}
                </div>
              ))}
              {c.packageId && (
                <details>
                  <summary>{t("编辑上传组件的参数定义", "Edit parameter definitions")}</summary>
                  <p>
                    {t(
                      "请同步修改源码、预设值和指南参数。",
                      "Update the source, presets, and guide to match.",
                    )}
                  </p>
                  <textarea
                    rows={12}
                    defaultValue={JSON.stringify(s.params, null, 2)}
                    onBlur={(e) => {
                      try {
                        const parsed = JSON.parse(e.target.value);
                        if (JSON.stringify(parsed) === JSON.stringify(s.params)) return;
                        if (
                          !Array.isArray(parsed) ||
                          !parsed.every((p) => p.label?.zh && p.key && ["number", "boolean"].includes(p.kind))
                        )
                          throw Error();
                        mutate((d) => {
                          d.spec.params = parsed;
                          d.spec.previewParams = {};
                          d.presets.forEach((p) => (p.params = {}));
                        });
                      } catch {
                        tell(t("参数格式有误", "Invalid parameters"));
                      }
                    }}
                  />
                </details>
              )}
            </>
          )}
          {tab === 3 && (
            <>
              <p>
                {t(
                  "右侧选择语言、技术栈和版本，预览最终内容。留空沿用原提示词。",
                  "Select a language, stack, and version in the preview. Leave the template empty to use the original.",
                )}
              </p>
              <label>
                {t("模板范围", "Apply to")}
                <select value={scope} onChange={(e) => choose(Number(e.target.value))}>
                  {[t("所有组合", "All combinations"), stack, variant, stack + " / " + variant].map(
                    (v, i) => (
                      <option value={i} key={i}>
                        {lang} · {v}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <div className="cm-actions">
                {[
                  "original",
                  "params",
                  "checklist",
                  "files",
                  "name",
                  "description",
                  "dependencies",
                  ...s.params.map((p) => "param." + p.key),
                ].map((k) => (
                  <button
                    className="fc-btn fc-btn-sm"
                    key={k}
                    onClick={() =>
                      mutate((d) => (d.templates[scopeKey] = (d.templates[scopeKey] ?? "") + "{{" + k + "}}"))
                    }
                  >
                    {k}
                  </button>
                ))}
              </div>
              <textarea
                rows={8}
                aria-label={t("提示词模板", "Prompt template")}
                placeholder="{{original}}"
                value={c.templates[scopeKey] ?? ""}
                onChange={(e) =>
                  mutate((d) => {
                    if (e.target.value) d.templates[scopeKey] = e.target.value;
                    else delete d.templates[scopeKey];
                  })
                }
              />
              <button className="fc-btn" onClick={() => mutate((d) => delete d.templates[scopeKey])}>
                {t("移除当前覆盖", "Remove override")}
              </button>{" "}
              <button
                className="fc-btn"
                onClick={() => {
                  if (confirm(t("清空所有模板？", "Clear all templates?"))) mutate((d) => (d.templates = {}));
                }}
              >
                {t("恢复全部原版", "Restore all defaults")}
              </button>
              {c.instructions && (
                <>
                  {pair(
                    t("造型要求", "Geometry"),
                    c.instructions.geometry,
                    (d, x) => (d.instructions!.geometry = x),
                    true,
                  )}
                  {c.instructions.behavior.map((b, i) => (
                    <div key={i}>
                      {pair(
                        t("操作与反馈", "Behavior"),
                        b,
                        (d, x) => (d.instructions!.behavior[i] = x),
                        true,
                      )}
                    </div>
                  ))}
                  {pair(
                    t("避免事项", "Avoid"),
                    c.instructions.avoid,
                    (d, x) => (d.instructions!.avoid = x),
                    true,
                  )}
                </>
              )}
              {stack !== "auto" && (
                <details open={!!c.packageId}>
                  <summary>
                    {stack} · {t("文件范围和依赖", "File scope and dependencies")}
                  </summary>
                  {list(t("文件，每行一个", "Files, one per line"), s.stacks[stack].files, (v) =>
                    mutate((d) => (d.spec.stacks[stack].files = v)),
                  )}
                  {field(
                    t("依赖，逗号分隔", "Dependencies, comma separated"),
                    s.stacks[stack].deps.join(","),
                    (v) => mutate((d) => (d.spec.stacks[stack].deps = v ? v.split(",") : [])),
                  )}
                  {pair(
                    t("依赖说明", "Dependency notes"),
                    s.stacks[stack].depsNote,
                    (d, x) => (d.spec.stacks[stack].depsNote = x),
                    true,
                  )}
                  {list(
                    t("实现要求", "Implementation notes") + " · " + lang,
                    s.stacks[stack].notes[lang],
                    (v) => mutate((d) => (d.spec.stacks[stack].notes[lang] = v)),
                  )}
                </details>
              )}
              <h3>{t("验收清单", "Verification checklist")}</h3>
              {s.checklist.zh.map((zh, i) => (
                <div key={i}>
                  {pair(
                    String(i + 1),
                    { zh, en: s.checklist.en[i] },
                    (d, x) => {
                      d.spec.checklist.zh[i] = x.zh;
                      d.spec.checklist.en[i] = x.en;
                    },
                    true,
                  )}
                </div>
              ))}
            </>
          )}
          {tab === 4 && (
            <>
              <p>
                {t(
                  "仅管理员可见。评分独立保存，不会改变展示顺序或发布状态。",
                  "Only admins can see ratings. Saving them leaves placement and publication unchanged.",
                )}
              </p>
              <h2>{result ? result.grade + " · " + result.total + " / 100" : t("未评级", "Unrated")}</h2>
              {result?.capped && (
                <p>
                  {t(
                    "等级受制作分或调参分限制，制作 1–5 分最高分别为 D、C、B、A、S，调参低于 4 分最高 A。",
                    "Craft scores 1–5 limit grades to D, C, B, A, and S. Tunability below 4 limits the grade to A.",
                  )}
                </p>
              )}
              {dimensions.map(([zh, en, weight], i) => (
                <div key={zh} className="cm-score">
                  <strong>
                    {t(zh, en)} · {weight}%
                  </strong>
                  <span>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        aria-pressed={rating.scores[i] === n}
                        title={rubric[i][n - 1][locale === "zh" ? 0 : 1]}
                        onClick={() => change((d) => (d.scores[i] = n))}
                      >
                        {n}
                      </button>
                    ))}
                  </span>
                  <div>
                    <i style={{ width: rating.scores[i] * 20 + "%" }} />
                  </div>
                  <small>
                    {rubric[i][rating.scores[i] - 1]?.[locale === "zh" ? 0 : 1] ??
                      t("选择分数查看依据", "Select a score to see the criteria")}
                  </small>
                </div>
              ))}
              {field(t("典型场景", "Review scenario"), rating.scene, (v) => change((d) => (d.scene = v)))}
              {field(
                t("中文评语", "Chinese review"),
                rating.notes[0],
                (v) => change((d) => (d.notes[0] = v)),
                true,
              )}
              {field(
                t("英文评语", "English review"),
                rating.notes[1],
                (v) => change((d) => (d.notes[1] = v)),
                true,
              )}
              <button
                className="fc-btn fc-btn-primary"
                disabled={
                  !ratingDirty || !result || !rating.scene.trim() || rating.notes.some((n) => !n.trim())
                }
                onClick={() =>
                  run(async () => {
                    await adminFetch("ratings", undefined, {
                      method: "PUT",
                      body: { slug, revision: row.ratingRev, next: rating },
                    });
                    const latest = await adminFetch<Detail>("catalog/" + slug);
                    setRow({
                      ...row,
                      ratingRev: latest.ratingRev,
                      rating: latest.rating,
                      history: latest.history,
                    });
                    setRatingFrom(latest);
                    editRating(false);
                    tell(t("评分已保存", "Rating saved"));
                  })
                }
              >
                {t("保存评级", "Save rating")}
              </button>
              <h3>{t("评分记录", "Rating history")}</h3>
              {row.history
                .filter((e) => e.rating)
                .map((e) => (
                  <details key={e.id}>
                    <summary>
                      {new Date(e.createdAt).toLocaleString()} · {rateEffect(e.rating!.scores).total} ·{" "}
                      {e.rating!.scores.join(" / ")}
                    </summary>
                    {e.previous && (
                      <p>
                        {e.previous.from} → {e.previous.to} · {e.previous.note}
                      </p>
                    )}
                    <p>{e.rating!.notes.join(" · ")}</p>
                  </details>
                ))}
            </>
          )}
          {tab === 5 && (
            <>
              <p>
                {c.packageId
                  ? t("当前使用上传组件。", "Using an uploaded component.")
                  : t("当前使用站点内置组件。", "Using the built-in component.")}
              </p>
              <div className="cm-actions">
                <button className="fc-btn" onClick={() => file.current?.click()}>
                  {t("替换源码包", "Replace ZIP")}
                </button>
                {c.packageId && (
                  <button
                    className="fc-btn"
                    onClick={() => run(() => downloadPackage(slug, c.packageId!, true))}
                  >
                    {t("下载源码包", "Download ZIP")}
                  </button>
                )}
                {c.packageId && (
                  <button
                    className="fc-btn"
                    onClick={() => run(() => downloadEditable(slug, c.packageId!, c))}
                  >
                    {t("导出当前编辑包", "Export editable package")}
                  </button>
                )}
                {row.builtin && c.packageId && (
                  <button
                    className="fc-btn"
                    onClick={() =>
                      mutate((d) => {
                        d.packageId = null;
                        delete d.instructions;
                        delete d.promptData;
                        d.spec.sourcePath = getEffectModule(slug)!.spec.sourcePath;
                      })
                    }
                  >
                    {t("恢复内置组件", "Use built-in demo")}
                  </button>
                )}
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  checked={syncContent}
                  onChange={(e) => setSyncContent(e.target.checked)}
                />
                {t(
                  "替换时一并导入包内参数、文案和提示词",
                  "Also replace parameters, copy, and prompts from the package",
                )}
              </label>
              <input
                type="file"
                hidden
                ref={file}
                accept=".zip"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (
                    row.builtin &&
                    !confirm(
                      t(
                        "上传包会在发布后替换官方组件的显示。可在“源码”页恢复内置组件，再发布回滚。",
                        "This upload replaces the official component when published. Restore the built-in component under Source and publish to roll back.",
                      ),
                    )
                  )
                    return;
                  void run(async () => {
                    const { upload, manifest } = await compile(f);
                    if (manifest.slug !== slug) throw Error("INVALID_ZIP");
                    if (syncContent && !manifest.content) throw Error("ZIP_MANIFEST content");
                    if (
                      syncContent &&
                      !confirm(
                        t(
                          "将用包内配置替换当前表单，保存草稿后才会写入。",
                          "Replace form fields with package settings? Save a draft to keep the changes.",
                        ),
                      )
                    )
                      return;
                    const { id } = await adminFetch<{ id: string }>(
                      "catalog/" + slug + "/package",
                      undefined,
                      { body: upload },
                    );
                    mutate((d) => {
                      if (syncContent && manifest.content) {
                        delete d.promptData;
                        delete d.instructions;
                        Object.assign(d,manifest.content);
                      }
                      if(!syncContent && !d.packageId && manifest.content?.promptData) d.promptData=manifest.content.promptData;
                      d.packageId = id;
                      d.spec.sourcePath = manifest.source;
                      d.spec.verified = { status: "pending" };
                      d.instructions = d.instructions ??
                        manifest.content?.instructions ?? {
                          geometry: d.spec.description,
                          behavior: [d.spec.tagline],
                          avoid: d.guide.limit,
                        };
                    });
                    tune({});
                    setSyncContent(false);
                    tell(
                      manifest.runtime +
                        " · v" +
                        manifest.version +
                        " · " +
                        t("请先试玩，再保存草稿。", "Preview your demo before saving."),
                    );
                  });
                }}
              />
              {code && <pre>{code}</pre>}
              {row.builtin && !c.packageId && (
                <a className="fc-link" href={"/effects/" + slug} target="_blank" rel="noreferrer">
                  {t("查看内置组件源码", "View built-in source")}
                </a>
              )}
            </>
          )}
          {tab === 6 && (
            <>
              <p>
                {t(
                  "恢复旧版本会生成草稿，确认发布后才会对外生效。",
                  "Restoring a version creates a draft. Publish it to make it live.",
                )}
              </p>
              {row.hasDraft && row.published && (
                <button className="fc-btn" onClick={() => action("discard")}>
                  {labels.discard}
                </button>
              )}
              {row.history.map((e) => (
                <p key={e.id}>
                  {new Date(e.createdAt).toLocaleString()} · {labels[e.action] ?? e.action}{" "}
                  {["original", "publish"].includes(e.action) && (
                    <button className="fc-btn fc-btn-sm" onClick={() => action("rollback", e.id)}>
                      {labels.rollback}
                    </button>
                  )}
                </p>
              ))}
            </>
          )}
        </fieldset>
        <div className="fc-card cm-section cm-preview">
          <div className="cm-actions">
            <button className="fc-btn" onClick={() => card(!compact)}>
              {compact ? t("卡片", "Card") : t("详情", "Detail")}
            </button>
            <button className="fc-btn" onClick={() => language(lang === "zh" ? "en" : "zh")}>
              {lang === "zh" ? "中文" : "English"}
            </button>
            <button className="fc-btn" onClick={() => stage(theme === "light" ? "dark" : "light")}>
              {theme === "light" ? t("浅色", "Light") : t("深色", "Dark")}
            </button>
            <button className="fc-btn" onClick={() => replay(play + 1)}>
              {t("重播", "Replay")}
            </button>
          </div>
          <div className={"cm-stage demoStage" + (compact ? " cm-compact" : "")} data-stage-theme={theme}>
            <Boundary
              key={String(c.packageId) + play + compact}
              label={t("演示出错，请检查参数和源码。", "Check the parameters and source.")}
            >
              <Demo params={params} locale={lang} compact={compact} stageTheme={theme} />
            </Boundary>
          </div>
          <div className="cm-actions">
            {c.presets.map((p) => (
              <button key={p.id} className="fc-btn" onClick={() => tune(p.params)}>
                {p.label[lang]}
              </button>
            ))}
            <button className="fc-btn" onClick={() => tune({})}>
              {t("重置", "Reset")}
            </button>
          </div>
          {s.params.map((p) => (
            <label key={p.key} className="cm-slider">
              {p.label[lang]}
              {p.kind === "number" ? (
                <>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={Number(params[p.key])}
                    onChange={(e) => tune({ ...tuned, [p.key]: Number(e.target.value) })}
                  />
                  <span>
                    {params[p.key]}
                    {p.unit}
                  </span>
                </>
              ) : (
                <input
                  type="checkbox"
                  checked={Boolean(params[p.key])}
                  onChange={(e) => tune({ ...tuned, [p.key]: e.target.checked })}
                />
              )}
            </label>
          ))}
          <div className="cm-grid">
            <select
              aria-label={t("技术栈", "Stack")}
              value={stack}
              onChange={(e) => chooseStack(e.target.value as PromptStack)}
            >
              {PROMPT_STACKS.map((k) => (
                <option key={k} value={k}>
                  {k === "auto" ? t("通用", "Universal") : k}
                </option>
              ))}
            </select>
            <select
              aria-label={t("版本", "Version")}
              value={variant}
              onChange={(e) => chooseVariant(e.target.value as Variant)}
            >
              {VARIANTS.map((k, i) => (
                <option key={k} value={k}>
                  {t(["完整版", "精简版", "改造版"][i], k)}
                </option>
              ))}
            </select>
          </div>
          <pre data-prompt="preview">{output}</pre>
        </div>
      </div>
    </div>
  );
}

const rubric = [
  [
    ["一次性玩法", "One-off"],
    ["少数题材", "Narrow use"],
    ["同类产品", "One product type"],
    ["多类产品", "Multiple product types"],
    ["跨行业通用", "Across industries"],
  ],
  [
    ["核心动作失败", "Blocked"],
    ["关键过程缺失", "Missing steps"],
    ["状态或收尾有缺口", "Incomplete feedback"],
    ["流程完整", "Complete interaction"],
    ["中断与复位有操作证据", "Tested interruption and reset"],
  ],
  [
    ["变化难辨", "Hard to tell"],
    ["仅改变节奏", "Timing only"],
    ["两种变化", "Two useful changes"],
    ["多方面独立调整", "Independent controls"],
    ["覆盖多种用途", "Multiple use cases"],
  ],
  [
    ["主体难辨", "Unclear subject"],
    ["变化微弱", "Subtle"],
    ["反馈清楚", "Clear response"],
    ["焦点鲜明", "Strong focus"],
    ["卡片和详情均有画面依据", "Strong card and detail visuals"],
  ],
  [
    ["表现重复", "Duplicate"],
    ["仅样式不同", "Style only"],
    ["经典模式有区分", "Distinct details"],
    ["组合独特", "Distinct combination"],
    ["少有替代", "Hard to replace"],
  ],
  [
    ["重写核心", "Core rewrite"],
    ["改动多个模块", "Many modules"],
    ["需要额外联动", "Extra coordination"],
    ["少量配置", "Light setup"],
    ["组件独立", "Self-contained"],
  ],
];
