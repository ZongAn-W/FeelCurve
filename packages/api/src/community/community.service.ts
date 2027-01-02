import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { PrismaService } from "../prisma/prisma.service";
import { CommunityAccessService } from "./community-access.service";
import {
  appealSchema,
  moderateSchema,
  parseCommunity,
  reportSchema,
  resolveAppealSchema,
} from "./community.validation";

type Tx = Prisma.TransactionClient;

function newId(prefix: string): string {
  return `${prefix}_${randomBytes(12).toString("hex")}`;
}

function receiptNumber(): string {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `FC-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function parseTags(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function parseLimit(raw?: string, fallback = 30): number {
  if (raw === undefined || raw === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 100) {
    throw new BadRequestException({
      statusCode: 400,
      message: "INVALID_LIMIT",
    });
  }
  return value;
}

function encodeCursor(createdAt: Date, id: string): string {
  return Buffer.from(
    JSON.stringify({ c: createdAt.toISOString(), i: id }),
    "utf8",
  ).toString("base64url");
}

function decodeCursor(raw: string): { createdAt: Date; id: string } {
  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as { c?: unknown; i?: unknown };
    if (typeof parsed.c !== "string" || typeof parsed.i !== "string") {
      throw new Error("bad cursor");
    }
    const createdAt = new Date(parsed.c);
    if (Number.isNaN(createdAt.getTime()) || !parsed.i) throw new Error("bad cursor");
    return { createdAt, id: parsed.i };
  } catch {
    throw new BadRequestException({
      statusCode: 400,
      message: "INVALID_CURSOR",
    });
  }
}

function unprocessable(error: string): never {
  throw new BadRequestException({ statusCode: 400, message: error });
}

function unavailable(error = "WORK_UNAVAILABLE"): never {
  throw new NotFoundException({ statusCode: 404, message: error });
}

@Injectable()
export class CommunityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: CommunityAccessService,
  ) {}

  // ---------------------------------------------------------------------------
  // Public reports and the reporter's own receipts
  // ---------------------------------------------------------------------------

  async report(userId: string, workId: string, rawBody: unknown) {
    const input = parseCommunity(reportSchema, rawBody);
    const record = await this.access.getCopyablePublicWork(workId);
    if (!record) unavailable();
    if (input.versionId && input.versionId !== record.versionId) {
      unavailable();
    }
    const createdAt = new Date();
    const report = await this.prisma.report.create({
      data: {
        id: newId("rep"),
        receiptNo: receiptNumber(),
        reporterId: userId,
        workId: record.workId,
        versionId: record.versionId,
        category: input.category,
        details: input.details ?? "",
        status: "open",
        createdAt,
      },
    });
    return {
      id: report.id,
      receiptNo: report.receiptNo,
      status: report.status,
      createdAt: createdAt.toISOString(),
    };
  }

  async listMyReports(userId: string) {
    const items = await this.prisma.report.findMany({
      where: { reporterId: userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 100,
      select: {
        id: true,
        receiptNo: true,
        workId: true,
        versionId: true,
        category: true,
        details: true,
        status: true,
        resolution: true,
        createdAt: true,
        resolvedAt: true,
      },
    });
    return {
      items: items.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
        resolvedAt: item.resolvedAt?.toISOString() ?? null,
      })),
    };
  }

  async createAppeal(userId: string, workId: string, rawBody: unknown) {
    const input = parseCommunity(appealSchema, rawBody);
    return this.prisma.$transaction(async (tx) => {
      const work = await tx.work.findFirst({
        where: { id: workId, ownerId: userId, deletedAt: null },
        select: { id: true, moderation: true },
      });
      if (!work) unavailable();
      if (work.moderation === "ok") {
        throw new ConflictException({
          statusCode: 409,
          message: "NOT_RESTRICTED",
        });
      }
      const open = await tx.workAppeal.count({
        where: { workId: work.id, status: "open" },
      });
      if (open > 0) {
        throw new ConflictException({
          statusCode: 409,
          message: "APPEAL_PENDING",
        });
      }
      const createdAt = new Date();
      const appeal = await tx.workAppeal.create({
        data: {
          id: newId("apl"),
          workId: work.id,
          ownerId: userId,
          message: input.message,
          status: "open",
          createdAt,
        },
      });
      return {
        id: appeal.id,
        workId: work.id,
        status: appeal.status,
        createdAt: createdAt.toISOString(),
      };
    });
  }

  async listWorkAppeals(userId: string, workId: string) {
    const work = await this.prisma.work.findFirst({
      where: { id: workId, ownerId: userId, deletedAt: null },
      select: { id: true },
    });
    if (!work) unavailable();
    const appeals = await this.prisma.workAppeal.findMany({
      where: { workId: work.id },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 20,
    });
    return {
      items: appeals.map((appeal) => ({
        id: appeal.id,
        workId: appeal.workId,
        message: appeal.message,
        status: appeal.status,
        resolutionNote: appeal.resolutionNote,
        createdAt: appeal.createdAt.toISOString(),
        resolvedAt: appeal.resolvedAt?.toISOString() ?? null,
      })),
    };
  }

  // ---------------------------------------------------------------------------
  // Moderation primitives
  // ---------------------------------------------------------------------------

  private async hideWorkTx(
    tx: Tx,
    adminId: string,
    workId: string,
    reason: string,
    options: { reportId?: string | null; freezeDerivatives?: boolean },
  ) {
    const work = await tx.work.findFirst({
      where: { id: workId, deletedAt: null },
      select: {
        id: true,
        kind: true,
        moderation: true,
        visibility: true,
        publishedVersionId: true,
      },
    });
    if (!work) unavailable();
    const now = new Date();
    await tx.work.update({
      where: { id: work.id },
      data: {
        moderation: "hidden",
        moderationReason: reason,
        moderationAt: now,
        moderationBy: adminId,
        visibility: "private",
        publishedVersionId: null,
        revision: { increment: 1 },
      },
    });
    await tx.distribution.updateMany({
      where: { workId: work.id, active: true },
      data: { active: false, endedAt: now },
    });
    await tx.shareGrant.updateMany({
      where: { workId: work.id, revokedAt: null },
      data: { revokedAt: now },
    });
    await tx.report.updateMany({
      where: { workId: work.id, status: "open" },
      data: {
        status: "resolved",
        resolution: "hidden",
        resolvedAt: now,
        resolvedBy: adminId,
      },
    });
    await tx.moderationLog.create({
      data: {
        id: newId("mod"),
        workId: work.id,
        versionId: work.publishedVersionId,
        action: "work.hidden",
        reason,
        actorId: adminId,
        reportId: options.reportId ?? null,
        details: JSON.stringify({
          freezeDerivatives: Boolean(options.freezeDerivatives),
          previousVisibility: work.visibility,
        }),
        createdAt: now,
      },
    });
    const frozenWorkIds: string[] = [];
    if (options.freezeDerivatives) {
      const rootVersions = await tx.workVersion.findMany({
        where: { workId: work.id },
        select: { id: true },
      });
      const seen = new Set(rootVersions.map((version) => version.id));
      const seenWorks = new Set<string>([work.id]);
      let frontier = [...seen];
      for (let depth = 0; depth < 8 && frontier.length > 0; depth += 1) {
        const children = await tx.workVersion.findMany({
          where: { sourceVersionId: { in: frontier } },
          select: { id: true, workId: true },
        });
        const next: string[] = [];
        const childWorkIds = [
          ...new Set(
            children
              .map((child) => child.workId)
              .filter((id) => !seenWorks.has(id)),
          ),
        ];
        for (const childWorkId of childWorkIds) {
          seenWorks.add(childWorkId);
          const childWork = await tx.work.findFirst({
            where: { id: childWorkId, deletedAt: null },
            select: { id: true, moderation: true },
          });
          const versions = await tx.workVersion.findMany({
            where: { workId: childWorkId },
            select: { id: true },
          });
          for (const version of versions) {
            if (!seen.has(version.id)) {
              seen.add(version.id);
              next.push(version.id);
            }
          }
          if (!childWork || childWork.moderation !== "ok") continue;
          await tx.work.update({
            where: { id: childWork.id },
            data: {
              moderation: "frozen",
              moderationReason: reason,
              moderationAt: now,
              moderationBy: adminId,
              visibility: "private",
              publishedVersionId: null,
              revision: { increment: 1 },
            },
          });
          await tx.distribution.updateMany({
            where: { workId: childWork.id, active: true },
            data: { active: false, endedAt: now },
          });
          await tx.shareGrant.updateMany({
            where: { workId: childWork.id, revokedAt: null },
            data: { revokedAt: now },
          });
          await tx.moderationLog.create({
            data: {
              id: newId("mod"),
              workId: childWork.id,
              versionId: null,
              action: "work.frozen",
              reason,
              actorId: adminId,
              reportId: null,
              details: JSON.stringify({ parentWorkId: work.id }),
              createdAt: now,
            },
          });
          frozenWorkIds.push(childWork.id);
        }
        frontier = next;
      }
    }
    return { workId: work.id, frozenWorkIds };
  }

  private async restoreWorkTx(
    tx: Tx,
    adminId: string,
    workId: string,
    reason: string,
    options: { reportId?: string | null; action?: string } = {},
  ) {
    const work = await tx.work.findFirst({
      where: { id: workId, deletedAt: null },
      select: { id: true, moderation: true },
    });
    if (!work) unavailable();
    if (work.moderation === "ok") {
      throw new ConflictException({
        statusCode: 409,
        message: "NOT_RESTRICTED",
      });
    }
    const now = new Date();
    await tx.work.update({
      where: { id: work.id },
      data: {
        moderation: "ok",
        moderationReason: null,
        moderationAt: now,
        moderationBy: adminId,
        revision: { increment: 1 },
      },
    });
    await tx.moderationLog.create({
      data: {
        id: newId("mod"),
        workId: work.id,
        versionId: null,
        action: options.action ?? "work.restored",
        reason,
        actorId: adminId,
        reportId: options.reportId ?? null,
        details: JSON.stringify({ previousModeration: work.moderation }),
        createdAt: now,
      },
    });
    return { workId: work.id, moderation: "ok" as const };
  }

  async moderateWork(adminId: string, workId: string, rawBody: unknown) {
    const input = parseCommunity(moderateSchema, rawBody);
    if (input.action === "dismiss") unprocessable("INVALID_ACTION");
    return this.prisma.$transaction(async (tx) => {
      if (input.action === "hide") {
        const result = await this.hideWorkTx(tx, adminId, workId, input.reason, {
          reportId: input.reportId ?? null,
          freezeDerivatives: input.freezeDerivatives,
        });
        return {
          ok: true,
          ...result,
          moderation: "hidden" as const,
          visibility: "private" as const,
          publishedVersionId: null,
        };
      }
      return {
        ok: true,
        ...(await this.restoreWorkTx(tx, adminId, workId, input.reason, {
          reportId: input.reportId ?? null,
        })),
      };
    });
  }

  async resolveReport(adminId: string, reportId: string, rawBody: unknown) {
    const input = parseCommunity(moderateSchema, rawBody);
    if (input.action === "restore") unprocessable("INVALID_ACTION");
    return this.prisma.$transaction(async (tx) => {
      const report = await tx.report.findUnique({ where: { id: reportId } });
      if (!report) unavailable("REPORT_UNAVAILABLE");
      if (report.status !== "open") {
        throw new ConflictException({
          statusCode: 409,
          message: "REPORT_ALREADY_RESOLVED",
        });
      }
      if (input.action === "hide") {
        const result = await this.hideWorkTx(
          tx,
          adminId,
          report.workId,
          input.reason,
          {
            reportId: report.id,
            freezeDerivatives: input.freezeDerivatives,
          },
        );
        return {
          ok: true,
          reportId: report.id,
          status: "resolved" as const,
          ...result,
        };
      }
      const now = new Date();
      await tx.report.update({
        where: { id: report.id },
        data: {
          status: "dismissed",
          resolution: "dismissed",
          resolvedAt: now,
          resolvedBy: adminId,
        },
      });
      await tx.moderationLog.create({
        data: {
          id: newId("mod"),
          workId: report.workId,
          versionId: report.versionId,
          action: "report.dismissed",
          reason: input.reason,
          actorId: adminId,
          reportId: report.id,
          details: "{}",
          createdAt: now,
        },
      });
      return {
        ok: true,
        reportId: report.id,
        status: "dismissed" as const,
      };
    });
  }

  async resolveAppeal(adminId: string, appealId: string, rawBody: unknown) {
    const input = parseCommunity(resolveAppealSchema, rawBody);
    return this.prisma.$transaction(async (tx) => {
      const appeal = await tx.workAppeal.findUnique({
        where: { id: appealId },
        include: {
          work: { select: { id: true, moderation: true, deletedAt: true } },
        },
      });
      if (!appeal || appeal.work.deletedAt) {
        unavailable("APPEAL_UNAVAILABLE");
      }
      if (appeal.status !== "open") {
        throw new ConflictException({
          statusCode: 409,
          message: "APPEAL_ALREADY_RESOLVED",
        });
      }
      const now = new Date();
      if (input.action === "accept") {
        if (appeal.work.moderation !== "ok") {
          await this.restoreWorkTx(tx, adminId, appeal.workId, input.note, {
            action: "appeal.accepted",
          });
        } else {
          await tx.moderationLog.create({
            data: {
              id: newId("mod"),
              workId: appeal.workId,
              versionId: null,
              action: "appeal.accepted",
              reason: input.note,
              actorId: adminId,
              reportId: null,
              details: JSON.stringify({ appealId: appeal.id }),
              createdAt: now,
            },
          });
        }
        await tx.workAppeal.update({
          where: { id: appeal.id },
          data: {
            status: "accepted",
            resolutionNote: input.note,
            resolvedAt: now,
            resolvedBy: adminId,
          },
        });
        return {
          ok: true,
          id: appeal.id,
          status: "accepted" as const,
          workId: appeal.workId,
          moderation: "ok" as const,
        };
      }
      await tx.workAppeal.update({
        where: { id: appeal.id },
        data: {
          status: "rejected",
          resolutionNote: input.note,
          resolvedAt: now,
          resolvedBy: adminId,
        },
      });
      await tx.moderationLog.create({
        data: {
          id: newId("mod"),
          workId: appeal.workId,
          versionId: null,
          action: "appeal.rejected",
          reason: input.note,
          actorId: adminId,
          reportId: null,
          details: JSON.stringify({ appealId: appeal.id }),
          createdAt: now,
        },
      });
      return {
        ok: true,
        id: appeal.id,
        status: "rejected" as const,
        workId: appeal.workId,
        moderation: appeal.work.moderation,
      };
    });
  }

  // ---------------------------------------------------------------------------
  // Admin queues and audit logs (never include reporter identity)
  // ---------------------------------------------------------------------------

  async listReports(query: Record<string, unknown>) {
    const status = typeof query.status === "string" ? query.status : "open";
    if (!["open", "resolved", "dismissed", "all"].includes(status)) {
      unprocessable("INVALID_STATUS");
    }
    const limit = parseLimit(
      typeof query.limit === "string" ? query.limit : undefined,
    );
    const cursor =
      typeof query.cursor === "string" && query.cursor
        ? decodeCursor(query.cursor)
        : null;
    const rows = await this.prisma.report.findMany({
      where: {
        ...(status === "all" ? {} : { status }),
        ...(cursor
          ? {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                { createdAt: cursor.createdAt, id: { lt: cursor.id } },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      include: {
        work: {
          select: {
            id: true,
            kind: true,
            visibility: true,
            moderation: true,
            moderationReason: true,
            ownerId: true,
            versions: {
              orderBy: { number: "desc" },
              take: 1,
              select: { title: true },
            },
          },
        },
      },
    });
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const authors = new Map<string, string | null>();
    for (const ownerId of [...new Set(page.map((row) => row.work.ownerId))]) {
      const author = await this.access.getAuthor(ownerId);
      authors.set(ownerId, author?.handle ?? null);
    }
    return {
      items: page.map((row) => ({
        id: row.id,
        receiptNo: row.receiptNo,
        workId: row.workId,
        versionId: row.versionId,
        category: row.category,
        details: row.details,
        status: row.status,
        resolution: row.resolution,
        createdAt: row.createdAt.toISOString(),
        resolvedAt: row.resolvedAt?.toISOString() ?? null,
        target: {
          kind: row.work.kind,
          title: row.work.versions[0]?.title ?? "",
          handle: authors.get(row.work.ownerId) ?? null,
          visibility: row.work.visibility,
          moderation: row.work.moderation,
          moderationReason: row.work.moderationReason,
        },
      })),
      nextCursor:
        hasMore && page.length > 0
          ? encodeCursor(
              page[page.length - 1].createdAt,
              page[page.length - 1].id,
            )
          : null,
    };
  }

  async listAppeals(query: Record<string, unknown>) {
    const status = typeof query.status === "string" ? query.status : "open";
    if (!["open", "accepted", "rejected", "all"].includes(status)) {
      unprocessable("INVALID_STATUS");
    }
    const limit = parseLimit(
      typeof query.limit === "string" ? query.limit : undefined,
    );
    const cursor =
      typeof query.cursor === "string" && query.cursor
        ? decodeCursor(query.cursor)
        : null;
    const rows = await this.prisma.workAppeal.findMany({
      where: {
        ...(status === "all" ? {} : { status }),
        ...(cursor
          ? {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                { createdAt: cursor.createdAt, id: { lt: cursor.id } },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      include: {
        work: {
          select: {
            id: true,
            kind: true,
            moderation: true,
            moderationReason: true,
            versions: {
              orderBy: { number: "desc" },
              take: 1,
              select: { title: true, tags: true },
            },
          },
        },
      },
    });
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    return {
      items: page.map((appeal) => ({
        id: appeal.id,
        workId: appeal.workId,
        message: appeal.message,
        status: appeal.status,
        resolutionNote: appeal.resolutionNote,
        createdAt: appeal.createdAt.toISOString(),
        resolvedAt: appeal.resolvedAt?.toISOString() ?? null,
        target: {
          kind: appeal.work.kind,
          title: appeal.work.versions[0]?.title ?? "",
          moderation: appeal.work.moderation,
          moderationReason: appeal.work.moderationReason,
        },
      })),
      nextCursor:
        hasMore && page.length > 0
          ? encodeCursor(
              page[page.length - 1].createdAt,
              page[page.length - 1].id,
            )
          : null,
    };
  }

  async listLogs(query: Record<string, unknown>) {
    const limit = parseLimit(
      typeof query.limit === "string" ? query.limit : undefined,
      50,
    );
    const workId =
      typeof query.workId === "string" && query.workId ? query.workId : undefined;
    const cursor =
      typeof query.cursor === "string" && query.cursor
        ? decodeCursor(query.cursor)
        : null;
    const rows = await this.prisma.moderationLog.findMany({
      where: {
        ...(workId ? { workId } : {}),
        ...(cursor
          ? {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                { createdAt: cursor.createdAt, id: { lt: cursor.id } },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      include: {
        work: {
          select: {
            kind: true,
            versions: {
              orderBy: { number: "desc" },
              take: 1,
              select: { title: true },
            },
          },
        },
      },
    });
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    return {
      items: page.map((log) => {
        let details: unknown = {};
        try {
          const parsed = JSON.parse(log.details) as unknown;
          if (parsed && typeof parsed === "object") details = parsed;
        } catch {
          details = {};
        }
        return {
          id: log.id,
          workId: log.workId,
          versionId: log.versionId,
          action: log.action,
          reason: log.reason,
          actorId: log.actorId,
          reportId: log.reportId,
          createdAt: log.createdAt.toISOString(),
          details,
          target: {
            kind: log.work.kind,
            title: log.work.versions[0]?.title ?? "",
          },
        };
      }),
      nextCursor:
        hasMore && page.length > 0
          ? encodeCursor(
              page[page.length - 1].createdAt,
              page[page.length - 1].id,
            )
          : null,
    };
  }
}
