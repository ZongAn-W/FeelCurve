import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs, installCatalog } from "../copies/catalog";
import { slug as slugSchema, validateContent, draftSchema } from "./content";
import { CatalogItem, Prisma } from "@prisma/client";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve, join } from "node:path";
import { readArchive } from "./archive";
import { strFromU8 } from "fflate";
import { z } from "zod";
import { rateEffect, Rating } from "./ratings";

const target = z.object({ slug: slugSchema, revision: z.int().positive() });
const transition = z.object({
  action: z.enum(["publish", "hide", "delete", "restore", "rollback", "discard"]),
  items: z.array(target).min(1).max(500),
  version: z.int().optional(),
});
export const decoded = (s: string | null) => (s ? JSON.parse(s) : null);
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
const storage = () =>
  resolve(
    process.env.CATALOG_DIR ??
      (process.env.NODE_ENV === "production" ? "/opt/feelcurve-data/catalog" : "catalog-data"),
  );
@Injectable()
export class CatalogService implements OnModuleInit {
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
  private invalidate() {
    this.generation++;
    this.response = undefined;
  }
  async publicData() {
    if (!(await this.available())) return { initialized: false };
    const [layout, rows, patches] = await this.db.$transaction([
      this.db.catalogLayout.findUnique({ where: { id: 1 } }),
      this.db.catalogItem.findMany({
        where: { status: "live" },
        select: { slug: true },
        orderBy: [{ firstLive: "asc" }, { number: "asc" }],
      }),
      this.db.catalogItem.findMany({
        where: { status: "live", custom: true },
        select: { slug: true, published: true },
      }),
    ]);
    if (!layout) return { initialized: false };
    const content = new Map(patches.map((r) => [r.slug, decoded(r.published)]));
    return {
      initialized: true,
      featured: decoded(layout.featured).filter((s: string) => rows.some((r) => r.slug === s)),
      items: rows.map((r) => ({ slug: r.slug, content: content.get(r.slug) ?? null })),
    };
  }
  async list() {
    const rows = await this.db.catalogItem.findMany({ orderBy: { number: "asc" } });
    return {
      items: rows.filter((r) => r.status !== "retired").map(summary),
      retired: rows
        .filter((r) => r.status === "retired")
        .map((r) => ({ number: r.number, ...decoded(r.published) })),
    };
  }
  async get(slug: string) {
    const row = await this.db.catalogItem.findUnique({ where: { slug } });
    if (!row || row.status === "retired") throw new NotFoundException();
    const events = await this.db.catalogEvent.findMany({ where: { slug }, orderBy: { id: "desc" } });
    return {
      ...summary(row),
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
    const { slug, revision, content } = check(
      z.object({ slug: slugSchema, revision: z.int().nonnegative(), content: draftSchema }),
      body,
    );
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
      if (
        (current?.revision ?? 0) !== revision ||
        current?.status === "deleted" ||
        current?.status === "retired"
      )
        throw new ConflictException("STALE");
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
    try {
      if (readArchive(zip).manifest.slug !== slug) throw Error();
    } catch {
      throw new BadRequestException("INVALID_ZIP");
    }
    const bytes = JSON.stringify(input),
      digest = createHash("sha256").update(bytes).digest("hex");
    await mkdir(storage(), { recursive: true, mode: 0o700 });
    await writeFile(join(storage(), digest + ".json"), bytes, { mode: 0o600, flag: "wx" }).catch((e) => {
      if (e.code !== "EEXIST") throw e;
    });
    return this.db.catalogPackage.create({ data: { actor, slug, digest }, select: { id: true } });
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
