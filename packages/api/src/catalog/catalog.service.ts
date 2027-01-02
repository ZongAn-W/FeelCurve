import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs, installCatalog, officialSlugs } from "../copies/catalog";
import { slug as slugSchema, validateContent, draftSchema } from "./content";
import { CatalogItem, Prisma } from "@prisma/client";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve, join } from "node:path";
import { readArchive, supportedRuntimeVersions } from "./archive";
import { strFromU8 } from "fflate";
import { z } from "zod";
import { rateEffect, Rating } from "./ratings";
import {
  catalogPublicRoot,
  catalogStorage,
  packageCoverSvg,
  writeImmutablePublic,
} from "./package-assets";

const target = z.object({ slug: slugSchema, revision: z.int().positive() });
const transition = z.object({
  action: z.enum(["publish", "hide", "delete", "restore", "rollback", "discard"]),
  items: z.array(target).min(1).max(500),
  version: z.int().optional(),
});
export const decoded = (s: string | null) => (s ? JSON.parse(s) : null);
type Draft = z.infer<typeof draftSchema>;

/**
 * Operational fields that can change without rebuilding an official package.
 * Code-selection fields are handled separately by upload/publish. Parameter
 * definitions, presets, dependencies and source paths are build inputs.
 */
export function whitelistOfficialDraft(
  previous: Draft,
  incoming: Draft,
  packageChanged: boolean,
): Draft {
  const next = structuredClone(previous);
  next.spec.name = incoming.spec.name;
  next.spec.tagline = incoming.spec.tagline;
  next.spec.description = incoming.spec.description;
  next.spec.tags = incoming.spec.tags;
  next.spec.checklist = incoming.spec.checklist;
  next.spec.verified = incoming.spec.verified;
  if (incoming.spec.stageHint) next.spec.stageHint = incoming.spec.stageHint;
  else delete next.spec.stageHint;
  next.guide = incoming.guide;
  next.search = incoming.search;
  next.seo = incoming.seo;
  next.templates = incoming.templates;
  if (incoming.instructions) next.instructions = incoming.instructions;
  else delete next.instructions;
  if (packageChanged) {
    next.packageId = incoming.packageId;
    if (incoming.promptData) next.promptData = incoming.promptData;
    else delete next.promptData;
  }
  delete next.runtimeVersion;
  return next;
}
export function check<T>(schema: z.ZodType<T>, data: unknown) {
  const parsed = schema.safeParse(data);
  if (!parsed.success)
    throw new BadRequestException("INVALID_INPUT " + parsed.error.issues[0]?.path.join("."));
  return parsed.data;
}
export function summary(r: CatalogItem) {
  const c = decoded(r.draft ?? r.published);
  const rating: Rating | null = decoded(r.rating);
  return {
    number: r.number,
    slug: r.slug,
    builtin: r.builtin,
    name: c.spec.name,
    category: c.spec.category,
    tags: c.spec.tags,
    status: r.status,
    revision: r.revision,
    hasDraft: !!r.draft,
    count: c.spec.params.length,
    rating,
    ratingRev: r.ratingRev,
    result: rating ? rateEffect(rating.scores) : null,
    reviewedAt: r.reviewedAt?.toISOString() ?? null,
    updatedAt: r.updatedAt,
  };
}
export function event(
  tx: Prisma.TransactionClient,
  actor: string,
  slug: string,
  action: string,
  data: unknown,
  batch?: string,
) {
  return tx.catalogEvent.create({ data: { actor, slug, action, payload: JSON.stringify(data), batch } });
}
const storage = catalogStorage;
@Injectable()
export class CatalogService implements OnModuleInit {
  private readonly logger = new Logger(CatalogService.name);
  private staticWrites = new Map<string, Promise<void>>();
  private coverWrites = new Map<string, Promise<void>>();
  constructor(readonly db: PrismaService) {}
  private async available() {
    const tables = await this.db.$queryRaw<
      { name: string }[]
    >`SELECT name FROM sqlite_master WHERE type='table' AND name='CatalogLayout'`;
    return tables.length > 0;
  }
  async onModuleInit() {
    if (await this.available()) await this.sync();
  }
  async sync() {
    if (!(await this.db.catalogLayout.findUnique({ where: { id: 1 } }))) return;
    const current = await this.db.catalogItem.findMany({
      where: { status: "live" },
      select: { slug: true },
      orderBy: { firstLive: "asc" },
    });
    installCatalog(current.map((row) => row.slug));
  }
  // The deployment uses a single API process. Keep one immutable representation
  // and invalidate it on all changes affecting published content or placement.
  private response?: { body: string; etag: string };
  async publicResponse() {
    if (this.response) return this.response;
    const generation = this.generation;
    const body = JSON.stringify(await this.publicData());
    const etag = '"' + createHash("sha256").update(body).digest("hex") + '"';
    const result = { body, etag };
    if (generation === this.generation) this.response = result;
    return result;
  }
  private generation = 0;
  invalidate() {
    this.generation++;
    this.response = undefined;
    this.notifyWeb();
  }
  private notifyWeb() {
    const url = process.env.WEB_REVALIDATE_URL;
    const secret = process.env.REVALIDATE_SECRET;
    if (!url || !secret) return;
    void fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
      body: JSON.stringify({ tags: ["catalog"] }),
      signal: AbortSignal.timeout(1500),
    }).catch((error) => this.logger.warn(`Revalidation notification failed: ${String(error)}`));
  }
  async publicData() {
    if (!(await this.available())) return { initialized: false };
    const [layout, rows] = await this.db.$transaction([
      this.db.catalogLayout.findUnique({ where: { id: 1 } }),
      this.db.catalogItem.findMany({
        where: { status: "live" },
        select: {
          slug: true,
          published: true,
          origin: true,
          custom: true,
          builtin: true,
        },
        orderBy: [{ firstLive: "asc" }, { number: "asc" }],
      }),
    ]);
    if (!layout) return { initialized: false };
    const paths = new Map(rows.map((r) => [r.slug, decoded(r.published)]));
    const ids = [...new Set([...paths.values()].map((c) => c?.packageId).filter(Boolean))];
    const packages = ids.length
      ? await this.db.catalogPackage.findMany({ where: { id: { in: ids } } })
      : [];
    const byId = new Map(packages.map((p) => [p.id, p]));
    const items = [];
    for (const row of rows) {
      const content = paths.get(row.slug);
      const record = content?.packageId ? byId.get(content.packageId) : undefined;
      // The official migration archive is historical metadata. The native
      // component remains the official implementation until an uploaded user
      // archive replaces the current published package.
      const codeSource = record?.origin === "user" ? "user" : "official";
      if (codeSource === "user" && record) await this.ensurePublicArtifacts(record);
      const current =
        codeSource === "user" && record
          ? await this.db.catalogPackage.findUnique({ where: { id: record.id } })
          : record ?? null;
      items.push({
        slug: row.slug,
        content: row.custom ? content : null,
        origin: row.origin,
        builtin: row.builtin,
        codeSource,
        runtimeVersion: codeSource === "user" ? current?.runtimeVersion ?? null : null,
        jsDigest: codeSource === "user" ? current?.jsDigest ?? null : null,
        cssDigest: codeSource === "user" ? current?.cssDigest ?? null : null,
        jsBytes: codeSource === "user" ? current?.jsBytes ?? null : null,
        cssBytes: codeSource === "user" ? current?.cssBytes ?? null : null,
        coverDigest: codeSource === "user" ? current?.coverDigest ?? null : null,
        coverStatus: codeSource === "user" ? current?.coverStatus ?? "none" : "none",
      });
    }
    return {
      initialized: true,
      featured: decoded(layout.featured).filter((s: string) => rows.some((r) => r.slug === s)),
      items,
    };
  }
  async list() {
    const rows = await this.db.catalogItem.findMany({ orderBy: { number: "asc" } });
    const packages = await this.db.catalogPackage.findMany({
      where: { id: { in: [...new Set(rows.map((row) => decoded(row.published)?.packageId).filter(Boolean))] } },
      select: { id: true, origin: true },
    });
    const origins = new Map(packages.map((entry) => [entry.id, entry.origin]));
    const item = (row: (typeof rows)[number]) => {
      const packageId = decoded(row.published)?.packageId;
      return {
        ...summary(row),
        origin: row.origin,
        codeSource: packageId && origins.get(packageId) === "user" ? "user" : "official",
      };
    };
    return {
      items: rows.filter((r) => r.status !== "retired").map(item),
      retired: rows
        .filter((r) => r.status === "retired")
        .map((r) => ({ number: r.number, ...decoded(r.published) })),
    };
  }
  async get(slug: string) {
    const row = await this.db.catalogItem.findUnique({ where: { slug } });
    if (!row || row.status === "retired") throw new NotFoundException();
    const events = await this.db.catalogEvent.findMany({ where: { slug }, orderBy: { id: "desc" } });
    const publishedPackageId = decoded(row.published)?.packageId;
    const publishedPackage = publishedPackageId
      ? await this.db.catalogPackage.findUnique({ where: { id: publishedPackageId }, select: { origin: true } })
      : null;
    const contentPackageId = decoded(row.draft ?? row.published)?.packageId;
    const contentPackage =
      contentPackageId && contentPackageId !== publishedPackageId
        ? await this.db.catalogPackage.findUnique({ where: { id: contentPackageId }, select: { origin: true } })
        : publishedPackage;
    return {
      ...summary(row),
      origin: row.origin,
      codeSource: publishedPackageId && publishedPackage?.origin === "user" ? "user" : "official",
      contentCodeSource:
        contentPackageId && contentPackage?.origin === "user" ? "user" : "official",
      content: decoded(row.draft ?? row.published),
      published: decoded(row.published),
      history: events.map(({ payload, ...meta }) => ({
        ...meta,
        previous: meta.action === "rating-seed" ? decoded(payload).previous : undefined,
        rating: meta.action.startsWith("rating") ? decoded(payload).next : undefined,
      })),
    };
  }
  async save(actor: string, body: unknown) {
    const { slug, revision, content: incomingContent } = check(
      z.object({ slug: slugSchema, revision: z.int().nonnegative(), content: draftSchema }),
      body,
    );
    let content = incomingContent;
    if (
      ["card-fan", "text-wave", "image-trail", "constructor", "prototype"].includes(slug) ||
      slug.startsWith("retired-")
    )
      throw new BadRequestException("RESERVED");
    const draft = JSON.stringify(content);
    if (draft.length > 180000 || content.spec.slug !== slug) throw new BadRequestException("INVALID_DRAFT");
    await this.db.$transaction(async (tx) => {
      if (!(await tx.catalogLayout.findUnique({ where: { id: 1 } })))
        throw new ConflictException("NOT_INITIALIZED");
      const current = await tx.catalogItem.findUnique({ where: { slug } });
      if (!current && officialSlugs.has(slug))
        throw new BadRequestException("RESERVED_SLUG");
      if (
        (current?.revision ?? 0) !== revision ||
        current?.status === "deleted" ||
        current?.status === "retired"
      )
        throw new ConflictException("STALE");
      if (current && (current.builtin || current.origin === "official")) {
        const previous = check(draftSchema, decoded(current.draft ?? current.published));
        content = whitelistOfficialDraft(
          previous,
          content,
          previous.packageId !== content.packageId,
        );
      }
      if (
        content.packageId &&
        !(await tx.catalogPackage.findFirst({ where: { id: String(content.packageId), slug } }))
      )
        throw new BadRequestException("PACKAGE_MISSING");
      if (!current) {
        await tx.catalogItem.create({ data: { slug, draft } });
        await event(tx, actor, slug, "create", {});
      } else {
        if (
          current.builtin &&
          !current.custom &&
          !(await tx.catalogEvent.findFirst({ where: { slug, action: "original" } }))
        )
          await event(tx, actor, slug, "original", decoded(current.published));
        await tx.catalogItem.update({ where: { slug }, data: { draft, revision: { increment: 1 } } });
        await event(tx, actor, slug, "save", { revision: revision + 1 });
      }
    });
    return this.get(slug);
  }
  async change(actor: string, body: unknown) {
    const { items, action, version } = check(transition, body);
    await this.db.$transaction(
      async (tx) => {
        const active = new Set(liveSlugs);
        if (action === "publish") items.forEach((i) => active.add(i.slug));
        for (const { slug, revision } of items) {
          const row = await tx.catalogItem.findUnique({ where: { slug } });
          if (
            !row ||
            row.status === "retired" ||
            row.revision !== revision ||
            (row.status === "deleted") !== (action === "restore")
          )
            throw new ConflictException("STALE " + slug);
          const data: Prisma.CatalogItemUpdateInput = { revision: { increment: 1 } };
          let payload: unknown = {};
          if (action === "publish") {
            const c = validateContent(decoded(row.draft ?? row.published), slug, active, row.published);
            if (row.builtin && !c.packageId) {
              const original = await tx.catalogEvent.findFirst({ where: { slug, action: "original" } });
              const spec = decoded(original?.payload ?? row.published).spec;
              c.spec.sourcePath = spec.sourcePath;
              if (
                JSON.stringify(c.spec.params.map((p) => [p.key, p.kind])) !==
                JSON.stringify(spec.params.map((p: { key: string; kind: string }) => [p.key, p.kind]))
              )
                throw new BadRequestException("INVALID_CONTENT params");
            }
            if (!row.builtin && !c.packageId) throw new BadRequestException("PACKAGE_MISSING " + slug);
            if (c.packageId) {
              const artifact = await this.artifact(slug, c.packageId, true);
              if (!("info" in artifact)) throw new BadRequestException("INVALID_ZIP");
              c.spec.sourcePath = artifact.info.source;
              c.runtimeVersion = artifact.info.runtimeVersion;
            } else {
              delete c.runtimeVersion;
            }
            Object.assign(data, {
              published: JSON.stringify(c),
              draft: null,
              status: "live",
              custom: true,
              firstLive: row.firstLive ?? new Date(),
            });
            payload = c;
          } else if (action === "rollback") {
            const snap =
              version &&
              (await tx.catalogEvent.findFirst({
                where: { id: version, slug, action: { in: ["original", "publish"] } },
              }));
            if (!snap) throw new BadRequestException("INVALID_VERSION");
            data.draft = snap.payload;
            payload = { version };
          } else if (action === "discard") {
            if (!row.published) throw new BadRequestException("NO_VERSION");
            data.draft = null;
          } else {
            if (action === "hide" && row.status !== "live") throw new ConflictException("NOT_LIVE");
            data.status = action === "delete" ? "deleted" : row.published ? "hidden" : "draft";
          }
          await tx.catalogItem.update({ where: { slug }, data });
          await event(tx, actor, slug, action, payload);
        }
      },
      { timeout: 20000 },
    );
    this.invalidate();
    await this.sync();
    return { count: items.length };
  }
  async featured() {
    const layout = await this.db.catalogLayout.findUnique({ where: { id: 1 } });
    return {
      order: layout ? decoded(layout.featured).filter((s: string) => liveSlugs.has(s)) : [],
      revision: layout?.revision ?? 0,
    };
  }
  async setFeatured(actor: string, body: unknown) {
    const { order, revision } = check(
      z.object({ order: z.array(slugSchema).max(8), revision: z.int() }),
      body,
    );
    if (
      order.length !== Math.min(8, liveSlugs.size) ||
      new Set(order).size !== order.length ||
      order.some((s) => !liveSlugs.has(s))
    )
      throw new BadRequestException("INVALID_ORDER");
    await this.db.$transaction(async (tx) => {
      if (
        !(
          await tx.catalogLayout.updateMany({
            where: { id: 1, revision },
            data: { featured: JSON.stringify(order), revision: { increment: 1 } },
          })
        ).count
      )
        throw new ConflictException("STALE");
      await event(tx, actor, "*", "featured", order);
    });
    this.invalidate();
    return this.featured();
  }
  private async ensurePublicArtifacts(record: {
    id: string;
    slug: string;
    digest: string;
    jsDigest: string | null;
    cssDigest: string | null;
    coverDigest: string | null;
    coverStatus: string;
  }) {
    if (record.jsDigest && record.cssDigest) {
      if (!record.coverDigest && record.coverStatus === "none") await this.ensureCover(record);
      return;
    }
    const running = this.staticWrites.get(record.id);
    if (running) return running;
    const task = (async () => {
      const bytes = await readFile(join(storage(), record.digest + ".json"), "utf8");
      if (createHash("sha256").update(bytes).digest("hex") !== record.digest)
        throw new NotFoundException("PACKAGE_STORAGE_CORRUPT");
      const { js, css } = JSON.parse(bytes) as { js?: string; css?: string };
      if (typeof js !== "string" || typeof css !== "string")
        throw new NotFoundException("PACKAGE_STORAGE_INCOMPLETE");
      const [writtenJs, writtenCss] = await Promise.all([
        writeImmutablePublic(catalogPublicRoot(), "js", js),
        writeImmutablePublic(catalogPublicRoot(), "css", css),
      ]);
      await this.db.catalogPackage.update({
        where: { id: record.id },
        data: {
          jsDigest: writtenJs.digest,
          cssDigest: writtenCss.digest,
          jsBytes: writtenJs.bytes,
          cssBytes: writtenCss.bytes,
        },
      });
      await this.ensureCover(record);
    })().finally(() => this.staticWrites.delete(record.id));
    this.staticWrites.set(record.id, task);
    return task;
  }
  private async ensureCover(record: {
    id: string;
    slug: string;
    digest: string;
    coverDigest: string | null;
    coverStatus: string;
  }) {
    if (record.coverDigest && record.coverStatus === "ready") return;
    const running = this.coverWrites.get(record.id);
    if (running) return running;
    const task = (async () => {
      try {
        const cover = await writeImmutablePublic(
          catalogPublicRoot(),
          "svg",
          packageCoverSvg(record.digest + ":" + record.slug),
        );
        await this.db.catalogPackage.update({
          where: { id: record.id },
          data: { coverDigest: cover.digest, coverStatus: "ready" },
        });
      } catch (error) {
        this.logger.warn(`Cover generation failed for ${record.id}: ${String(error)}`);
        await this.db.catalogPackage
          .update({ where: { id: record.id }, data: { coverStatus: "failed" } })
          .catch(() => undefined);
      }
    })().finally(() => this.coverWrites.delete(record.id));
    this.coverWrites.set(record.id, task);
    return task;
  }
  async retryCover(slug: string) {
    const row = await this.db.catalogItem.findUnique({ where: { slug } });
    const id = decoded(row?.published ?? null)?.packageId;
    const record = id
      ? await this.db.catalogPackage.findFirst({ where: { id, slug } })
      : null;
    if (!record) throw new NotFoundException();
    await this.ensureCover(record);
    this.invalidate();
    return this.db.catalogPackage.findUnique({
      where: { id: record.id },
      select: { coverDigest: true, coverStatus: true },
    });
  }
  async upload(actor: string, slug: string, body: unknown) {
    check(slugSchema, slug);
    const input = check(
      z.object({
        zip: z.string().max(5600000),
        js: z.string().min(1).max(8000000),
        css: z.string().max(4000000),
      }),
      body,
    );
    const zip = Buffer.from(input.zip, "base64");
    let manifest;
    try {
      manifest = readArchive(zip).manifest;
      if (manifest.slug !== slug) throw Error();
    } catch {
      throw new BadRequestException("INVALID_ZIP");
    }
    if (
      officialSlugs.has(slug) &&
      !(await this.db.catalogItem.findFirst({ where: { slug, builtin: true } }))
    )
      throw new BadRequestException("RESERVED_SLUG");
    if (!(supportedRuntimeVersions as readonly string[]).includes(manifest.runtimeVersion))
      throw new BadRequestException("UNSUPPORTED_RUNTIME");
    const [staticJs, staticCss] = await Promise.all([
      writeImmutablePublic(catalogPublicRoot(), "js", input.js),
      writeImmutablePublic(catalogPublicRoot(), "css", input.css),
    ]);
    const bytes = JSON.stringify(input),
      digest = createHash("sha256").update(bytes).digest("hex");
    await mkdir(storage(), { recursive: true, mode: 0o700 });
    await writeFile(join(storage(), digest + ".json"), bytes, { mode: 0o600, flag: "wx" }).catch((e) => {
      if (e.code !== "EEXIST") throw e;
    });
    const record = await this.db.catalogPackage.create({
      data: {
        actor,
        slug,
        digest,
        // Uploads are always user trust, including uploads that replace an
        // official entry. Only the seed script writes origin=official.
        origin: "user",
        runtimeVersion: manifest.runtimeVersion,
        jsDigest: staticJs.digest,
        cssDigest: staticCss.digest,
        jsBytes: staticJs.bytes,
        cssBytes: staticCss.bytes,
        coverStatus: "none",
      },
      select: {
        id: true,
        slug: true,
        digest: true,
        coverDigest: true,
        coverStatus: true,
      },
    });
    await this.ensureCover(record);
    return { id: record.id };
  }
  async artifact(slug: string, id: string, admin = false, part?: string) {
    if (!admin) {
      const live = await this.db.catalogItem.findUnique({ where: { slug } });
      if (live?.status !== "live" || decoded(live.published)?.packageId !== id) throw new NotFoundException();
    }
    const record = await this.db.catalogPackage.findFirst({ where: { id, slug } });
    if (!record) throw new NotFoundException();
    const bytes = await readFile(join(storage(), record.digest + ".json"), "utf8");
    if (createHash("sha256").update(bytes).digest("hex") !== record.digest) throw new NotFoundException();
    const { zip, js, css } = JSON.parse(bytes);
    if (part === "demo") return { js, css };
    if (part === "zip") return { zip };
    const { entries, info } = readArchive(Buffer.from(zip, "base64"));
    const source = { source: strFromU8(entries[info.source]), license: strFromU8(entries.LICENSE), info };
    if (part === "source") return source;
    return { js, css, zip, ...source };
  }
}
