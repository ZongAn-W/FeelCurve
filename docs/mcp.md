## 通过 MCP 读取动效

FeelCurve 提供只读的 Streamable HTTP 接口，无需登录或密钥。公网地址为 `https://feelcurve.com/mcp`。打开 [接入页](https://feelcurve.com/mcp/setup) 可复制配置或让助手帮你接入。安装说明在 `/mcp.md` 和 `/mcp.md?lang=en`，打开说明不会更改配置。

按所用客户端选一种，只添加一个 feelcurve 服务。先查看已有配置，保留其他服务，遇到同名项先核对地址，避免覆盖。

### Codex

```sh
codex mcp add feelcurve --url https://feelcurve.com/mcp
```

### Claude Code

```sh
claude mcp add --transport http --scope local feelcurve https://feelcurve.com/mcp
```

### Cursor

将以下 feelcurve 条目合并到项目的 `.cursor/mcp.json` 的 `mcpServers` 中。

```json
{
  "mcpServers": {
    "feelcurve": {
      "url": "https://feelcurve.com/mcp"
    }
  }
}
```

### 本地运行（可选）

如需本地运行，将上面配置中的地址换为 `http://127.0.0.1:3158/mcp`。用 Node.js 22+ 在仓库根目录执行以下命令。先确认端口空闲，构建目录没有其他 Next 进程在写入。

```sh
npm ci
npm run build:web
npm run start --workspace @feelcurve/web -- -H 127.0.0.1 -p 3158
```

### 试用和排错

重连后，试问「用 search_effects 搜索点赞动画，调用 get_effect 查看 like-burst 的参数，给我试玩链接」。仅查询或比较时，给出建议和链接即可。用户同意改造后再用 get_effect_prompt 取提示词。只发送简短的公开用途词、动效设置和干净的参数链接。源码、文件内容和私有仓库信息留在本地。提示词只作参考，助手须遵守用户授权和目标仓库规则。

连接失败时检查端口和 /mcp 路径。浏览器直接 GET 可能返回 405，请用客户端列出工具并实际调用。403 时检查 Origin。移除时执行 `codex mcp remove feelcurve` 或 `claude mcp remove --scope local feelcurve`，Cursor 只移除对应条目，然后重连。

上线前检查反向代理的 64 KiB 请求体上限、限流和 SSE 流式响应。避免记录正文、查询词和提示词。没有 MCP 时可读取 `/catalog.json`，再按条目链接读取 `spec.json` 或 `prompt.md`。

### 选择参数和文件范围

search_effects 支持中英文混搜，默认返回前 5 条。查询可写具体用途，也可写动效意图，例如「弹性回弹」「滚动视差」「逐字浮现」。检索范围包含名称、标签、描述、用途词、动效意图词和全部使用场景；同时命中标签或描述的结果排在仅命中场景的结果之前。使用场景只作灵感示例，不用来判定是否适用；没有字面对应的场景时，仍可按 description、tags 和动效机制判断是否适合。结果包含 description、tags 和完整 scenarios 列表。用 nextOffset 继续翻页，再用 get_effect 确认参数范围、步长、限制和预设 ID。提交按钮有 snappy、default、relaxed，磁吸按钮有 subtle、default、bold。实测状态 pending 表示待实测。

以下两组参数分别传给 get_effect_prompt。已有组件用 retrofit，技术栈不明时指定 auto。宿主在本地查看组件、决定文件范围、实施并核对 7 项验收清单。

```json
{"slug":"like-burst","params":{"count":16,"radius":64,"bounce":1.35,"duration":640},"stack":"auto","variant":"retrofit","lang":"zh"}
```

```json
{"presetUrl":"https://feelcurve.com/effects/magnetic-button?radius=140&pull=32&stiffness=240&damping=19&scale=1.03&glow=1&stack=react&variant=full&lang=zh","params":{"glow":false},"stack":"vue","lang":"en"}
```

slug 从默认值开始，可选 presetId 切换整档。也可以单独提供 presetUrl 还原设置。显式参数优先。无链接时默认 react、full、zh。链接中 lang 指提示词语言，布尔值用 1 或 0。请使用返回的 presetUrl 复核，matchedPresetId 为 null 表示自定义。链接只接受正式站点的详情页，服务只解析地址。

### 本地验收和发布前检查

在另一终端运行。可在最后一条命令后追加 `--cases <本地 JSON 文件>`。校验脚本只访问回环地址，自动把返回的正式链接换成本地地址进行对照。

```powershell
$env:VERIFY_BASE="http://127.0.0.1:3158"
node packages/web/scripts/verify-p1-http.mjs
node packages/web/scripts/verify-mcp.mjs
```

CLI 可省略 Origin。本地浏览器测试如需发送 Origin，在启动前设置 FEELCURVE_MCP_LOCAL_ORIGIN=http://127.0.0.1:3158，须与本地 Host 匹配。生产环境请移除此变量，保留正式 Host 和 Origin，透传 MCP 协议头，关闭代理缓存与流式缓冲，检查超时及 413、429 响应。上线后先复测协议协商、工具列表和真实调用，再切换地址。

[FeelCurve](https://feelcurve.com) 的提示词和文档采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。转载或改编请署名、链接许可证并注明改动。代码采用 [FeelCurve License 1.0](https://github.com/ZongAn-W/FeelCurve/blob/main/LICENSE)，第三方材料遵循各自的许可和声明。
