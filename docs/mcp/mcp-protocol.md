# MCP 协议与工具参考

[接入步骤与使用说明](../mcp.md) · [HTTP 接口参考](../backend/api.md) · [管理员手册](../admin/admin.md) · [架构](../architecture/architecture.md)

站点提供一个公开的只读 MCP 服务，入口是 `https://feelcurve.com/mcp`，源码在 `packages/web/app/mcp/route.ts`。服务基于 `@modelcontextprotocol/server` 的 Streamable HTTP 处理器，运行模式为 `legacy: "stateless"`：不创建会话，响应不带 `Mcp-Session-Id`，每个请求独立完成。工具定义在 `packages/web/lib/mcp/server.ts`、`schemas.ts` 和 `tools.ts`。

## 连接与客户端配置

接入页 `/mcp/setup` 给出三种客户端的配置：

```sh
codex mcp add feelcurve --url https://feelcurve.com/mcp
claude mcp add --transport http --scope local feelcurve https://feelcurve.com/mcp
```

Cursor 在 MCP 配置中使用：

```json
{
  "mcpServers": {
    "feelcurve": {
      "url": "https://feelcurve.com/mcp"
    }
  }
}
```

本地开发时可以指向 `http://localhost:3000/mcp`。接入页只在 loopback 地址下保留本地 origin，在其他域名下一律显示生产地址。服务不需要登录、Cookie 或 API Key。

## 请求处理

- **入口方法**：`POST`、`GET`、`DELETE`、`OPTIONS`、`PUT`、`PATCH` 都由同一个处理函数接收，实际语义由 MCP SDK 决定。JSON-RPC 请求通过 `POST` 发送，响应为 JSON。
- **浏览器导航**：只有 `GET` 且 `Sec-Fetch-Mode: navigate`、`Accept` 包含 `text/html` 时才返回 `307`，跳到 `/mcp/setup`；SDK 发出的 `GET` 仍留在 `/mcp`。跳转响应带 `Vary: Accept, Sec-Fetch-Mode`。
- **请求体上限**：64 KiB，超过由 SDK 拒绝，通常返回 `413`。
- **响应头**：所有 `/mcp` 响应都带 `Cache-Control: no-store` 和 `X-Robots-Tag: noindex`。错误和限制响应沿用同样的头。
- **不保留会话**：服务端不保存 `initialize` 与后续请求之间的状态，客户端可以在每次请求中携带 `MCP-Protocol-Version`，具体协议版本由 SDK 协商，以 `initialize` 的返回为准。因此 `initialize` 中的 `clientInfo` 也不会带到后续请求。统计用的客户端版本会从 `initialize` 请求体单独读取；新版客户端按协议在请求 `_meta` 里携带 `io.modelcontextprotocol/clientInfo` 时，该次调用的版本也能被记录。

### Host 和 Origin 检查

处理请求前先检查来源，不符合时返回空响应体 `403`：

- `Host` 必须等于站点配置的域名（`SITE_URL` 的 host），或者为 `localhost`、`127.0.0.1`、`[::1]`（可带端口）。没有 `Host` 头的请求不做这一项限制。
- 没有 `Origin` 头时允许，这覆盖了命令行的 MCP 客户端。
- 有 `Origin` 时，必须等于 `SITE_URL`。
- 本地开发时，`Host` 为回环地址，并且 `Origin` 必须同时满足 `http://<当前 Host>` 和 `FEELCURVE_MCP_LOCAL_ORIGIN` 环境变量。设置示例：`FEELCURVE_MCP_LOCAL_ORIGIN=http://localhost:3000`。只设置 `localhost` 到 `127.0.0.1` 的额外来源时不生效，Origin 要与 Host 完全一致。

服务本身不做限流，也不记录查询全文。生产环境可在反向代理对 `/mcp` 配置额外的速率限制和请求体限制，但不要让代理改写 `Origin` 或 `Host`。

## 协议方法

`initialize` 返回服务信息 `feelcurve`、版本 `1.0.0` 和 `capabilities.tools.listChanged=false`。服务端说明提示模型只使用公开关键词、设置和干净的预设链接，把代码、文件与私有项目信息留在本地，并按用户许可和仓库规则使用提示词。

支持的方法有 `initialize`、`notifications/initialized`、`tools/list`、`tools/call` 和 `ping`。工具列表固定为三个工具，不需要分页。调用未知方法或未知工具时返回 SDK 的 JSON-RPC 错误。

三个工具在 `tools/list` 中都声明相同的只读注解：

```json
{
  "readOnlyHint": true,
  "destructiveHint": false,
  "idempotentHint": true,
  "openWorldHint": false
}
```

### `search_effects`

按用途关键词和分组搜索线上动效。

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `query` | 字符串，最长 120 | 空字符串 | 简短公开关键词或动效意图，可以中英文混用，例如“购物车数量”、`cart quantity`、`spring return` 或 `scroll parallax` |
| `group` | 字符串 | `all` | 动效分组 id，可选值以 `tools/list` 公布的枚举为准 |
| `lang` | `zh` 或 `en` | `zh` | 返回文本的语言 |
| `limit` | 整数 1–10 | 5 | 每页条目数 |
| `offset` | 非负整数 | 0 | 从第几条开始 |

返回结构：

```json
{
  "total": 12,
  "items": [
    {
      "slug": "magnetic-button",
      "name": "磁吸按钮",
      "tagline": "...",
      "description": "...",
      "tags": ["pointer", "hover", "spring", "button"],
      "group": "...",
      "scenario": "...",
      "scenarios": ["...", "..."],
      "previewUrl": "https://feelcurve.com/effects/magnetic-button",
      "verification": { "status": "verified" }
    }
  ],
  "nextOffset": 5
}
```

`total` 是匹配总数，`nextOffset` 在还有下一页时为下一次的偏移量，否则为 `null`。只返回已上线的动效。查询词用于匹配名称、标签、描述、用途词、动效意图词和全部使用场景，不会被保存。使用场景只作灵感示例，不用于判定是否适用；没有字面对应场景时，可按 `description`、`tags` 和动效机制选择。同时命中标签或描述的结果排在仅命中场景的结果之前。`scenarios` 返回所选语言的全部使用场景，`scenario` 保留第一条作为摘要。

### `get_effect`

读取一个动效的参数、预设、边界和使用指引。

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `slug` | 字符串 | 是 | 来自 `search_effects` 的线上动效标识 |
| `lang` | `zh` 或 `en` | 否，默认 `zh` | 返回文本的语言 |

返回字段：

- `slug`、`name`、`tagline`、`description`、`tags`、`group`、`category`、`verification`（`status` 为 `pending` 或 `verified`）。
- `params`：参数定义数组。数字参数包含 `key`、`label`、`kind: "number"`、`default`、`min`、`max`、`step`、`unit`；开关参数包含 `key`、`label`、`kind: "boolean"`、`default`。
- `presets`：固定三个预设，每个有 `id`、本地化 `label` 和预置 `params`。调用 `get_effect_prompt` 前先从这里取预设 ID，不要猜测。
- `guide`：`scenarios`、`limit`、`param`（一个完整的数字参数定义）、`tip`、`notes`、`related`（相关动效 `slug`、`name`、`reason`）。
- `promptStacks`、`variants`：该动效支持的提示词技术栈和变体。
- `links`：`preview`、`spec`、`prompt` 三个站内链接，指向预览页、规格和提示词。

### `get_effect_prompt`

按动效、预设或干净的预设链接生成完整提示词和设置。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `slug` | 字符串 | 与 `presetId` 搭配使用；不能和 `presetUrl` 同时出现 |
| `presetId` | 字符串 | 来自 `get_effect` 的预设 ID；省略时使用动效默认参数 |
| `presetUrl` | 字符串 | 干净的效果页 HTTPS 链接，只能单独使用 |
| `params` | 对象 | 覆盖参数，值只能是有限数字或布尔值。键必须是该动效的参数，数值必须落在 `min`–`max` 内并按 `step` 对齐 |
| `stack` | 字符串 | 技术栈，可选值来自 `tools/list`（`auto`、`react`、`vanilla`、`gsap`、`vue`）；省略时沿用预设链接的设置，默认 `react` |
| `variant` | 字符串 | 变体 `full`、`compact`、`retrofit`；省略时沿用链接设置，默认 `full`。已有界面用 `retrofit` |
| `lang` | `zh` 或 `en` | 提示词语言；省略时沿用链接设置，默认 `zh` |

两种选法：

- `slug` + 可选 `presetId`：以预设或默认参数为起点，再用 `params` 覆盖。`stack`、`variant`、`lang` 各自覆盖默认值。
- 只给 `presetUrl`：链接必须是 `https://<站点域名>/effects/<slug>`，不带用户信息、片段、反斜杠、空白或控制字符；查询参数只能出现一次，名称必须是该动效的参数或 `stack`、`variant`、`lang`，取值得合法。链接里的参数作为起点，`params` 仍可覆盖。只给 `presetUrl` 以外的任何组合（例如同时给 `slug` 和 `presetUrl`）返回 `INVALID_SELECTION`。

返回结构（`schemaVersion` 为 `1`）：

```json
{
  "schemaVersion": 1,
  "slug": "magnetic-button",
  "name": "磁吸按钮",
  "params": { "magnetRange": 48 },
  "stack": "react",
  "variant": "full",
  "lang": "zh",
  "presetUrl": "https://feelcurve.com/effects/magnetic-button?...",
  "specUrl": "https://feelcurve.com/api/effects/magnetic-button/spec.json?...",
  "promptUrl": "https://feelcurve.com/api/effects/magnetic-button/prompt.md?...",
  "matchedPresetId": "default",
  "fileScope": { "mode": "auto", "files": ["..."] },
  "dependencies": ["..."],
  "checklist": ["七条检查项"],
  "prompt": "# 完整提示词……",
  "verification": { "status": "verified", "tools": ["..."], "date": "...", "note": "..." }
}
```

`params` 是规范化后的有效值。`matchedPresetId` 表示最终参数恰好匹配某个预设时的 ID，否则为 `null`。`fileScope.mode` 为 `existing`、`auto` 或 `create`，`files` 是预计涉及的文件范围。`checklist` 固定七条，`dependencies` 为包名或依赖列表，`verification` 在状态之外可能包含验证工具、日期和备注。

数据来源与 `/api/effects/<slug>/spec.json`、`/prompt.md` 的导出相同，见 [HTTP 接口参考](../backend/api.md)。`presetUrl`、`specUrl`、`promptUrl` 可以直接分享或交给文本客户端。

## 结果格式与错误

工具成功时返回双份内容：

- `structuredContent` 是按上面 schema 返回的完整对象，包含 `prompt`。
- `content` 只有一条 `text`，内容为 `FeelCurve (https://feelcurve.com)` 加换行，再接去掉 `prompt` 字段的美化 JSON。这是为了兼容只读文本的客户端，同时避免把完整提示词重复发送两次。需要完整提示词时读取 `structuredContent.prompt`，或者由客户端请求 `promptUrl`。

工具执行失败时返回 `isError: true`，并只给安全的错误文本，不包含堆栈、原始入参或参数取值：

| 错误前缀 | 触发条件 |
| --- | --- |
| `INVALID_INPUT: ...` | 缺字段、多字段、类型或基础范围不合法，`__proto__` 参数也会被拒绝 |
| `UNKNOWN_EFFECT: ...` | `slug` 不在线上动效中 |
| `UNKNOWN_PARAM: ...` | `params` 里出现该动效没有的参数键 |
| `INVALID_TYPE: ...` | 开关参数不是布尔值或 `0`/`1`，数字参数不是有限十进制数 |
| `INVALID_VALUE: ...` | 数字小于下限、大于上限或未按步进对齐 |
| `INVALID_LINK: ...` | `presetUrl` 不是本站干净的 HTTPS 效果页链接，或查询参数重复、未知、越界 |
| `INVALID_SELECTION: ...` | 选法不合法，例如同时提供 `slug` 和 `presetUrl`，或三者都没给 |
| `UNKNOWN_PRESET: ...` | `presetId` 不属于该动效，错误文本会列出可用预设 ID |
| `TOOL_ERROR: ...` | 其他内部异常，建议从 `search_effects` 重新选一个公开动效重试 |

`tools/call` 中的业务失败属于工具结果，HTTP 状态仍是 `200`。请求不合法（例如 JSON 解析失败、方法名不存在）才使用 JSON-RPC 错误或 HTTP 4xx。

## 统计与隐私

MCP 路由只在请求来自站点接入页的调用或直接携带统计所需请求头时上报，并且永远不影响 MCP 响应：

- 工具调用记录在成功或失败后异步上报，只包含工具名、客户端类别、客户端上报的版本号、成功与否、错误类别（`invalid_input`、`not_found`、`internal`）、响应耗时，以及白名单内的 `slug`、`stack`、`variant`、`lang`。成功的 `search_effects` 还会上报结果数量（0 到 1000000），没有结果数量或超出范围时记为 `null`。版本号取 SDK 从请求元数据恢复的 `clientInfo.version`，缺失时取同次请求体里的 `initialize` 或 `_meta` 客户端信息，仅符合格式且长度不超过 32 个字符时保留。不记录 `query`、`presetUrl`、`params` 或错误文本。
- 协议事件记录 `initialize`、`tools/list` 和归类为 `other` 的方法，以及 `tools/call` 之外的方法结果。`initialize` 会带上请求体声明的版本号；`ping` 和通知不计入。
- `get_effect_prompt` 成功时上报一次提示词获取，五分钟内同一出口 IP、动效和客户端类别只计一次有效次数。客户端类别取自客户端声明或 User-Agent。版本号优先取请求元数据里的 `clientInfo.version`；旧版客户端只在 `initialize` 上报，无会话模式下不会关联到后续工具调用。两者都只用于分布统计，不能作为身份依据。
- 上报的 `success`、`durationMs` 等字段最终进入后台的 MCP 报表，口径见[管理员手册](../admin/admin.md)。没有配置上报地址或缺少可信代理头时，调用仍正常返回，只是不产生明细。

服务不保存对话内容、代码、MCP 查询词或客户端凭据；提示词在响应中返回给客户端，由用户和客户端自行处理。

## 本地验证

`packages/web/scripts/verify-mcp.mjs` 用 MCP 客户端协议访问本地构建，不修改任何客户端配置。默认访问 `http://127.0.0.1:3158`，可用 `VERIFY_BASE` 改为其他回环地址；只允许回环主机。脚本会检查三个工具的输入输出、导出链接、无会话头、`no-store`、`noindex`，并断言响应和日志里不出现私有标记。可选 `--cases <json>` 传入额外用例，`VERIFY_MCP_LOG` 指定要扫描的日志文件。脚本需要 Node 22 及以上。

```sh
cd packages/web
VERIFY_BASE=http://127.0.0.1:3158 node scripts/verify-mcp.mjs
```
