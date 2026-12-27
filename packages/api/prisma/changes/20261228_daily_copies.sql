-- Historical copies have no identity. Preserve raw totals without guessing unique users.
ALTER TABLE "PromptCopy" ADD COLUMN "effectiveCount" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "PromptCopyDay" (
    "day" INTEGER NOT NULL,
    "marker" TEXT NOT NULL,
    "unclaimed" BOOLEAN NOT NULL DEFAULT false,
    PRIMARY KEY ("day", "marker")
);
