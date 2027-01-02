# FeelCurve Agent Guidelines

仓库使用 npm workspaces：`packages/web`（Next.js 16 前端）与 `packages/api`（NestJS 11 + Prisma 后端）。前端具体版本注意事项见 `packages/web/AGENTS.md`。

## 文案与双语硬规则

修改或新增任何面向用户的文案（UI、`lib/i18n.ts`、`spec.ts`、`prompt.ts`、Demo、隐私页、404 / 500、OG 图）前，**必须阅读并遵守** `docs/design/copywriting.md`：

- **中文去 AI 腔**：禁用「不是 X，而是 Y」对仗句，禁用「文件契约 / 同源生成 / 参数源 / 待回归验证 / 已真实回归」等黑话，禁 `ZÜRICH / SHANGHAI / SIGNAL LOST` 类无意义装饰，UI 源码不用 `——`。
- **英文统一美式**：强制 US English（`canceled`、`color`、`center`、`neighbor`、`labeled`、`traveling`、`recognizable`、`toward`），禁中式直译（如 `from one spec`、`one params source`、`tuned link`），正文少用 `—`；保留标准 HTML 属性（如 `aria-labelledby`）和已有公开 prop 键名兼容性。
- **全站双语**：所有面向用户的页面必须支持中英文切换；位于 `<Providers>` 内的用 `useLocale()`，位于 `<Providers>` 外的（`app/global-not-found.tsx`、`app/global-error.tsx`）通过客户端组件读取 `LOCALE_STORAGE_KEY`。
- **术语一致**：品牌口号、文件范围、验收清单、参数链接、实测状态等严格按 `docs/design/copywriting.md` 术语表命名。

## 动效设计与验收

新增、引入、优化或复评动效前，**必须阅读并遵守** [动效设计与验收标准](docs/design/motion-quality.md)。以 DawnUI 同类作品的完成度为基准，逐项检查默认构图、造型与层次、操作响应、确认与收尾、默认值与适配。交付前在效果库卡片和详情页实际操作，用连续关键帧或录屏说明结果。优化已有动效时保留改前对照，批量处理也要逐项记录差异和未测范围。

添加新动效前阅读 `docs/effects/adding-an-effect.md`：`registry.ts` 与 `prompt-modules.ts` 必须保持相同顺序，每个动效中英文 `checklist` 各严格 7 条。

## 改动后联动与提交前门禁

1. **动到任何中文文案** → 重建自托管字体子集并提交 `packages/web/app/(site)/fonts/*.woff2`：
   ```bash
   python packages/web/scripts/subset-fonts.py
   ```
2. **动到首页工作台或磁吸按钮 Demo 文案/样式** → 重录 4 套演示视频（确认 `loop delta 0.000px`）并提交 `packages/web/public/demos/`：
   ```bash
   npm run record:hero-demo --workspace @feelcurve/web
   ```
3. **按改动范围运行检查**（含 `tests/copywriting.test.ts` 文案回归门禁）。先运行 `npm run check`，它会比较当前分支和工作区改动并选择必要检查；`--dry-run` 只列出命令，`npm run check:all` 运行全部范围。也可以按范围单独运行：
   ```bash
   npm run check:web      # Web 类型检查与测试
   npm run check:api      # 生成 Prisma Client 并运行 API 测试
   npm run check:docs     # 生成文档一致性
   npm run check:official # 官方快照与加载入口
   ```
   Pull Request 和 main 推送由 `.github/workflows/ci.yml` 按同样范围自动检查。完整 Web 构建只在路由、构建配置、共享运行时和官方入口变化时运行。纯文档改动不需要跑 API 测试和浏览器验收；普通视觉微调也不需要为每个参数组合补完整截图矩阵。范围说明见 `docs/operations/verification.md`。

文档入口、浏览器验收和发布检查见 `docs/index.md`、`docs/operations/verification.md` 与 `docs/operations/release.md`。
