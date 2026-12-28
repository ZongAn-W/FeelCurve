-- FeelCurve admin dashboard + first-party analytics (additive, 2026-12-28).
-- Safe on existing data: only adds columns and new tables. No rows are rewritten or deleted.
-- Rollback: stop API, restore the SQLite online backup taken before this migration, then deploy the previous API release.

ALTER TABLE "User" ADD COLUMN "isAdmin" BOOLEAN NOT NULL DEFAULT 0;
ALTER TABLE "User" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "User" ADD COLUMN "lastLoginAt" DATETIME;

CREATE TABLE "UsageEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "day" INTEGER NOT NULL,
  "slug" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "surface" TEXT,
  "client" TEXT,
  "stack" TEXT NOT NULL,
  "variant" TEXT NOT NULL,
  "lang" TEXT NOT NULL,
  "country" TEXT,
  "region" TEXT,
  "city" TEXT,
  "deviceType" TEXT,
  "browser" TEXT,
  "os" TEXT,
  "authenticated" BOOLEAN NOT NULL DEFAULT 0,
  "effective" BOOLEAN NOT NULL DEFAULT 0,
  "dedupReason" TEXT NOT NULL,
  "eventId" TEXT NOT NULL,
  "actorMarker" TEXT
);
CREATE UNIQUE INDEX "UsageEvent_eventId_key" ON "UsageEvent"("eventId");
CREATE INDEX "UsageEvent_occurredAt_idx" ON "UsageEvent"("occurredAt");
CREATE INDEX "UsageEvent_slug_occurredAt_idx" ON "UsageEvent"("slug", "occurredAt");
CREATE INDEX "UsageEvent_day_source_idx" ON "UsageEvent"("day", "source");
CREATE INDEX "UsageEvent_effective_day_idx" ON "UsageEvent"("effective", "day");
CREATE INDEX "UsageEvent_country_day_idx" ON "UsageEvent"("country", "day");
CREATE INDEX "UsageEvent_region_day_idx" ON "UsageEvent"("region", "day");
CREATE INDEX "UsageEvent_client_day_idx" ON "UsageEvent"("client", "day");

CREATE TABLE "PageViewEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "day" INTEGER NOT NULL,
  "pagePath" TEXT NOT NULL,
  "pageType" TEXT NOT NULL,
  "effectSlug" TEXT,
  "visitorMarker" TEXT NOT NULL,
  "sessionId" TEXT NOT NULL,
  "prevPath" TEXT,
  "referrerDomain" TEXT,
  "sourceChannel" TEXT NOT NULL,
  "country" TEXT,
  "region" TEXT,
  "city" TEXT,
  "browser" TEXT,
  "os" TEXT,
  "deviceType" TEXT,
  "eventId" TEXT NOT NULL,
  "engagedMs" INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX "PageViewEvent_eventId_key" ON "PageViewEvent"("eventId");
CREATE INDEX "PageViewEvent_occurredAt_idx" ON "PageViewEvent"("occurredAt");
CREATE INDEX "PageViewEvent_pagePath_occurredAt_idx" ON "PageViewEvent"("pagePath", "occurredAt");
CREATE INDEX "PageViewEvent_pagePath_day_idx" ON "PageViewEvent"("pagePath", "day");
CREATE INDEX "PageViewEvent_day_idx" ON "PageViewEvent"("day");
CREATE INDEX "PageViewEvent_visitorMarker_day_idx" ON "PageViewEvent"("visitorMarker", "day");
CREATE INDEX "PageViewEvent_sessionId_idx" ON "PageViewEvent"("sessionId");
CREATE INDEX "PageViewEvent_effectSlug_day_idx" ON "PageViewEvent"("effectSlug", "day");
CREATE INDEX "PageViewEvent_country_day_idx" ON "PageViewEvent"("country", "day");
CREATE INDEX "PageViewEvent_region_day_idx" ON "PageViewEvent"("region", "day");

CREATE TABLE "VisitSession" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastActivityAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "day" INTEGER NOT NULL,
  "visitorMarker" TEXT NOT NULL,
  "sessionMarker" TEXT NOT NULL,
  "entryPath" TEXT NOT NULL,
  "exitPath" TEXT NOT NULL,
  "pageViews" INTEGER NOT NULL DEFAULT 0,
  "engagedMs" INTEGER NOT NULL DEFAULT 0,
  "referrerDomain" TEXT,
  "sourceChannel" TEXT,
  "country" TEXT,
  "region" TEXT,
  "city" TEXT,
  "browser" TEXT,
  "os" TEXT,
  "deviceType" TEXT
);
CREATE INDEX "VisitSession_lastActivityAt_idx" ON "VisitSession"("lastActivityAt");
CREATE INDEX "VisitSession_visitorMarker_idx" ON "VisitSession"("visitorMarker");
CREATE INDEX "VisitSession_sessionMarker_lastActivityAt_idx" ON "VisitSession"("sessionMarker", "lastActivityAt");
CREATE INDEX "VisitSession_startedAt_idx" ON "VisitSession"("startedAt");
CREATE INDEX "VisitSession_entryPath_startedAt_idx" ON "VisitSession"("entryPath", "startedAt");
CREATE INDEX "VisitSession_exitPath_startedAt_idx" ON "VisitSession"("exitPath", "startedAt");
CREATE INDEX "VisitSession_day_idx" ON "VisitSession"("day");

CREATE TABLE "McpCallEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "day" INTEGER NOT NULL,
  "tool" TEXT NOT NULL,
  "client" TEXT NOT NULL,
  "success" BOOLEAN NOT NULL,
  "errorCategory" TEXT,
  "durationMs" INTEGER,
  "slug" TEXT,
  "stack" TEXT,
  "variant" TEXT,
  "lang" TEXT,
  "country" TEXT,
  "region" TEXT,
  "city" TEXT
);
CREATE INDEX "McpCallEvent_occurredAt_idx" ON "McpCallEvent"("occurredAt");
CREATE INDEX "McpCallEvent_tool_day_idx" ON "McpCallEvent"("tool", "day");
CREATE INDEX "McpCallEvent_client_day_idx" ON "McpCallEvent"("client", "day");
CREATE INDEX "McpCallEvent_success_day_idx" ON "McpCallEvent"("success", "day");
