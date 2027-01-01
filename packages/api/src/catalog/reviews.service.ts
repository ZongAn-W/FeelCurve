import { BadRequestException, ConflictException, Injectable } from "@nestjs/common";
import { createHash, randomUUID } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { check, decoded, event, summary } from "./catalog.service";
import { exportReviews, parseReviews, Rating, rateEffect } from "./ratings";
import { ratingSchema, slug } from "./content";
import { z } from "zod";

type Update = { slug: string; revision: number; next: Rating | null; prev: Rating | null };
@Injectable()
export class ReviewsService {
  constructor(private db: PrismaService) {}
  private async rows() {
    return (
      await this.db.catalogItem.findMany({
        where: { status: { notIn: ["retired", "deleted"] } },
        orderBy: { number: "asc" },
      })
    ).map(summary);
  }
  async export(body: unknown) {
    const { slugs } = check(z.object({ slugs: z.array(slug).optional() }), body);
    return exportReviews((await this.rows()).filter((r) => !slugs || slugs.includes(r.slug)));
  }
  async save(actor: string, body: unknown) {
    const input = check(z.object({ slug, revision: z.int().nonnegative(), next: ratingSchema }), body);
    const row = await this.db.catalogItem.findUnique({ where: { slug: input.slug } });
    if (!row) throw new BadRequestException();
    return this.apply(actor, [{ ...input, prev: decoded(row.rating) }], "rating");
  }
  async import(actor: string, body: unknown) {
    const { markdown, confirm } = check(
      z.object({ markdown: z.string().max(2000000), confirm: z.string().optional() }),
      body,
    );
    let parsed;
    try {
      parsed = parseReviews(markdown);
    } catch (e) {
      throw new BadRequestException((e as Error).message);
    }
    const items = new Map((await this.rows()).map((r) => [r.slug, r]));
    const changes: Update[] = [];
    for (const row of parsed) {
      const current = items.get(row.slug);
      if (!current || current.number !== row.number)
        throw new BadRequestException("UNKNOWN_EFFECT " + row.line);
      if (!row.rating) continue;
      const next = check(ratingSchema, row.rating);
      if (JSON.stringify(next) === JSON.stringify(current.rating)) continue;
      if (row.revision !== undefined && row.revision !== current.ratingRev)
        throw new ConflictException("STALE " + row.slug);
      changes.push({ slug: row.slug, revision: current.ratingRev, prev: current.rating, next });
    }
    const token = createHash("sha256").update(JSON.stringify(changes)).digest("hex");
    if (confirm === undefined)
      return {
        token,
        changes: changes.map((c) => ({
          ...c,
          before: c.prev && rateEffect(c.prev.scores),
          after: c.next && rateEffect(c.next.scores),
        })),
      };
    if (token !== confirm || !changes.length) throw new ConflictException("STALE");
    return this.apply(actor, changes, "rating-import");
  }
  async batches() {
    const rows = await this.db.catalogEvent.groupBy({
      by: ["batch"],
      where: { action: "rating-import" },
      _count: true,
      _max: { createdAt: true },
      orderBy: { _max: { createdAt: "desc" } },
    });
    const undone = new Set(
      (
        await this.db.catalogEvent.findMany({ where: { action: "rating-undo" }, select: { batch: true } })
      ).map((x) => x.batch),
    );
    return rows.map((r) => ({
      batch: r.batch,
      count: r._count,
      at: r._max.createdAt,
      undone: undone.has(r.batch),
    }));
  }
  async undo(actor: string, batch: string) {
    const records = await this.db.catalogEvent.findMany({ where: { batch, action: "rating-import" } });
    if (!records.length) throw new BadRequestException();
    return this.apply(
      actor,
      records.map((r) => {
        const data: Update = decoded(r.payload);
        return { slug: r.slug, revision: data.revision + 1, prev: data.next, next: data.prev };
      }),
      "rating-undo",
      batch,
    );
  }
  private async apply(actor: string, changes: Update[], action: string, batch: string = randomUUID()) {
    await this.db.$transaction(
      async (tx) => {
        for (const change of changes) {
          const { slug, revision, next } = change;
          const result = await tx.catalogItem.updateMany({
            where: { slug, ratingRev: revision, status: { notIn: ["retired", "deleted"] } },
            data: {
              rating: next ? JSON.stringify(next) : null,
              ratingRev: { increment: 1 },
              reviewedAt: next ? new Date() : null,
            },
          });
          if (!result.count) throw new ConflictException("STALE " + slug);
          await event(tx, actor, slug, action, change, batch);
        }
      },
      { timeout: 20000 },
    );
    return { count: changes.length, batch };
  }
}
