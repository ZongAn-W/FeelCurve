# 变更记录

本文件记录用户可见的功能、接口、数据结构、部署方式、文档和重要修复。每条写清日期、涉及组件、变化内容、数据库变更和验证结果。格式参考 Keep a Changelog 的分组方式。仓库目前没有 Git tag，也没有统一递增的版本号，`package.json` 的版本只作标识。

发布前把改动写在“未发布”下；发布成功后写日期。纯内部重构可以只记一行。发布与回退流程见[发布流程](docs/release.md)。

## 未发布

### 新增

- 文档：新增 [文档导航](docs/index.md)、[HTTP 接口参考](docs/api.md)、[管理员与统计口径](docs/admin.md)、[数据库与维护](docs/database.md)、[MCP 协议参考](docs/mcp-protocol.md)、[验收说明](docs/verification.md)、[发布流程](docs/release.md)、[API 本地运行](packages/api/README.md)、[贡献指南](CONTRIBUTING.md)、[安全说明](SECURITY.md)和 [English README](README.en.md)。
- 文档：新增[数据流与统计链路](docs/data-flow.md)和两张架构图（系统总览、统计与计数流水线，含 SVG 与 PNG），从 README、文档导航、架构、管理员和数据库文档链接。
- 文档：补充管理员账号脚本、90 天统计明细清理、`/api/internal/mcp-usage` 与 `/api/internal/mcp-events` 内部上报接口、MCP 三个工具的输入输出和错误、五个数据库变更文件、旧数据兼容与备份恢复步骤。
- 文档：根目录 README 增加完整的环境变量表、认证接口与限流边界、API 测试命令、目录结构和常用命令；新增 `docs/api.md`、`docs/admin.md` 等文档的交叉链接。

### 变更

- 部署：`update.cmd` 改为在本机 WSL 中重新安装并构建 Web，打包生产 `.next` 与 `node_modules` 为自包含 Linux 产物；服务器只校验、解包、切换、重启和健康检查，不再执行依赖安装或构建。新增 `deploy/build-web-artifact.sh`，`update-server.sh` 支持 `artifact` 模式并拒绝软硬链接、开发缓存与私有文件；`-SourceBuild` 会直接报错退出。WSL 侧 19 项发布脚本测试和本机打包验证通过。
- 文档：发布流程与部署手册补充当前 API 实际工作目录、维护单元模板同步说明和发布脚本回归命令，修正健康检查归属与 Nginx 配置路径。
- 文档：架构说明同步登录、改密码、收藏点赞、复制与 MCP 计数、第一方统计、管理后台、MCP 路由与 `/catalog.json` 等公开资源。
- 文档：部署手册增加路由分流表，说明 `/api/auth/`、`/api/effects/`、`/api/admin/`、`/api/analytics/` 转发到 API，`/api/internal/` 只留本机；修正登录限流只作用于登录接口的描述。
- 配置示例：`packages/web/.env.example` 补充 `FEELCURVE_USAGE_PORT`、`FEELCURVE_MCP_LOCAL_ORIGIN`、`PROMPT_EXPORT_DIR` 的注释说明。

### 修复

- 首页：轮播文案改为按内容复用节点，相邻两句共用的“一个动效”不再因序号变化重播入场动画而闪烁；Web 类型检查、129 项测试与生产构建通过。
- 文档：修正 README、架构说明和部署手册中已经过时的 API 范围、认证接口、登录限流和后台入口描述。
- 文档：补充旧测试脚本和未完成功能的适用边界，避免把规划内容写成已上线能力。

### 数据库

本次为文档和示例配置改动，没有数据库结构变更。

### 验证

本次改动只涉及 Markdown、环境变量示例和项目说明，不改变应用行为。文档链接与本地命令按[验收说明](docs/verification.md)核对；具体结果在发布记录中补充。

## 历史变更

建立本文件之前的改动可以通过 `git log` 查看。最近的用户可见变化包括管理后台与第一方统计、只读 MCP 服务和公开目录、复制使用次数与五分钟去重、动效预设和提示词导出、首页轮播，以及 FeelCurve License 1.0。历史提交没有逐条写入本文件，需要回溯时以对应提交和发布记录为准。
