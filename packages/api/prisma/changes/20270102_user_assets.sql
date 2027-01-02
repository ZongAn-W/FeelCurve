-- M1 private assets. Add-only migration: existing users, favorites, likes,
-- catalog rows and legacy Effect rows are left untouched.
CREATE TABLE IF NOT EXISTS "Work" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "visibility" TEXT NOT NULL DEFAULT 'private',
    "revision" INTEGER NOT NULL DEFAULT 1,
    "draftVersionId" TEXT,
    "publishedVersionId" TEXT,
    "deletedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Work_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "WorkVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "tags" TEXT NOT NULL DEFAULT '[]',
    "licenseRef" TEXT,
    "sourceVersionId" TEXT,
    "rootRef" TEXT,
    "changeNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WorkVersion_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "PresetSettings" (
    "versionId" TEXT NOT NULL PRIMARY KEY,
    "targetKind" TEXT NOT NULL DEFAULT 'catalog',
    "catalogSlug" TEXT NOT NULL,
    "specRef" TEXT NOT NULL,
    "runtimeRef" TEXT,
    "params" TEXT NOT NULL,
    "stack" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "promptLang" TEXT NOT NULL,
    CONSTRAINT "PresetSettings_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "WorkVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "CollectionEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "collectionVersionId" TEXT NOT NULL,
    "entryKey" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "targetKind" TEXT NOT NULL,
    "catalogSlug" TEXT,
    "targetWorkId" TEXT,
    "targetPresetVersionId" TEXT,
    "targetVersionRef" TEXT,
    "targetKey" TEXT NOT NULL,
    "targetTitle" TEXT,
    "scene" TEXT NOT NULL DEFAULT '',
    "settingsSnapshot" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CollectionEntry_collectionVersionId_fkey" FOREIGN KEY ("collectionVersionId") REFERENCES "WorkVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CollectionEntry_targetWorkId_fkey" FOREIGN KEY ("targetWorkId") REFERENCES "Work"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "CollectionEntry_targetPresetVersionId_fkey" FOREIGN KEY ("targetPresetVersionId") REFERENCES "WorkVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "PrivateNote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL,
    "workId" TEXT NOT NULL,
    "entryKey" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PrivateNote_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PrivateNote_workId_fkey" FOREIGN KEY ("workId") REFERENCES "Work"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS "AssetIdempotency" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL,
    "responseJson" TEXT NOT NULL,
    "resourceId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" DATETIME NOT NULL,
    CONSTRAINT "AssetIdempotency_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "WorkVersion_workId_number_key" ON "WorkVersion"("workId", "number");
CREATE INDEX IF NOT EXISTS "WorkVersion_workId_number_idx" ON "WorkVersion"("workId", "number");
CREATE INDEX IF NOT EXISTS "Work_ownerId_kind_updatedAt_id_idx" ON "Work"("ownerId", "kind", "updatedAt", "id");
CREATE INDEX IF NOT EXISTS "Work_ownerId_updatedAt_id_idx" ON "Work"("ownerId", "updatedAt", "id");
CREATE INDEX IF NOT EXISTS "Work_kind_visibility_updatedAt_id_idx" ON "Work"("kind", "visibility", "updatedAt", "id");
CREATE INDEX IF NOT EXISTS "PresetSettings_catalogSlug_idx" ON "PresetSettings"("catalogSlug");
CREATE UNIQUE INDEX IF NOT EXISTS "CollectionEntry_collectionVersionId_entryKey_key" ON "CollectionEntry"("collectionVersionId", "entryKey");
CREATE UNIQUE INDEX IF NOT EXISTS "CollectionEntry_collectionVersionId_targetKey_key" ON "CollectionEntry"("collectionVersionId", "targetKey");
CREATE UNIQUE INDEX IF NOT EXISTS "CollectionEntry_collectionVersionId_position_key" ON "CollectionEntry"("collectionVersionId", "position");
CREATE INDEX IF NOT EXISTS "CollectionEntry_targetWorkId_idx" ON "CollectionEntry"("targetWorkId");
CREATE INDEX IF NOT EXISTS "CollectionEntry_targetPresetVersionId_idx" ON "CollectionEntry"("targetPresetVersionId");
CREATE INDEX IF NOT EXISTS "CollectionEntry_catalogSlug_idx" ON "CollectionEntry"("catalogSlug");
CREATE UNIQUE INDEX IF NOT EXISTS "PrivateNote_ownerId_workId_entryKey_key" ON "PrivateNote"("ownerId", "workId", "entryKey");
CREATE INDEX IF NOT EXISTS "PrivateNote_workId_idx" ON "PrivateNote"("workId");
CREATE UNIQUE INDEX IF NOT EXISTS "AssetIdempotency_userId_action_key_key" ON "AssetIdempotency"("userId", "action", "key");
CREATE INDEX IF NOT EXISTS "AssetIdempotency_expiresAt_idx" ON "AssetIdempotency"("expiresAt");
