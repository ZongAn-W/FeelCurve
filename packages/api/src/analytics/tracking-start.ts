import type { Prisma } from "@prisma/client";
import { beijingDay } from "./time";

export const COLLECTION_START_SCOPE = "collection";
export const COLLECTION_START_METRIC = "startDay";
export const COLLECTION_LEGACY_METRIC = "legacyPresent";

type MetricDelegate = Pick<Prisma.TransactionClient["dailyMetric"], "findFirst" | "upsert" | "count">;
type MetricDb = { dailyMetric: MetricDelegate };
type MarkDb = MetricDb & {
  pageViewEvent: Pick<Prisma.TransactionClient["pageViewEvent"], "count">;
  usageEvent: Pick<Prisma.TransactionClient["usageEvent"], "count">;
  visitSession: Pick<Prisma.TransactionClient["visitSession"], "count">;
  visitorAttribution: Pick<Prisma.TransactionClient["visitorAttribution"], "count">;
  userAttribution: Pick<Prisma.TransactionClient["userAttribution"], "count">;
  mcpCallEvent: Pick<Prisma.TransactionClient["mcpCallEvent"], "count">;
  growthEvent: Pick<Prisma.TransactionClient["growthEvent"], "count">;
  accountEvent: Pick<Prisma.TransactionClient["accountEvent"], "count">;
};

export interface CollectionStart {
  day: number;
  source: "marker" | "archive";
}

// DailyMetric is never pruned, so one explicit row survives detail cleanup.
// The day itself is stored both as the partition key and as the value.
export async function markCollectionStart(db: MarkDb, day = beijingDay()): Promise<void> {
  const existing = await db.dailyMetric.findFirst({
    where: { scope: COLLECTION_START_SCOPE, metric: { in: [COLLECTION_START_METRIC, COLLECTION_LEGACY_METRIC] } },
    select: { day: true },
  });
  if (existing) return;
  // An upgraded database already containing earlier days must not receive a
  // fresh marker for today: that would falsely declare those days uncollected.
  const earlier = day - 1;
  const [pageviews, usage, sessions, visitors, signups, summaries, mcpCalls, growthEvents, accountEvents] = await Promise.all([
    db.pageViewEvent.count({ where: { day: { lte: earlier } } }),
    db.usageEvent.count({ where: { day: { lte: earlier } } }),
    db.visitSession.count({ where: { day: { lte: earlier } } }),
    db.visitorAttribution.count({ where: { firstDay: { lte: earlier } } }),
    db.userAttribution.count({ where: { signupDay: { lte: earlier } } }),
    db.dailyMetric.count({
      where: {
        day: { lte: earlier },
        NOT: { scope: COLLECTION_START_SCOPE, metric: COLLECTION_START_METRIC },
      },
    }),
    db.mcpCallEvent.count({ where: { day: { lte: earlier } } }),
    db.growthEvent.count({ where: { day: { lte: earlier } } }),
    db.accountEvent.count({ where: { day: { lte: earlier } } }),
  ]);
  if (pageviews + usage + sessions + visitors + signups + summaries + mcpCalls + growthEvents + accountEvents > 0) {
    // Remember the one-time upgrade detection so future writes do not repeat
    // the legacy scans on every event.
    await db.dailyMetric.upsert({
      where: {
        day_scope_dim1_dim2_dim3_dim4_metric: {
          day, scope: COLLECTION_START_SCOPE, dim1: "", dim2: "", dim3: "", dim4: "",
          metric: COLLECTION_LEGACY_METRIC,
        },
      },
      create: {
        day, scope: COLLECTION_START_SCOPE, dim1: "", dim2: "", dim3: "", dim4: "",
        metric: COLLECTION_LEGACY_METRIC, value: 1,
      },
      update: {},
    });
    return;
  }
  await db.dailyMetric.upsert({
    where: {
      day_scope_dim1_dim2_dim3_dim4_metric: {
        day, scope: COLLECTION_START_SCOPE, dim1: "", dim2: "", dim3: "", dim4: "", metric: COLLECTION_START_METRIC,
      },
    },
    create: {
      day, scope: COLLECTION_START_SCOPE, dim1: "", dim2: "", dim3: "", dim4: "",
      metric: COLLECTION_START_METRIC, value: day,
    },
    update: {},
  });
}

// A marker is the only trustworthy statement that a brand-new database had
// no traffic before its first write. For an upgraded database, completed
// historical summaries older than the detail window are the only acceptable
// legacy evidence; the oldest retained detail row alone proves nothing about
// visits that may have existed earlier.
export async function collectionStart(
  db: MetricDb,
  today = beijingDay(),
): Promise<CollectionStart | null> {
  const [marker, archived] = await Promise.all([
    db.dailyMetric.findFirst({
      where: { scope: COLLECTION_START_SCOPE, metric: COLLECTION_START_METRIC },
      orderBy: { day: "asc" },
      select: { day: true },
    }),
    db.dailyMetric.findFirst({
      where: {
        day: { lt: today - 89 },
        scope: { in: [
          "traffic", "landing", "usage", "signup", "event", "account",
          "copyVisitors", "signupVisitors", "activation", "retention", "campaign",
        ] },
        value: { gt: 0 },
      },
      orderBy: { day: "asc" },
      select: { day: true },
    }),
  ]);
  if (marker && archived) {
    return archived.day < marker.day
      ? { day: archived.day, source: "archive" }
      : { day: marker.day, source: "marker" };
  }
  if (marker) return { day: marker.day, source: "marker" };
  if (archived) return { day: archived.day, source: "archive" };
  return null;
}
