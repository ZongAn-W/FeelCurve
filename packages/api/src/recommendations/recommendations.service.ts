import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { liveSlugs } from "../copies/catalog";

export type RecommendationOrder = {
  order: string[];
  updatedAt: string | null;
  customized: boolean;
};

const ROW_ID = 1;

function emptyOrder(): RecommendationOrder {
  return { order: [], updatedAt: null, customized: false };
}

function readStoredOrder(slugs: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(slugs);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  const order: string[] = [];
  for (const slug of parsed) {
    if (typeof slug !== "string" || !liveSlugs.has(slug) || seen.has(slug)) continue;
    seen.add(slug);
    order.push(slug);
  }
  return order;
}

export function parseRecommendationOrder(body: unknown): string[] {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new BadRequestException("INVALID_RECOMMENDATION_ORDER");
  }
  const record = body as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== 1 || keys[0] !== "order") {
    throw new BadRequestException("INVALID_RECOMMENDATION_ORDER");
  }
  const { order } = record;
  if (!Array.isArray(order) || order.length === 0 || order.length > liveSlugs.size) {
    throw new BadRequestException("INVALID_RECOMMENDATION_ORDER");
  }
  const seen = new Set<string>();
  const normalized: string[] = [];
  for (const slug of order) {
    if (typeof slug !== "string" || !liveSlugs.has(slug) || seen.has(slug)) {
      throw new BadRequestException("INVALID_RECOMMENDATION_ORDER");
    }
    seen.add(slug);
    normalized.push(slug);
  }
  return normalized;
}

@Injectable()
export class RecommendationsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<RecommendationOrder> {
    const row = await this.prisma.effectRecommendation.findUnique({ where: { id: ROW_ID } });
    if (!row) return emptyOrder();
    const order = readStoredOrder(row.slugs);
    if (order.length === 0) return emptyOrder();
    return { order, updatedAt: row.updatedAt.toISOString(), customized: true };
  }

  async save(body: unknown): Promise<RecommendationOrder> {
    const order = parseRecommendationOrder(body);
    const slugs = JSON.stringify(order);
    const row = await this.prisma.effectRecommendation.upsert({
      where: { id: ROW_ID },
      create: { id: ROW_ID, slugs },
      update: { slugs },
    });
    return { order, updatedAt: row.updatedAt.toISOString(), customized: true };
  }

  async reset(): Promise<RecommendationOrder> {
    await this.prisma.effectRecommendation.deleteMany({ where: { id: ROW_ID } });
    return emptyOrder();
  }
}
