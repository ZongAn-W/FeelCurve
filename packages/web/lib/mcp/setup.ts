import { SITE_URL } from "../site-info";
import { getDict, type Locale } from "../i18n";

export const setupPath = "/mcp/setup";
export const toolNames = {
  search: "search_effects", detail: "get_effect", prompt: "get_effect_prompt",
} as const;
export const clients = ["Codex", "Claude Code", "Cursor"] as const;

// Only a loopback preview can override the origin used in a copied command.
export function setupOrigin(origin: string) {
  const url = new URL(origin);
  return ["http:", "https:"].includes(url.protocol) &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ? url.origin : SITE_URL;
}

export function clientSettings(endpoint: string) {
  return {
    Codex: `codex mcp add feelcurve --url ${endpoint}`,
    "Claude Code": `claude mcp add --transport http --scope local feelcurve ${endpoint}`,
    Cursor: JSON.stringify({ mcpServers: { feelcurve: { url: endpoint } } }, null, 2),
  };
}

// The assistant needs installation steps only. The full guide also describes building the website.
export function installInstructions(locale: Locale, origin: string) {
  const endpoint = setupOrigin(origin) + "/mcp";
  const { mcp } = getDict(locale);
  const settings = clientSettings(endpoint);
  return [
    "# FeelCurve MCP",
    mcp.full,
    `${mcp.endpoint} · \`${endpoint}\``,
    ...clients.map(name => [
      "## " + name,
      name === "Cursor" ? mcp.cursor : mcp.terminal,
      ["```" + (name === "Cursor" ? "json" : "sh"), settings[name], "```"].join("\n"),
    ].join("\n\n")),
    mcp.intro,
  ].join("\n\n") + "\n";
}
