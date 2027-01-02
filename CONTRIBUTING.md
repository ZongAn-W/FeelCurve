# 参与 FeelCurve

FeelCurve 由两个 npm workspace 组成：`packages/web`（Next.js 16 前端）和 `packages/api`（NestJS 11、Prisma 6 与 SQLite）。欢迎提交动效、修复缺陷、补充文档或改进工具。第一次参与可以先看[文档导航](docs/index.md)和[本地运行](README.md#本地运行)。

## 开始之前

- 预览、调参、提示词和 MCP 只需要 Node.js 22+。只有登录、收藏、统计和后台才需要启动 API 和数据库。
- 动手改代码前阅读 [AGENTS.md](AGENTS.md) 和 [文案规范](docs/design/copywriting.md)。面向用户的文案有中英文规则、禁用词和术语要求，前端测试会检查其中一部分。
- 新增动效按[新增动效指南](docs/effects/adding-an-effect.md)注册，外部作品按[引入规范](docs/effects/importing-an-effect.md)核对来源和许可。`registry.ts` 与 `prompt-modules.ts` 的顺序必须一致，每个动效的中英文 `checklist` 各严格 7 条。
- 修改接口、命令、统计口径或部署方式时，同步更新对应的当前指南，并检查 [docs/index.md](docs/index.md) 中的入口是否仍然准确。

## 提交 Issue

- **缺陷**：写清实际结果和期望结果。如果只在某些参数下出现，请附上页面的参数链接，并说明浏览器、设备和系统设置（例如“减少动态效果”）。
- **动效建议**：描述使用场景、希望解决的交互问题，以及是否有可参考的开源实现或许可来源。
- **安全问题**：不要公开漏洞细节、令牌或数据库内容，按[安全说明](SECURITY.md)私下报告。
- **日志和截图**：提交前移除 Cookie、密钥、内网地址、真实用户数据和本机私有路径。

## 贡献流程

1. 从 `main` 创建分支，修改范围尽量集中在一个主题内。
2. 本地运行相关检查，确需更新的生成文件随代码一起提交。
3. 在 [CHANGELOG.md](CHANGELOG.md) 顶部的“未发布”下记录用户可见的变化、数据库变更和验证结果。纯内部重构可以只写一行说明。
4. 提交 Pull Request，说明改动目的、验证方式、尚未测试的部分，以及是否涉及数据库、环境变量、文案或演示素材。

不要提交 `packages/api/.env`、`packages/web/.env.local`、本地 SQLite 文件、`packages/web/exports/`、`output/`、真实服务器地址、SSH 密钥或管理员凭据。生成物 `packages/web/app/(site)/fonts/*.woff2` 和 `packages/web/public/demos/` 属于仓库源码的一部分，按要求重建后需要提交。

## 提交前检查

在仓库根目录执行 `npm install` 后，运行：

```bash
npm run check
```

它会比较 `origin/main` 与本地工作区，只选择改动涉及的检查。`npm run check -- --dry-run` 可以预览命令，`npm run check:web`、`npm run check:api`、`npm run check:docs`、`npm run check:official` 可单独运行。Pull Request 和 main 推送由 GitHub Actions 运行同一套范围判断；完整 Web 构建只在路由、构建配置、共享运行时和官方入口变化时执行。

按实际改动补做：

- **任何中文文案**：阅读 [文案规范](docs/design/copywriting.md)，运行 `python packages/web/scripts/subset-fonts.py` 并提交更新后的字体子集。
- **首页工作台或磁吸按钮演示**：运行 `npm run record:hero-demo --workspace @feelcurve/web`，确认四套视频重录完成且日志显示 `loop delta 0.000px`。
- **公开接口、MCP 或复制计数**：运行 `npm run check:api`，涉及构建或协议时再按[验收说明](docs/operations/verification.md)选择对应的冒烟脚本。
- **API 或数据库结构**：更新 `packages/api/prisma/changes/*.sql` 时说明顺序和回退方式，按[数据库维护](docs/backend/database.md)验证迁移、备份和旧数据兼容性。
- **发布相关**：按[发布流程](docs/operations/release.md)核对构建、代理和回退步骤。

完整命令表、浏览器验收脚本和手动检查清单见[验收说明](docs/operations/verification.md)。没有运行的项目请在 Pull Request 中写明原因。

## 代码与文档约定

- 前端遵循现有组件和样式结构，使用 `node:test` 与 `tsx` 编写单元测试。Next.js 16 的 API 与文件约定和旧版本有差异，写路由或服务端代码前先阅读 `packages/web/node_modules/next/dist/docs/` 中的相关指南。
- 后端测试放在 `packages/api/tests/`，使用临时 SQLite 和回环端口，不连接本地开发库或生产库。接口错误沿用现有字符串错误码和 `docs/backend/api.md` 的描述。
- 文档使用相对链接。当前指南写清现在能做什么、如何验证；历史计划和当次结果保留原日期、范围与限制，不把旧结论写成当前能力。
- 面向用户的改动需要支持中英文。英文采用美式拼写，避免逐字直译中文句式。

## 许可

代码按 [FeelCurve License 1.0](LICENSE) 提供，提示词和文档等文字内容按 [CC BY 4.0](LICENSE-CONTENT-CC-BY-4.0) 提供。提交贡献即表示你有权提交这些内容，并同意它们按对应许可随项目分发。引入第三方代码或素材时，请在 Pull Request 中注明来源和许可。
