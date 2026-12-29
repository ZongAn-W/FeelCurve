-- Rolling five-minute dedupe for web copies and MCP prompt retrievals.
-- Additive: PromptCopyDay and existing totals stay untouched for history and rollback.
CREATE TABLE "PromptCopyWindow" (
    "marker" TEXT NOT NULL PRIMARY KEY,
    "claimedAt" DATETIME NOT NULL,
    "unclaimed" BOOLEAN NOT NULL DEFAULT false
);
CREATE INDEX "PromptCopyWindow_claimedAt_idx" ON "PromptCopyWindow"("claimedAt");
