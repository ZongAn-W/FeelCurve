CREATE TABLE IF NOT EXISTS "McpPromptUse" (
  "slug" TEXT NOT NULL,
  "stack" TEXT NOT NULL,
  "variant" TEXT NOT NULL,
  "lang" TEXT NOT NULL,
  "client" TEXT NOT NULL,
  "count" INTEGER NOT NULL DEFAULT 0,
  "effectiveCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL,
  PRIMARY KEY ("slug", "stack", "variant", "lang", "client")
);
