-- Growth attribution, account timeline, interaction events, and long-lived daily aggregates.
ALTER TABLE "UsageEvent" ADD COLUMN "visitorMarker" TEXT;
ALTER TABLE "UsageEvent" ADD COLUMN "sessionMarker" TEXT;
ALTER TABLE "UsageEvent" ADD COLUMN "userMarker" TEXT;
ALTER TABLE "UsageEvent" ADD COLUMN "pagePath" TEXT;
ALTER TABLE "UsageEvent" ADD COLUMN "pageType" TEXT;
ALTER TABLE "UsageEvent" ADD COLUMN "locale" TEXT;
ALTER TABLE "UsageEvent" ADD COLUMN "viewportClass" TEXT;
CREATE INDEX "UsageEvent_visitorMarker_day_idx" ON "UsageEvent"("visitorMarker", "day");
CREATE INDEX "UsageEvent_sessionMarker_day_idx" ON "UsageEvent"("sessionMarker", "day");
CREATE INDEX "UsageEvent_userMarker_day_idx" ON "UsageEvent"("userMarker", "day");
CREATE INDEX "UsageEvent_pagePath_day_idx" ON "UsageEvent"("pagePath", "day");
ALTER TABLE "PageViewEvent" ADD COLUMN "isNewVisitor" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PageViewEvent" ADD COLUMN "locale" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "viewportClass" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "userMarker" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "firstChannel" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "utmSource" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "utmMedium" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "utmCampaign" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "clickIdType" TEXT;
ALTER TABLE "PageViewEvent" ADD COLUMN "firstLandingPath" TEXT;
CREATE INDEX "PageViewEvent_firstChannel_day_idx" ON "PageViewEvent"("firstChannel", "day");
CREATE INDEX "PageViewEvent_utmCampaign_day_idx" ON "PageViewEvent"("utmCampaign", "day");
CREATE INDEX "PageViewEvent_userMarker_day_idx" ON "PageViewEvent"("userMarker", "day");
ALTER TABLE "VisitSession" ADD COLUMN "isNewVisitor" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "VisitSession" ADD COLUMN "locale" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "viewportClass" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "userMarker" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "firstChannel" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "utmSource" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "utmMedium" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "utmCampaign" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "clickIdType" TEXT;
ALTER TABLE "VisitSession" ADD COLUMN "firstLandingPath" TEXT;
CREATE INDEX "VisitSession_firstChannel_day_idx" ON "VisitSession"("firstChannel", "day");
CREATE TABLE "VisitorAttribution" (
  "visitorMarker" TEXT NOT NULL PRIMARY KEY,
  "firstSeenAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "firstDay" INTEGER NOT NULL,
  "firstPath" TEXT NOT NULL,
  "landingPageType" TEXT,
  "effectSlug" TEXT,
  "sourceChannel" TEXT NOT NULL,
  "referrerDomain" TEXT,
  "utmSource" TEXT,
  "utmMedium" TEXT,
  "utmCampaign" TEXT,
  "clickIdType" TEXT,
  "locale" TEXT,
  "viewportClass" TEXT,
  "deviceType" TEXT,
  "browser" TEXT,
  "os" TEXT,
  "country" TEXT,
  "region" TEXT,
  "city" TEXT
);
CREATE INDEX "VisitorAttribution_firstDay_idx" ON "VisitorAttribution"("firstDay");
CREATE INDEX "VisitorAttribution_sourceChannel_firstDay_idx" ON "VisitorAttribution"("sourceChannel", "firstDay");
CREATE INDEX "VisitorAttribution_utmCampaign_firstDay_idx" ON "VisitorAttribution"("utmCampaign", "firstDay");
CREATE TABLE "UserAttribution" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userMarker" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "signupDay" INTEGER NOT NULL,
  "cohortWeek" INTEGER NOT NULL,
  "registerMethod" TEXT NOT NULL,
  "visitorMarker" TEXT,
  "sessionMarker" TEXT,
  "sourceChannel" TEXT NOT NULL,
  "referrerDomain" TEXT,
  "utmSource" TEXT,
  "utmMedium" TEXT,
  "utmCampaign" TEXT,
  "clickIdType" TEXT,
  "landingPath" TEXT,
  "firstSeenAt" DATETIME,
  "locale" TEXT,
  "viewportClass" TEXT,
  "deviceType" TEXT,
  "browser" TEXT,
  "os" TEXT,
  "country" TEXT,
  "region" TEXT,
  "city" TEXT
);
CREATE UNIQUE INDEX "UserAttribution_userMarker_key" ON "UserAttribution"("userMarker");
CREATE INDEX "UserAttribution_signupDay_idx" ON "UserAttribution"("signupDay");
CREATE INDEX "UserAttribution_cohortWeek_idx" ON "UserAttribution"("cohortWeek");
CREATE INDEX "UserAttribution_sourceChannel_signupDay_idx" ON "UserAttribution"("sourceChannel", "signupDay");
CREATE INDEX "UserAttribution_registerMethod_signupDay_idx" ON "UserAttribution"("registerMethod", "signupDay");
CREATE TABLE "AccountEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "day" INTEGER NOT NULL,
  "action" TEXT NOT NULL,
  "method" TEXT NOT NULL,
  "success" BOOLEAN NOT NULL DEFAULT true,
  "failureReason" TEXT,
  "userMarker" TEXT,
  "visitorMarker" TEXT,
  "sessionMarker" TEXT,
  "sourceChannel" TEXT,
  "utmSource" TEXT,
  "utmMedium" TEXT,
  "utmCampaign" TEXT,
  "locale" TEXT
);
CREATE INDEX "AccountEvent_occurredAt_idx" ON "AccountEvent"("occurredAt");
CREATE INDEX "AccountEvent_action_day_idx" ON "AccountEvent"("action", "day");
CREATE INDEX "AccountEvent_userMarker_day_idx" ON "AccountEvent"("userMarker", "day");
CREATE INDEX "AccountEvent_day_idx" ON "AccountEvent"("day");
CREATE TABLE "GrowthEvent" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "day" INTEGER NOT NULL,
  "name" TEXT NOT NULL,
  "visitorMarker" TEXT,
  "sessionMarker" TEXT,
  "userMarker" TEXT,
  "pagePath" TEXT,
  "slug" TEXT,
  "target" TEXT,
  "surface" TEXT,
  "method" TEXT,
  "resultCount" INTEGER,
  "position" INTEGER,
  "locale" TEXT,
  "eventId" TEXT NOT NULL
);
CREATE UNIQUE INDEX "GrowthEvent_eventId_key" ON "GrowthEvent"("eventId");
CREATE INDEX "GrowthEvent_occurredAt_idx" ON "GrowthEvent"("occurredAt");
CREATE INDEX "GrowthEvent_name_day_idx" ON "GrowthEvent"("name", "day");
CREATE INDEX "GrowthEvent_visitorMarker_day_idx" ON "GrowthEvent"("visitorMarker", "day");
CREATE INDEX "GrowthEvent_sessionMarker_day_idx" ON "GrowthEvent"("sessionMarker", "day");
CREATE INDEX "GrowthEvent_userMarker_day_idx" ON "GrowthEvent"("userMarker", "day");
CREATE INDEX "GrowthEvent_slug_day_idx" ON "GrowthEvent"("slug", "day");
CREATE INDEX "GrowthEvent_day_idx" ON "GrowthEvent"("day");
CREATE TABLE "DailyMetric" (
  "day" INTEGER NOT NULL,
  "scope" TEXT NOT NULL,
  "dim1" TEXT NOT NULL DEFAULT '',
  "dim2" TEXT NOT NULL DEFAULT '',
  "dim3" TEXT NOT NULL DEFAULT '',
  "dim4" TEXT NOT NULL DEFAULT '',
  "metric" TEXT NOT NULL,
  "value" REAL NOT NULL,
  "updatedAt" DATETIME NOT NULL,
  PRIMARY KEY ("day", "scope", "dim1", "dim2", "dim3", "dim4", "metric")
);
CREATE INDEX "DailyMetric_scope_day_idx" ON "DailyMetric"("scope", "day");
CREATE INDEX "DailyMetric_day_idx" ON "DailyMetric"("day");
