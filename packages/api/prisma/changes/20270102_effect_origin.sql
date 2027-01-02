-- Backward-compatible origin and immutable public artifact metadata.
-- Apply once, before deploying code that selects these columns.
ALTER TABLE "CatalogItem" ADD COLUMN "origin" TEXT NOT NULL DEFAULT 'user';
UPDATE "CatalogItem" SET "origin" = 'official' WHERE "builtin" = 1;

ALTER TABLE "CatalogPackage" ADD COLUMN "origin" TEXT NOT NULL DEFAULT 'user';
UPDATE "CatalogPackage" SET "origin" = 'official' WHERE "actor" = 'catalog-migration';
ALTER TABLE "CatalogPackage" ADD COLUMN "runtimeVersion" TEXT NOT NULL DEFAULT 'legacy-1';
ALTER TABLE "CatalogPackage" ADD COLUMN "jsDigest" TEXT;
ALTER TABLE "CatalogPackage" ADD COLUMN "cssDigest" TEXT;
ALTER TABLE "CatalogPackage" ADD COLUMN "jsBytes" INTEGER;
ALTER TABLE "CatalogPackage" ADD COLUMN "cssBytes" INTEGER;
ALTER TABLE "CatalogPackage" ADD COLUMN "coverDigest" TEXT;
ALTER TABLE "CatalogPackage" ADD COLUMN "coverStatus" TEXT NOT NULL DEFAULT 'none';

CREATE INDEX IF NOT EXISTS "CatalogPackage_slug_createdAt_idx" ON "CatalogPackage"("slug", "createdAt");
