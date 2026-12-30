-- Optional search result counts and declared MCP client versions.
-- Both fields may be NULL for older events and for calls that do not report them.
ALTER TABLE "McpCallEvent" ADD COLUMN "resultCount" INTEGER;
ALTER TABLE "McpCallEvent" ADD COLUMN "clientVersion" TEXT;
