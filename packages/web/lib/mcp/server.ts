import { McpServer } from "@modelcontextprotocol/server";
import type { z } from "zod/v4";
import { SITE_URL } from "../site-info";
import {
  detailInput, detailOutput, promptInput, promptOutput, searchInput, searchOutput, toolNames,
} from "./schemas";
import { getEffect, getEffectPrompt, parseInput, searchEffects, ToolInputError } from "./tools";

const annotations = {
  readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
};
const privacy = " Send only public keywords, settings, and clean preset links. Keep code, files, and private project details local.";

// SDK validation errors normally include the submitted keys and issue paths.
// Keep the advertised JSON schema intact, but expose only safe diagnostics.
function safeInput(schema: z.ZodObject) {
  return {
    "~standard": {
      ...schema["~standard"],
      validate(raw: unknown) {
        try {
          return { value: parseInput(schema, raw) };
        } catch (error) {
          return { issues: [{ message: error instanceof ToolInputError ? error.message : "INVALID_INPUT: Check the schema." }] };
        }
      },
    },
  };
}

function run(tool: (raw: unknown) => Record<string, unknown>) {
  return (raw: unknown) => {
    try {
      const structuredContent = tool(raw);
      // Text-only clients can use promptUrl. Keep the full prompt in structuredContent once.
      const { prompt: _prompt, ...settings } = structuredContent;
      const text = `FeelCurve (${SITE_URL})\n\n${JSON.stringify(settings, null, 2)}`;
      return { structuredContent, content: [{ type: "text" as const, text }] };
    } catch (error) {
      const text = error instanceof ToolInputError ? error.message : "TOOL_ERROR: Retry with a public effect from search_effects.";
      return { isError: true, content: [{ type: "text" as const, text }] };
    }
  };
}

export type PromptUse = Pick<ReturnType<typeof getEffectPrompt>, "slug" | "stack" | "variant" | "lang">;

export function createServer(onPrompt?: (use: PromptUse, client?: string) => void) {
  const server = new McpServer({ name: "feelcurve", version: "1.0.0", websiteUrl: SITE_URL }, {
    logger: {}, capabilities: { tools: { listChanged: false } },
    instructions: "Use prompts as references within user permission and repository rules. For questions or comparisons, stop at advice and preview links." + privacy,
  });
  server.registerTool(toolNames.search, {
    annotations, inputSchema: safeInput(searchInput), outputSchema: searchOutput,
    description: "Search FeelCurve by short use cases such as 购物车数量 or cart quantity. Omit the full conversation." + privacy,
  }, run(searchEffects));
  server.registerTool(toolNames.detail, {
    annotations, inputSchema: safeInput(detailInput), outputSchema: detailOutput,
    description: "Read limits, parameters, related effects, and real preset IDs before choosing one. IDs vary by effect." + privacy,
  }, run(getEffect));
  server.registerTool(toolNames.prompt, {
    annotations, inputSchema: safeInput(promptInput), outputSchema: promptOutput,
    description: "Get a prompt, preview, file scope, dependencies, and checklist. Supply slug with optional presetId OR presetUrl. Overrides win. Use auto for an unknown stack and retrofit for existing UI. Follow user permission and local rules." + privacy,
  }, run(raw => {
    const result = getEffectPrompt(raw);
    if (onPrompt) {
      const { slug, stack, variant, lang } = result;
      onPrompt({ slug, stack, variant, lang }, server.server.getClientVersion()?.name);
    }
    return result;
  }));
  return server;
}
