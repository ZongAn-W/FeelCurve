# 将内置动效迁移为独立包

[动效包 V2](package-format.md) · [动效管理](../admin/catalog.md) · [发布流程](../operations/release.md)

## 迁移范围

以导出时的 `livePromptModules` 和 V2 评级表为准，针对现有 slug 和固定档案号迁移。此次为 201 个在用条目。11 个历史入口继续占用原编号，既不导出也不上架。原版组件、提示词函数和注册表保留作初次启动及回滚使用。已有 Git 历史的可见性保持不变。

每个目录都包含 V2 清单、真实实现文件、React 试玩入口、相对路径引用的本地模块、编译后的 CSS、双语配置、授权文件和独立 ZIP。独立包可借助通用运行环境和打包工具开发，不需要再从网站复制组件或接入站点路径别名。

186 个动效将原生成器的说明写入 `instructions`。其余 15 个使用 `promptData` 保存条件分支、数值步进、提示词段落和技术规格行。运行时按合法参数查表，不在服务端运行上传包中的脚本。普通模板可继续使用 `{{original}}` 等占位符。若要重设这 15 项的数值范围或步进，需同步重新生成对应表，或改用完整的通用说明并移除旧表。迁移时核对默认值、卡片预设、左右预设、两端边界、两种语言与改造版的源码保留行为。

## 导出与编译

已拿到私有仓库中的独立包时，可直接执行第二条命令。第一条只适用于从内置实现重新提取基线。选择空的新目录，避免覆盖私有库中已修改的版本。

在安装了开发依赖的网站根目录执行，输出目录须放在公开仓库外。

```powershell
npm run catalog:export-packages --workspace @feelcurve/web -- --out=D:\data\fc-export --preview
npm run catalog:prepare-packages --workspace @feelcurve/web -- --input=D:\data\fc-export --out=D:\data\fc-ready
```

- 导出支持 `--only=magnetic-button,ring-timer` 小范围试验。传入 `--preview` 同时生成各自的离线 HTML。
- 私有仓库作为输入时使用 `--input=D:\_projects\FeelCurve\feelcurve-effects`。脚本只处理 `migration-index.json` 中本次迁移的 1.0.0 包，不导入另行创建的示例。
- 编译产物目录包含 `index.json` 和按内容摘要命名的 JSON。通过受控渠道传输整个目录，禁止放进 Web 的公开静态目录。传输前在本地核对包来源、许可证与文件清单。

## 写入已初始化的目录

先确认网站和 API 均包含本次迁移支持。只部署旧的 V2 管理后台会遗漏专用提示词表。初次安装的数据库须先按[管理员手册](../admin/catalog.md)建立内置基线。在现有数据库上不要重复运行初始化。

1. 确认 API 实际使用的 SQLite 路径和 `CATALOG_DIR`，先在线备份数据库与已有包，检查备份。
2. 在 API 工作目录安装依赖、生成 Prisma Client、构建 API。先执行只读检查，复核总数、待迁移数、跳过的 slug 和目标路径。
3. 在维护窗口暂停写入，停止 API，在相同命令末尾增加 `--apply`。成功后重启 API，核对 Web 当前版本。

```bash
node scripts/install-catalog-packages.cjs \
  --db=/opt/feelcurve-data/feelcurve.db \
  --dir=/opt/feelcurve-data/catalog \
  --input=/opt/feelcurve-data/fc-ready
```

脚本要求显式指定三个路径。它先检查整批条目的档案号、摘要、清单、参数和原有内容，再写入不可变产物，并在一个事务中保存旧版、登记包、更新发布版本。已有自定义内容、草稿、下架或删除的条目会跳过，需在后台逐项确认。发现内容不一致会拒绝整个批次。数据库事务失败时已写入的同摘要文件可在重试时复用。安装后重复检查应显示待迁移数为零或仅剩未处理的例外。

## 验收与回退

检查 `/api/effects/catalog`、首页、效果库、详情页和 MCP。使用旧链接检查参数还原、页面和提示词导出。对照迁移前的档案号、首次上线顺序、评分、推荐和收藏。缓存依赖单 API 进程，离线修改数据库后必须重启 API。

仅在可丢弃的本机环境运行浏览器验收，设置 `VERIFY_DISPOSABLE=1`、`VERIFY_BASE=http://127.0.0.1:3140`、`VERIFY_PACKS_DIR` 与 `VERIFY_OUTPUT` 后执行 `node packages/web/scripts/verify-packages.mjs`。使用 `ONLY` 限定逗号分隔的 slug，默认串行操作卡片和详情页并保留截图。截图变化能证明画面响应，无法证明每条业务验收条件和所有设备都已覆盖。

单项回退可以从「发布记录」中恢复原始版本到草稿并重新发布。整批回退需在停止写入后恢复成对备份并检查维护窗口后的新增数据。不要清空目录、重置档案号或重新初始化线上库。

