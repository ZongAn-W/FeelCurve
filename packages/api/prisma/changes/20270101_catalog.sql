

-- CreateTable
CREATE TABLE IF NOT EXISTS "CatalogItem" (
    "number" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "builtin" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "revision" INTEGER NOT NULL DEFAULT 1,
    "published" TEXT,
    "draft" TEXT,
    "custom" BOOLEAN NOT NULL DEFAULT false,
    "rating" TEXT,
    "ratingRev" INTEGER NOT NULL DEFAULT 0,
    "reviewedAt" DATETIME,
    "firstLive" DATETIME,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "CatalogEvent" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "slug" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "payload" TEXT NOT NULL,
    "batch" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "CatalogPackage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "CatalogLayout" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "featured" TEXT NOT NULL,
    "revision" INTEGER NOT NULL DEFAULT 1
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "CatalogItem_slug_key" ON "CatalogItem"("slug");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CatalogEvent_slug_id_idx" ON "CatalogEvent"("slug", "id");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "CatalogEvent_batch_idx" ON "CatalogEvent"("batch");