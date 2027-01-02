-- Roll back 20270102_effect_origin.sql only after the previous API build is
-- restored. Content-addressed files and the package archive directory are
-- intentionally left in place and are regenerated from archives if needed.
DROP INDEX IF EXISTS "CatalogPackage_slug_createdAt_idx";

ALTER TABLE "CatalogPackage" DROP COLUMN "coverStatus";
ALTER TABLE "CatalogPackage" DROP COLUMN "coverDigest";
ALTER TABLE "CatalogPackage" DROP COLUMN "cssBytes";
ALTER TABLE "CatalogPackage" DROP COLUMN "jsBytes";
ALTER TABLE "CatalogPackage" DROP COLUMN "cssDigest";
ALTER TABLE "CatalogPackage" DROP COLUMN "jsDigest";
ALTER TABLE "CatalogPackage" DROP COLUMN "runtimeVersion";
ALTER TABLE "CatalogPackage" DROP COLUMN "origin";

ALTER TABLE "CatalogItem" DROP COLUMN "origin";
