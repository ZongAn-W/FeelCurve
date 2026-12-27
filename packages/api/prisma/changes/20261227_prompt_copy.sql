-- Additive change for existing SQLite installations managed by prisma db push.
CREATE TABLE "PromptCopy" (
    "slug" TEXT NOT NULL,
    "stack" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "lang" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    PRIMARY KEY ("slug", "stack", "variant", "lang")
);
