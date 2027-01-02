"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import { useAdminQuery } from "../hooks";
import { AdminErrorState, PageHeader } from "../ui";
import { adminFetch } from "@/lib/admin-api";
import { API_ORIGIN } from "@/lib/auth";
import { useEffects } from "@/components/site/useEffects";
import { defaultParams } from "@/content/effects/types";
import { useTheme } from "@/components/providers/Providers";
import { download, compile } from "@/lib/catalog-package";
import { exampleDownload } from "./example";
import {
  useCopy,
  dimensions,
  grades,
  announce,
  transition,
  type Catalog,
  type Row,
  type Batch,
  type Preview,
} from "./model";
import { blankContent } from "./Editor";
import { useCatalog } from "@/components/providers/CatalogProvider";

function Featured() {
  const q = useAdminQuery<{ order: string[]; revision: number }>("featured");
  const { modules } = useCatalog(),
    { t, locale, message } = useCopy();
  const [order, set] = useState<string[] | null>(null),
    [note, tell] = useState("");
  const list = order ?? q.data?.order ?? [];
  const router = useRouter();
  const count = Math.min(8, modules.length);
  return (
    <section className="fc-card cm-section">
      <h2>{t("首页精选", "Homepage picks")}</h2>
      <p>{t("手机展示前 4 个动效。", "Phones show the first four effects.")}</p>
      <div className="cm-grid">
        {Array.from({ length: count }, (_, i) => (
          <label key={i}>
            {i + 1}
            <select
              value={list[i] ?? ""}
              onChange={(e) => {
                const next = [...list],
                  from = list.indexOf(e.target.value);
                if (from >= 0) next[from] = list[i];
                next[i] = e.target.value;
                set(next);
                tell("");
              }}
            >
              <option value="" disabled>
                {t("选择动效", "Choose effect")}
              </option>
              {modules.map(({ spec }) => (
                <option value={spec.slug} key={spec.slug}>
                  {spec.name[locale]}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        className="fc-btn fc-btn-primary"
        disabled={!order || list.filter(Boolean).length !== count}
        onClick={async () => {
          try {
            await adminFetch("featured", undefined, {
              method: "PUT",
              body: { order, revision: q.data?.revision },
            });
            set(null);
            q.reload();
            announce();
            router.refresh();
            tell(t("已更新", "Updated"));
          } catch (e) {
            tell(message(e));
          }
        }}
      >
        {t("保存精选", "Save picks")}
      </button>{" "}
      {note}
    </section>
  );
}

export function CatalogView() {
  const { t, locale, labels, message } = useCopy(),
    { theme } = useTheme(),
    router = useRouter(),
    modules = useEffects();
  const q = useAdminQuery<Catalog>("catalog"),
    batches = useAdminQuery<Batch[]>("ratings/batches");
  const [search, query] = useState(""),
    [state, filter] = useState("all"),
    [category, group] = useState(""),
    [grade, rank] = useState("");
  const [sort, order] = useState("number"),
    [desc, reverse] = useState(false),
    [page, go] = useState(0);
  const [selected, select] = useState<string[]>([]),
    [peek, show] = useState("");
  const [note, tell] = useState(""),
    [busy, working] = useState(false),
    [panel, open] = useState("");
  const [preview, review] = useState<(Preview & { markdown: string }) | null>(null);
  const md = useRef<HTMLInputElement>(null),
    zip = useRef<HTMLInputElement>(null);
  const rows = q.data?.items ?? [],
    current = rows.filter((r) => r.status !== "deleted");
  const unrated = current.filter((r) => !r.rating);
  const matches = (r: Row, s: string) =>
    s === "all"
      ? r.status !== "deleted"
      : s === "draft"
        ? r.hasDraft && r.status !== "deleted"
        : r.status === s;
  const picked = rows.filter((r) => selected.includes(r.slug));
  function value(r: Row) {
    return sort === "number"
      ? r.number
      : sort === "score"
        ? (r.result?.total ?? -1)
        : (r.rating?.scores[Number(sort)] ?? -1);
  }
  const results = rows
    .filter(
      (r) =>
        matches(r, state) &&
        (!grade || (r.result?.grade ?? "?") === grade) &&
        (!category || category === r.category) &&
        [r.slug, r.name.zh, r.name.en, String(r.number).padStart(3, "0"), ...r.tags]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => (value(a) - value(b)) * (desc ? -1 : 1) || a.number - b.number);
  const index = Math.min(page, Math.max(0, Math.ceil(results.length / 20) - 1));
  const visible = results.slice(index * 20, index * 20 + 20);
  const active = modules.find((m) => m.spec.slug === peek);
  function toggle(slugs: string[], on: boolean) {
    select(on ? [...new Set([...selected, ...slugs])] : selected.filter((s) => !slugs.includes(s)));
  }
  function reload() {
    q.reload();
    batches.reload();
    select([]);
    review(null);
    show("");
    announce();
    router.refresh();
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
  function update(list: Row[], action: string) {
    if (!list.length || !confirm(labels[action] + " · " + list.map((r) => r.name[locale]).join("、") + "?"))
      return;
    void run(async () => {
      await transition(list, action);
      reload();
      tell(t("已更新", "Updated") + " " + list.length);
    });
  }
  function exportFile(list: Row[]) {
    void run(async () => {
      const res = await fetch(API_ORIGIN + "/api/admin/ratings/export", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slugs: list.map((r) => r.slug) }),
      });
      if (!res.ok) throw Error(String(res.status));
      download(await res.blob(), "feelcurve-ratings.md");
    });
  }
  function sortBy(s: string) {
    reverse(sort === s ? !desc : s !== "number");
    order(s);
    go(0);
  }
  const indicator = (s: string) => (sort === s ? (desc ? " ↓" : " ↑") : "");
  if (q.error) return <AdminErrorState error={q.error} onRetry={q.reload} locale={locale} />;
  return (
    <div className="cm">
      <PageHeader
        title={t("动效管理", "Effect manager")}
        description={t(
          "编辑、试玩和发布动效，管理推荐与评级。",
          "Edit, preview, and publish effects. Manage placement and ratings.",
        )}
      >
        <Link className="fc-btn" href="/admin/recommendations">
          {t("推荐排序", "Recommended order")}
        </Link>
        <button className="fc-btn" onClick={() => open(panel === "home" ? "" : "home")}>
          {t("首页精选", "Homepage picks")}
        </button>
        <button className="fc-btn" onClick={() => open(panel === "md" ? "" : "md")}>
          {t("评级文档", "Ratings MD")}
        </button>
        <button className="fc-btn fc-btn-primary" onClick={() => open(panel === "upload" ? "" : "upload")}>
          ＋ {t("上传动效", "Upload effect")}
        </button>
      </PageHeader>
      {panel === "home" && <Featured />}
      {panel === "upload" && (
        <section className="fc-card cm-section">
          <h2>{t("上传动效包", "Upload effect package")}</h2>
          <p>
            {t(
              "支持 React、原生 JS 和已打包的第三方库。ZIP 最大 4MB。发布后访客可下载包内文件，请勿放入密钥和私人资料。",
              "Use React, JavaScript, or bundled libraries. Maximum 4 MB. Visitors can download published files. Keep private files and secrets out of your ZIP.",
            )}
          </p>
          <button className="fc-btn" onClick={() => exampleDownload("react")}>
            {t("下载示例包", "Download example")}
          </button>{" "}
          <button className="fc-btn" onClick={() => exampleDownload("dom")}>
            {t("原生 JS 示例", "Vanilla JS example")}
          </button>{" "}
          <button className="fc-btn fc-btn-primary" disabled={busy} onClick={() => zip.current?.click()}>
            {t("选择 ZIP", "Choose ZIP")}
          </button>
          <input
            hidden
            type="file"
            ref={zip}
            accept=".zip"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              void run(async () => {
                const { manifest, upload } = await compile(file);
                const slug = manifest.slug;
                if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || rows.some((r) => r.slug === slug))
                  throw Error(
                    t(
                      "标识无效或已存在，请在已有动效中替换。",
                      "Invalid or existing slug. Replace an existing demo in its editor.",
                    ),
                  );
                const { id } = await adminFetch<{ id: string }>("catalog/" + slug + "/package", undefined, {
                  body: upload,
                });
                const content = manifest.content ?? blankContent(slug);
                content.instructions ??= blankContent(slug).instructions;
                content.spec.slug = slug;
                content.spec.sourcePath = manifest.source;
                content.packageId = id;
                await adminFetch("catalog", undefined, {
                  method: "PUT",
                  body: { slug, revision: 0, content },
                });
                router.push("/admin/catalog/" + slug);
              });
            }}
          />
        </section>
      )}
      {panel === "md" && (
        <section className="fc-card cm-section">
          <h2>{t("评级文档", "Rating documents")}</h2>
          <p>
            {t(
              "导入仅更新评分、典型场景和评语。先核对变化，再确认导入。",
              "Imports update only ratings, review scenarios, and notes. Review the changes before applying them.",
            )}
          </p>
          <div className="cm-actions">
            <button className="fc-btn fc-btn-primary" disabled={busy} onClick={() => md.current?.click()}>
              {t("导入 Markdown", "Import Markdown")}
            </button>
            <button className="fc-btn" onClick={() => exportFile(current)}>
              {t("导出全部", "Export all")}
            </button>
            <button
              className="fc-btn"
              disabled={!picked.length || state === "deleted"}
              onClick={() => exportFile(picked)}
            >
              {t("导出选中", "Export selected")} ({picked.length})
            </button>
            <button className="fc-btn" disabled={!unrated.length} onClick={() => exportFile(unrated)}>
              {t("导出未评级", "Export unrated")} ({unrated.length})
            </button>
          </div>
          <input
            type="file"
            hidden
            ref={md}
            accept=".md,text/markdown"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              review(null);
              if (!file) return;
              void run(async () => {
                const markdown = await file.text();
                const data = await adminFetch<Preview>("ratings/import", undefined, { body: { markdown } });
                review({ ...data, markdown });
              });
            }}
          />
          {preview && (
            <>
              <h3>
                {preview.changes.length} {t("项变更", "changes")}
              </h3>
              <div className="cm-diff">
                {preview.changes.map((c) => (
                  <details key={c.slug}>
                    <summary>
                      {c.slug} · {c.before?.grade ?? "–"} {c.before?.total} → {c.after.grade} {c.after.total}
                    </summary>
                    {[c.prev, c.next].map((r, i) => (
                      <p key={i}>
                        <b>{i ? t("新", "New") : t("原", "Old")}</b> {r?.scores.join(" / ")} · {r?.scene} ·{" "}
                        {r?.notes.join(" · ")}
                      </p>
                    ))}
                  </details>
                ))}
              </div>
              <button
                className="fc-btn fc-btn-primary"
                disabled={busy || !preview.changes.length}
                onClick={() =>
                  run(async () => {
                    await adminFetch("ratings/import", undefined, {
                      body: { markdown: preview.markdown, confirm: preview.token },
                    });
                    reload();
                    tell(t("已更新评级", "Ratings updated"));
                  })
                }
              >
                {t("确认导入", "Apply changes")}
              </button>
            </>
          )}
          {batches.data?.map((b) => (
            <p key={b.batch}>
              {new Date(b.at).toLocaleString()} · {b.count}{" "}
              <button
                className="fc-btn"
                disabled={busy || b.undone}
                onClick={() => {
                  if (confirm(t("撤销这一批评分？", "Undo this import?")))
                    void run(async () => {
                      await adminFetch("ratings/undo/" + b.batch, undefined, { method: "POST" });
                      reload();
                    });
                }}
              >
                {b.undone ? t("已撤销", "Undone") : t("撤销导入", "Undo import")}
              </button>
            </p>
          ))}
          <details>
            <summary>
              {t("历史入口", "Archived entries")} · {q.data?.retired.length}
            </summary>
            {q.data?.retired.map((r) => (
              <p key={r.number}>
                {r.number} · {r.name} · {r.score} · {r.action} · {r.note}
              </p>
            ))}
          </details>
        </section>
      )}
      {(busy || note || q.loading) && (
        <div className="cm-notice" role="status">
          {busy || q.loading ? t("处理中…", "Working…") : note}
        </div>
      )}
      <section className="fc-card cm-section">
        <div className="cm-status">
          {["all", "live", "draft", "hidden", "deleted"].map((s) => (
            <button
              key={s}
              aria-pressed={state === s}
              onClick={() => {
                filter(s);
                select([]);
                go(0);
                rank("");
              }}
            >
              {labels[s] ?? t("全部", "All")}{" "}
              <strong>
                {rows.filter((r) => matches(r, s) && (s !== "draft" || r.status !== "deleted")).length}
              </strong>
            </button>
          ))}
        </div>
        <div className="cm-grades">
          {[...grades, "?"].map((g, i) => {
            const n = current.filter((r) => (r.result?.grade ?? "?") === g).length;
            return (
              <button
                key={g}
                aria-pressed={grade === g}
                onClick={() => {
                  rank(g === grade ? "" : g);
                  go(0);
                }}
              >
                <b data-grade={g}>{i === 5 ? t("未评级", "Unrated") : g}</b> {n}
                <span>
                  <i data-grade={g} style={{ width: (100 * n) / Math.max(1, current.length) + "%" }} />
                </span>
              </button>
            );
          })}
        </div>
      </section>
      <div className="cm-actions">
        <input
          className="fc-input"
          type="search"
          value={search}
          onChange={(e) => {
            query(e.target.value);
            go(0);
          }}
          placeholder={t("搜索名称、标签、档案号或 slug", "Search by name, tag, ID, or slug")}
        />
        <select
          className="fc-input"
          value={category}
          onChange={(e) => {
            group(e.target.value);
            go(0);
          }}
        >
          {["", "pointer", "layout", "text", "scroll"].map((c) => (
            <option key={c} value={c}>
              {labels[c] ?? t("全部分类", "All categories")}
            </option>
          ))}
        </select>
        <span>
          {results.length} {t("项", "effects")}
        </span>
        {picked.length > 0 && (
          <>
            <button className="fc-btn" onClick={() => select([])}>
              {t("取消选择", "Clear")} ({picked.length})
            </button>
            {(state === "deleted" ? ["restore"] : ["publish", "hide", "delete"]).map((a) => (
              <button
                key={a}
                className="fc-btn"
                disabled={busy}
                onClick={() =>
                  update(
                    picked.filter((r) => a !== "hide" || r.status === "live"),
                    a,
                  )
                }
              >
                {labels[a]}
              </button>
            ))}
          </>
        )}
      </div>
      {active && (
        <section className="fc-card cm-section">
          <button className="fc-btn" onClick={() => show("")}>
            {t("关闭试玩", "Close preview")}
          </button>{" "}
          {active.spec.name[locale]}
          <div className="cm-stage demoStage" data-stage-theme={theme}>
            <active.Demo params={defaultParams(active.spec)} locale={locale} stageTheme={theme} compact />
          </div>
        </section>
      )}
      <div className="fc-card cm-table">
        <table>
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  aria-label={t("选择本页", "Select page")}
                  checked={!!visible.length && visible.every((r) => selected.includes(r.slug))}
                  onChange={(e) =>
                    toggle(
                      visible.map((r) => r.slug),
                      e.target.checked,
                    )
                  }
                />
              </th>
              <th>
                <button onClick={() => sortBy("number")}>
                  {t("动效", "Effect")}
                  {indicator("number")}
                </button>
              </th>
              <th>
                <button onClick={() => sortBy("score")}>
                  {t("等级 / 总分", "Grade / score")}
                  {indicator("score")}
                </button>
              </th>
              {dimensions.map(([zh, en], i) => (
                <th key={zh}>
                  <button title={t(zh, en)} onClick={() => sortBy(String(i))}>
                    {t(["广度", "制作", "调参", "视觉", "创意", "接入"][i], en)}
                    {indicator(String(i))}
                  </button>
                </th>
              ))}
              <th>{t("状态", "Status")}</th>
              <th>{t("操作", "Actions")}</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.slug}>
                <td>
                  <input
                    type="checkbox"
                    aria-label={r.slug}
                    checked={selected.includes(r.slug)}
                    onChange={(e) => toggle([r.slug], e.target.checked)}
                  />
                </td>
                <td>
                  <Link className="cm-name" href={"/admin/catalog/" + r.slug}>
                    {r.name[locale] || r.slug}
                  </Link>
                  <small>
                    {String(r.number).padStart(3, "0")} · {r.slug}
                  </small>
                  <small>
                    {r.builtin ? t("官方", "Official") : t("用户", "User")} ·{" "}
                    {r.codeSource === "user"
                      ? t("当前运行上传包", "Runs the uploaded package")
                      : t("当前运行官方组件", "Runs the official component")}
                  </small>
                </td>
                <td>
                  <b className="cm-letter" data-grade={r.result?.grade}>
                    {r.result?.grade ?? "–"}
                    {r.result?.capped ? "*" : ""}
                  </b>{" "}
                  {r.result?.total ?? "–"}
                </td>
                {dimensions.map(([d], i) => (
                  <td key={d}>{r.rating?.scores[i] ?? "–"}</td>
                ))}
                <td>
                  {labels[r.status]}
                  {r.status === "live" && r.hasDraft && <small>+ {labels.draft}</small>}
                </td>
                <td>
                  {r.status === "deleted" ? (
                    <button onClick={() => update([r], "restore")}>{labels.restore}</button>
                  ) : (
                    <div className="cm-links">
                      <Link href={"/admin/catalog/" + r.slug}>{t("编辑", "Edit")}</Link>
                      {r.status === "live" && (
                        <>
                          <button
                            onClick={() => {
                              show(peek === r.slug ? "" : r.slug);
                              window.scrollTo({ top: 0, behavior: "instant" });
                            }}
                          >
                            {t("试玩", "Try")}
                          </button>
                          <Link href={"/admin/effects/" + r.slug}>{t("统计", "Stats")}</Link>
                        </>
                      )}
                      <button onClick={() => update([r], "delete")}>{t("删除", "Delete")}</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && !q.loading && <p>{t("没有符合条件的动效", "No matching effects")}</p>}
      </div>
      <div className="cm-actions">
        <button className="fc-btn" disabled={!index} onClick={() => go(index - 1)}>
          ← {t("上一页", "Previous")}
        </button>
        {index + 1} / {Math.max(1, Math.ceil(results.length / 20))}
        <button
          className="fc-btn"
          disabled={(index + 1) * 20 >= results.length}
          onClick={() => go(index + 1)}
        >
          {t("下一页", "Next")} →
        </button>
      </div>
    </div>
  );
}
