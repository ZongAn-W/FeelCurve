-- M2 public identity, visibility, unlisted sharing, remix provenance and
-- basic community moderation. Add-only: M1 rows stay private until the owner
-- explicitly publishes a profile or a work.
ALTER TABLE "Work" ADD COLUMN "moderation" TEXT NOT NULL DEFAULT 'ok';
ALTER TABLE "Work" ADD COLUMN "moderationReason" TEXT;
ALTER TABLE "Work" ADD COLUMN "moderationAt" DATETIME;
ALTER TABLE "Work" ADD COLUMN "moderationBy" TEXT;
ALTER TABLE "Work" ADD COLUMN "firstPublishedAt" DATETIME;
ALTER TABLE "WorkVersion" ADD COLUMN "sourceLicenseRef" TEXT;

CREATE INDEX IF NOT EXISTS "Work_kind_visibility_moderation_firstPublishedAt_id_idx"
  ON "Work"("kind", "visibility", "moderation", "firstPublishedAt", "id");

CREATE TABLE IF NOT EXISTS "CreatorProfile" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "handle" TEXT NOT NULL,
  "displayName" TEXT,
  "bio" TEXT NOT NULL DEFAULT '',
  "avatarRef" TEXT,
  "coverKey" TEXT NOT NULL DEFAULT 'none',
  "githubUrl" TEXT,
  "websiteUrl" TEXT,
  "status" TEXT NOT NULL DEFAULT 'active',
  "revision" INTEGER NOT NULL DEFAULT 1,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  "closedAt" DATETIME,
  CONSTRAINT "CreatorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "Distribution" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "workId" TEXT NOT NULL,
  "versionId" TEXT NOT NULL,
  "channel" TEXT NOT NULL DEFAULT 'public',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "publishedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" DATETIME,
  "createdBy" TEXT,
  CONSTRAINT "Distribution_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Distribution_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "WorkVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "ShareGrant" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "workId" TEXT NOT NULL,
  "versionId" TEXT NOT NULL,
  "createdBy" TEXT NOT NULL,
  "tokenDigest" TEXT NOT NULL,
  "expiresAt" DATETIME NOT NULL,
  "revokedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lastResolvedAt" DATETIME,
  CONSTRAINT "ShareGrant_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ShareGrant_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "WorkVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "ShareEntry" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "shareId" TEXT NOT NULL,
  "entryKey" TEXT NOT NULL,
  "approvedVersionId" TEXT,
  "revokedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ShareEntry_shareId_fkey" FOREIGN KEY ("shareId") REFERENCES "ShareGrant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "Report" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "receiptNo" TEXT NOT NULL,
  "reporterId" TEXT NOT NULL,
  "workId" TEXT NOT NULL,
  "versionId" TEXT,
  "category" TEXT NOT NULL,
  "details" TEXT NOT NULL DEFAULT '',
  "status" TEXT NOT NULL DEFAULT 'open',
  "resolution" TEXT,
  "resolvedAt" DATETIME,
  "resolvedBy" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Report_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "Report_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "WorkAppeal" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "workId" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "resolutionNote" TEXT,
  "resolvedAt" DATETIME,
  "resolvedBy" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WorkAppeal_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "WorkAppeal_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "ModerationLog" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "workId" TEXT NOT NULL,
  "versionId" TEXT,
  "action" TEXT NOT NULL,
  "reason" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "reportId" TEXT,
  "details" TEXT NOT NULL DEFAULT '{}',
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ModerationLog_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "CreatorProfile_userId_key" ON "CreatorProfile"("userId");
CREATE UNIQUE INDEX IF NOT EXISTS "CreatorProfile_handle_key" ON "CreatorProfile"("handle");
CREATE INDEX IF NOT EXISTS "CreatorProfile_status_handle_idx" ON "CreatorProfile"("status", "handle");
CREATE INDEX IF NOT EXISTS "Distribution_workId_active_publishedAt_idx" ON "Distribution"("workId", "active", "publishedAt");
CREATE INDEX IF NOT EXISTS "Distribution_versionId_idx" ON "Distribution"("versionId");
CREATE UNIQUE INDEX IF NOT EXISTS "ShareGrant_tokenDigest_key" ON "ShareGrant"("tokenDigest");
CREATE INDEX IF NOT EXISTS "ShareGrant_workId_revokedAt_idx" ON "ShareGrant"("workId", "revokedAt");
CREATE INDEX IF NOT EXISTS "ShareGrant_versionId_idx" ON "ShareGrant"("versionId");
CREATE UNIQUE INDEX IF NOT EXISTS "ShareEntry_shareId_entryKey_key" ON "ShareEntry"("shareId", "entryKey");
CREATE UNIQUE INDEX IF NOT EXISTS "Report_receiptNo_key" ON "Report"("receiptNo");
CREATE INDEX IF NOT EXISTS "Report_status_createdAt_id_idx" ON "Report"("status", "createdAt", "id");
CREATE INDEX IF NOT EXISTS "Report_workId_idx" ON "Report"("workId");
CREATE INDEX IF NOT EXISTS "WorkAppeal_status_createdAt_id_idx" ON "WorkAppeal"("status", "createdAt", "id");
CREATE INDEX IF NOT EXISTS "WorkAppeal_workId_status_idx" ON "WorkAppeal"("workId", "status");
CREATE INDEX IF NOT EXISTS "ModerationLog_workId_createdAt_idx" ON "ModerationLog"("workId", "createdAt");
CREATE INDEX IF NOT EXISTS "ModerationLog_createdAt_id_idx" ON "ModerationLog"("createdAt", "id");
