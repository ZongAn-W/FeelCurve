# 给下一位智能体的 Prompt

> **历史记录**　以下是 2026-12-30 交接时使用的提示词，所依据的 HEAD、未提交工作区和 A/B 待办均已过时，不再作为当前任务执行。现行后台说明见[管理员与统计](admin.md)和[动效管理](catalog.md)。

当时的使用方式：复制下方内容，并使用包含当时未提交改动和新增文件的工作区。

```text
请在 FeelCurve 仓库中直接修复管理员后台剩余问题。先读 docs/admin/admin-handoff.md，按 A1 → A2 → A3 → B1 → B2 → B3 逐项处理。每项都要复现、编写回归测试、修改代码、验证结果。不要只写方案。

先检查 git status --short、git diff 和未跟踪文件。交接时 HEAD 为 2267743，上一轮修复留在工作区。先确认 database-cli.cjs、overview-history.ts、stack-combos.ts 和 verify-admin.mjs 已存在。如果版本不同，以当前代码与复现结果为准，已解决的项目给出证据即可。保留他人的所有改动，不要重置工作区或混入无关文件。

阅读根目录和 packages/web 的 AGENTS.md、docs/admin/admin.md、docs/backend/database.md、docs/operations/verification.md。修改界面前读本地 Next.js 16 对应指南和 docs/design/copywriting.md，保持中英文一致。只使用本机临时 SQLite 与一次性账号，显式指定目标库。不访问生产库，不操作真实账号，不部署、不推送。

先保障清理中断后可安全重试。保留汇总下降保护，不能仅凭完成标记删除明细。再解决缺汇总显示零、同一访客跨语言重复计数、跨午夜退出、长时间隐藏后恢复和归档趋势问题。所有日期按北京时间，保留含今天的最近 90 天。区分真实零、未采集、已归档和无法计算。禁止累加每日 UV 冒充区间 UV，禁止补造缺失历史。同步核对界面、API、CSV、文档和旧数据兼容性。

本轮默认范围是 A、B。C 只做与本次修复直接相关的验证，新增产品功能和线上操作单列。若拆给多个智能体，A1、A2、A3 共用 growth.service.ts，请由一人负责合并。若某项受阻，说明原因并继续其他独立任务。

按顺序运行以下检查。
npm run prisma:generate --workspace @feelcurve/api
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm test --workspace @feelcurve/api

涉及中文文案时执行 python packages/web/scripts/subset-fonts.py。涉及前端时运行 npm run build --workspace @feelcurve/web，并按 docs/operations/verification.md 先跑 verify-e2e.mjs 再跑 verify-admin.mjs。Windows 下如 Prisma 引擎文件被占用，使用包含当前改动的隔离副本验证，保留用户正在运行的服务。

最后更新 docs/admin/admin-handoff.md 中各项状态，按编号报告修复前后数字、改动文件、测试结果、尚未验证项和上线注意事项。不要把本地验证描述为已上线或已恢复历史数据。
```
