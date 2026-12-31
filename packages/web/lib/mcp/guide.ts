import type { Locale } from "@/content/effects/types";
import { REPO_URL, SITE_URL } from "../site-info";
import { clientSettings, toolNames } from "./setup";

const local = "http://127.0.0.1:3158/mcp";
const remote = SITE_URL + "/mcp";
const { search, detail, prompt } = toolNames;
const block = (language: string, body: string) => ["```" + language, body, "```"].join("\n");

// README shares the quick start. docs/mcp.md mirrors the full Chinese response.
export function quickStart(locale: Locale) {
  const zh = locale === "zh";
  const settings = clientSettings(remote);
  return [
    zh ? "## 通过 MCP 读取动效" : "## Read effects with MCP",
    zh
      ? `FeelCurve 提供只读的 Streamable HTTP 接口，无需登录或密钥。公网地址为 \`${remote}\`。打开 [接入页](${SITE_URL}/mcp/setup) 可复制配置或让助手帮你接入。安装说明在 \`/mcp.md\` 和 \`/mcp.md?lang=en\`，打开说明不会更改配置。`
      : `FeelCurve serves read-only tools over Streamable HTTP without sign-in or an API key. Use \`${remote}\`. Visit the [setup page](${SITE_URL}/mcp/setup) to copy settings or ask your assistant to connect. Reading \`/mcp.md\` or \`/mcp.md?lang=en\` leaves your configuration unchanged.`,
    zh
      ? "按所用客户端选一种，只添加一个 feelcurve 服务。先查看已有配置，保留其他服务，遇到同名项先核对地址，避免覆盖。"
      : "Choose one client and add a single feelcurve entry. Check existing settings first. Preserve other servers and check any entry with the same name before making changes.",
    "### Codex",
    block("sh", settings.Codex),
    "### Claude Code",
    block("sh", settings["Claude Code"]),
    "### Cursor",
    zh
      ? "将以下 feelcurve 条目合并到项目的 `.cursor/mcp.json` 的 `mcpServers` 中。"
      : "Merge the feelcurve entry into `mcpServers` in the project's `.cursor/mcp.json`.",
    block("json", settings.Cursor),
    zh ? "### 本地运行（可选）" : "### Run locally (optional)",
    zh
      ? `如需本地运行，将上面配置中的地址换为 \`${local}\`。用 Node.js 22+ 在仓库根目录执行以下命令。先确认端口空闲，构建目录没有其他 Next 进程在写入。`
      : `To run locally, replace the URL above with \`${local}\`. Use Node.js 22+ at the repository root. Check that the port is free and no other Next process is writing to the build directory.`,
    block("sh", "npm ci\nnpm run build:web\nnpm run start --workspace @feelcurve/web -- -H 127.0.0.1 -p 3158"),
    zh ? "### 试用和排错" : "### Try it and troubleshoot",
    zh
      ? `重连后，试问「用 ${search} 搜索点赞动画，调用 ${detail} 查看 like-burst 的参数，给我试玩链接」。仅查询或比较时，给出建议和链接即可。用户同意改造后再用 ${prompt} 取提示词。只发送简短的公开用途词、动效设置和干净的参数链接。源码、文件内容和私有仓库信息留在本地。提示词只作参考，助手须遵守用户授权和目标仓库规则。`
      : `Reconnect and ask “Use ${search} to find a heart animation, then use ${detail} to check the settings for like-burst and give me a preview link.” For questions or comparisons, stop at advice and previews. Use ${prompt} when the user requests implementation. Send only short public keywords, settings, and clean preset links. Keep code, files, and private repository details local. Treat prompts as references and respect user permissions and project rules.`,
    zh
      ? "连接失败时检查端口和 /mcp 路径。浏览器直接 GET 可能返回 405，请用客户端列出工具并实际调用。403 时检查 Origin。移除时执行 `codex mcp remove feelcurve` 或 `claude mcp remove --scope local feelcurve`，Cursor 只移除对应条目，然后重连。"
      : "If a connection fails, check the port and /mcp path. A browser GET can return 405. List and call tools from the client. For 403, check Origin. To disconnect, run `codex mcp remove feelcurve` or `claude mcp remove --scope local feelcurve`. In Cursor, remove only that entry. Reconnect to apply changes.",
    zh
      ? "上线前检查反向代理的 64 KiB 请求体上限、限流和 SSE 流式响应。避免记录正文、查询词和提示词。没有 MCP 时可读取 `/catalog.json`，再按条目链接读取 `spec.json` 或 `prompt.md`。"
      : "Before launch, verify the reverse proxy's 64 KiB request limit, rate limits, and SSE streaming. Keep bodies, queries, and prompts out of logs. Without MCP, read `/catalog.json` and follow the links to `spec.json` or `prompt.md`.",
  ].join("\n\n");
}

export function mcpGuide(locale: Locale) {
  const zh = locale === "zh";
  return [
    quickStart(locale),
    zh ? "### 选择参数和文件范围" : "### Choose settings and file scope",
    zh
      ? `${search} 支持中英文混搜，默认返回前 5 条。查询可写具体用途，也可写动效意图，例如「弹性回弹」「滚动视差」「逐字浮现」。检索范围包含名称、标签、描述、用途词、动效意图词和全部使用场景；同时命中标签或描述的结果排在仅命中场景的结果之前。使用场景只作灵感示例，不用来判定是否适用；没有字面对应的场景时，仍可按 description、tags 和动效机制判断是否适合。结果包含 description、tags 和完整 scenarios 列表。用 nextOffset 继续翻页，再用 ${detail} 确认参数范围、步长、限制和预设 ID。提交按钮有 snappy、default、relaxed，磁吸按钮有 subtle、default、bold。实测状态 pending 表示待实测。`
      : `${search} accepts Chinese and English keywords and returns five results by default. Search by a concrete use case or a motion intent such as "spring return," "scroll parallax," or "staggered reveal." It matches names, tags, descriptions, search terms, motion-intent phrases, and all usage scenarios; results matching tags or descriptions rank above scenario-only matches. Scenarios are inspiration examples, not an eligibility list. If no scenario matches literally, judge fit by description, tags, and motion mechanics. Results include description, tags, and the full scenarios list. Continue with nextOffset and use ${detail} to check ranges, steps, limits, and preset IDs. Submit Button has snappy, default, and relaxed. Magnetic Button has subtle, default, and bold. A pending status means untested.`,
    zh
      ? `以下两组参数分别传给 ${prompt}。已有组件用 retrofit，技术栈不明时指定 auto。宿主在本地查看组件、决定文件范围、实施并核对 7 项验收清单。`
      : `Call ${prompt} separately with each example. Use retrofit for an existing component and auto for an unknown stack. The host reviews local files, determines scope, implements the change, and checks all seven verification items locally.`,
    block("json", '{"slug":"like-burst","params":{"count":16,"radius":64,"bounce":1.35,"duration":640},"stack":"auto","variant":"retrofit","lang":"zh"}'),
    block("json", `{"presetUrl":"${SITE_URL}/effects/magnetic-button?radius=140&pull=32&stiffness=240&damping=19&scale=1.03&glow=1&stack=react&variant=full&lang=zh","params":{"glow":false},"stack":"vue","lang":"en"}`),
    zh
      ? "slug 从默认值开始，可选 presetId 切换整档。也可以单独提供 presetUrl 还原设置。显式参数优先。无链接时默认 react、full、zh。链接中 lang 指提示词语言，布尔值用 1 或 0。请使用返回的 presetUrl 复核，matchedPresetId 为 null 表示自定义。链接只接受正式站点的详情页，服务只解析地址。"
      : "Start with slug and optionally select a complete preset by presetId, or use presetUrl alone to restore settings. Explicit overrides win. Defaults without a link are react, full, and zh. In links, lang selects the prompt language and booleans use 1 or 0. Review presetUrl. A null matchedPresetId means custom settings. Only canonical FeelCurve detail links are accepted and they are parsed offline.",
    zh ? "### 本地验收和发布前检查" : "### Local verification and launch checks",
    zh
      ? "在另一终端运行。可在最后一条命令后追加 `--cases <本地 JSON 文件>`。校验脚本只访问回环地址，自动把返回的正式链接换成本地地址进行对照。"
      : "In another terminal, run the following commands. Optionally append `--cases <local JSON file>` to the last command. The verifier uses loopback only and maps canonical links to the local site for comparison.",
    block("powershell", '$env:VERIFY_BASE="http://127.0.0.1:3158"\nnode packages/web/scripts/verify-p1-http.mjs\nnode packages/web/scripts/verify-mcp.mjs'),
    zh
      ? "CLI 可省略 Origin。本地浏览器测试如需发送 Origin，在启动前设置 FEELCURVE_MCP_LOCAL_ORIGIN=http://127.0.0.1:3158，须与本地 Host 匹配。生产环境请移除此变量，保留正式 Host 和 Origin，透传 MCP 协议头，关闭代理缓存与流式缓冲，检查超时及 413、429 响应。上线后先复测协议协商、工具列表和真实调用，再切换地址。"
      : "CLI clients can omit Origin. For local browser tests, set FEELCURVE_MCP_LOCAL_ORIGIN=http://127.0.0.1:3158 before startup. It must match the local Host. Unset it in production. Preserve the public Host, Origin, and MCP protocol headers. Disable proxy caching and stream buffering. Check timeouts and 413 and 429 responses. Verify negotiation, tool discovery, and calls before switching endpoints.",
    zh
      ? `[FeelCurve](${SITE_URL}) 的提示词和文档采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。转载或改编请署名、链接许可证并注明改动。代码采用 [FeelCurve License 1.0](${REPO_URL}/blob/main/LICENSE)，第三方材料遵循各自的许可和声明。`
      : `[FeelCurve](${SITE_URL}) prompts and documentation use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit the source, link the license, and indicate changes when sharing or adapting them. Code uses [FeelCurve License 1.0](${REPO_URL}/blob/main/LICENSE). Third-party licenses and notices apply separately.`,
  ].join("\n\n") + "\n";
}
