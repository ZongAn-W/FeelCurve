import { McpServer } from "@modelcontextprotocol/server";
import type { z } from "zod/v4";
import { SITE_URL } from "../site-info";
import {
  detailInput, detailOutput, promptInput, promptOutput, searchInput, searchOutput, toolNames,
} from "./schemas";
import { catalogTools, getEffectPrompt, parseInput, ToolInputError } from "./tools";
import { livePromptModules } from "@/content/effects/prompt-modules";

const annotations = {
  readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false,
};
const privacy = " Send only public keywords, settings, and clean preset links. Keep code, files, and private project details local.";

export type McpTelemetryEvent = {
  tool: string;
  success: boolean;
  errorCategory?: "invalid_input" | "not_found" | "internal";
  durationMs: number;
  slug?: string;
  stack?: string;
  variant?: string;
  lang?: string;
  resultCount?: number;
};
export type OnMcpCall = (event: McpTelemetryEvent, client?: string, clientVersion?: string) => void;


const STACKS = new Set(["auto", "react", "vanilla", "gsap", "vue"]);
const VARIANTS = new Set(["full", "compact", "retrofit"]);
const LANGS = new Set(["zh", "en"]);

// Only whitelisted dimensions from the request arguments are read; no free text is kept.
function metadata(raw: unknown, live: Set<string>) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const value = raw as Record<string, unknown>;
  const meta: Partial<McpTelemetryEvent> = {};
  if (typeof value.slug === "string" && live.has(value.slug)) meta.slug = value.slug;
  if (typeof value.stack === "string" && STACKS.has(value.stack)) meta.stack = value.stack;
  if (typeof value.variant === "string" && VARIANTS.has(value.variant)) meta.variant = value.variant;
  if (typeof value.lang === "string" && LANGS.has(value.lang)) meta.lang = value.lang;
  return meta;
}

function categorize(error: unknown): McpTelemetryEvent["errorCategory"] {
  if (error instanceof ToolInputError) {
    return error.message.startsWith("UNKNOWN_EFFECT") ? "not_found" : "invalid_input";
  }
  return "internal";
}

// SDK validation errors normally include the submitted keys and issue paths.
// Keep the advertised JSON schema intact, but expose only safe diagnostics.
function safeInput(schema: z.ZodObject, onInvalid: (raw: unknown) => void) {
  return {
    "~standard": {
      ...schema["~standard"],
      validate(raw: unknown) {
        try {
          return { value: parseInput(schema, raw) };
        } catch (error) {
          onInvalid(raw);
          return { issues: [{ message: error instanceof ToolInputError ? error.message : "INVALID_INPUT: Check the schema." }] };
        }
      },
    },
  };
}

function run(live: Set<string>, toolName: string, tool: (raw: unknown) => Record<string, unknown>, onCall?: OnMcpCall) {
  return (raw: unknown) => {
    const started = Date.now();
    try {
      const structuredContent = tool(raw);
      if (onCall) {
        const event: McpTelemetryEvent = { tool: toolName, success: true, durationMs: Date.now() - started, ...metadata(structuredContent,live) };
        const total = structuredContent.total;
        if (toolName === toolNames.search && typeof total === "number" && Number.isInteger(total) && total >= 0) {
          event.resultCount = total;
        }
        onCall(event);
      }
      // Text-only clients can use promptUrl. Keep the full prompt in structuredContent once.
      const { prompt: _prompt, ...settings } = structuredContent;
      const text = "FeelCurve (" + SITE_URL + ")\n\n" + JSON.stringify(settings, null, 2);
      return { structuredContent, content: [{ type: "text" as const, text }] };
    } catch (error) {
      if (onCall) {
        onCall({
          tool: toolName, success: false, errorCategory: categorize(error),
          durationMs: Date.now() - started, ...metadata(raw,live),
        });
      }
      const text = error instanceof ToolInputError ? error.message : "TOOL_ERROR: Retry with a public effect from search_effects.";
      return { isError: true, content: [{ type: "text" as const, text }] };
    }
  };
}

export type PromptUse = Pick<ReturnType<typeof getEffectPrompt>, "slug" | "stack" | "variant" | "lang">;

export function createServer(onPrompt?: (use: PromptUse, client?: string) => void, onCall?: OnMcpCall, list = livePromptModules) {
  const live = new Set(list.map(m=>m.spec.slug));
  const {searchEffects,getEffect,getEffectPrompt}=catalogTools(list);
  const server = new McpServer({ name: "feelcurve", version: "1.0.0", websiteUrl: SITE_URL }, {
    logger: {}, capabilities: { tools: { listChanged: false } },
    instructions: "Usage scenarios are examples, not an eligibility list; judge fit by motion intent, tags, and description. Use prompts as references within user permission and repository rules. For questions or comparisons, stop at advice and preview links." + privacy,
  });
  const clientName = () => server.server.getClientVersion()?.name;
  const clientVersion = () => server.server.getClientVersion()?.version;
  const invalid = (tool: string) => (raw: unknown) => {
    if (onCall) onCall({ tool, success: false, errorCategory: "invalid_input", durationMs: 0, ...metadata(raw,live) }, clientName(), clientVersion());
  };
  const call = (event: McpTelemetryEvent) => onCall?.(event, clientName(), clientVersion());
  server.registerTool(toolNames.search, {
    annotations, inputSchema: safeInput(searchInput, invalid(toolNames.search)), outputSchema: searchOutput,
    description: "Search FeelCurve by a concrete use case or motion intent such as 购物车数量, cart quantity, spring return, or scroll parallax. Matches names, tags, descriptions, search terms, and all usage scenarios. Scenarios are examples, not an eligibility list: judge fit by tags, description, and motion behavior. Compare candidates before choosing. Omit the full conversation." + privacy,
  }, run(live,toolNames.search, searchEffects, call));
  server.registerTool(toolNames.detail, {
    annotations, inputSchema: safeInput(detailInput, invalid(toolNames.detail)), outputSchema: detailOutput,
    description: "Read limits, parameters, related effects, and real preset IDs before choosing one. IDs vary by effect." + privacy,
  }, run(live,toolNames.detail, getEffect, call));
  server.registerTool(toolNames.prompt, {
    annotations, inputSchema: safeInput(promptInput, invalid(toolNames.prompt)), outputSchema: promptOutput,
    description: "Get a prompt, preview, file scope, dependencies, and checklist. Supply slug with optional presetId OR presetUrl. Overrides win. Use auto for an unknown stack and retrofit for existing UI. Follow user permission and local rules." + privacy,
  }, run(live,toolNames.prompt, raw => {
    const result = getEffectPrompt(raw);
    if (onPrompt) {
      const { slug, stack, variant, lang } = result;
      onPrompt({ slug, stack, variant, lang }, clientName());
    }
    return result;
  }, call));
  return server;
}
