# 动效管理

[文档导航](../index.md) · [动效索引](effect-index.md) · [动效评级](effect-product-review.md) · [新增动效指南](adding-an-effect.md) · [外部动效引入规范](importing-an-effect.md)

本页约定动效的身份、顺序和状态怎样记录。目录索引、README 分类列表和验收范围号由脚本生成，不再另外维护一份人工总表。

## 三个概念

- **身份**：`slug` 是代码和链接使用的稳定标识；固定档案号是评审时分配的三位数字。两者都不随分组、排序或下线变化，也不会复用。
- **状态**：`spec.ts` 的 `status` 决定是否上线，`verified.status` 记录实测状态，`category`、`tags` 和接入指南决定浏览分组、搜索和场景数。
- **位次**：目录位次只表示当前注册顺序。`registry.ts` 和 `prompt-modules.ts` 的 `live` 模块顺序决定索引、README 分类列表和验收表的排列。

## 文件职责

| 文件 | 维护方式 | 用途 |
| --- | --- | --- |
| [registry.ts](../../packages/web/content/effects/registry.ts) · [prompt-modules.ts](../../packages/web/content/effects/prompt-modules.ts) | 手工同步 | 当前线上顺序和模块列表 |
| [effect-product-review.md](effect-product-review.md) | 手工维护评级 | 固定档案号来源。带 `spec.ts` 链接的现行评级行用于生成索引；历史评分行保留已用编号 |
| [effect-index.md](effect-index.md) | 自动生成 | 全部线上动效的目录位次、固定档案号、slug、双语名称、分组、状态、实测状态、场景数和规格路径 |
| [README.md](../../README.md#动效目录) 的动效目录 | 自动生成 | 按五个浏览分组列出全部线上动效 |
| [verification.md](../operations/verification.md#前-40-项与站点导航) 的验收表 | 自动生成 | 前 40 项的操作与预期结果，每 5 项一行 |
| [verification-smoke.ts](../../packages/web/content/effects/verification-smoke.ts) | 手工补充 | 前 40 项中需要具体数值或步骤的验收文字，按 slug 保存；没有条目的动效使用 `checklist.zh[0]` |
| [effect-atlas.md](effect-atlas.md) · [effect-roadmap.md](effect-roadmap.md) · [catalog-changes.md](catalog-changes.md) | 手工记录 | 来源、候选和批次变化，不作为当前目录总表 |

`effect-product-review.md` 是固定档案号的唯一来源。生成脚本只读取带 `../../packages/web/content/effects/<slug>/spec.ts` 链接的现行评级行，并要求每个 `live` 动效恰好对应一个未被共用的编号。新增动效时，在评审文档全部 `| NNN |` 行的最大号上加一，不要填最小空号，也不要把历史编号改给新动效。

## 常用操作

### 新增上线

1. 按[新增动效指南](adding-an-effect.md)接入规格、接入指南和两个注册表，确认 `status` 为 `live`。
2. 在[动效评级](effect-product-review.md)补一行现行评级，分配下一个固定档案号，并让名称链接指向新动效的 `spec.ts`。
3. 在仓库根目录运行 `npm run docs:effects --workspace @feelcurve/web`，然后运行类型检查和 Web 测试。

### 重排顺序

1. 同时调整 `registry.ts` 和 `prompt-modules.ts`，保持两个列表顺序一致。
2. 运行 `npm run docs:effects --workspace @feelcurve/web`。索引位次、README 分类列表和验收范围会按新顺序重建。
3. 固定档案号不变；评审文档、Effect Atlas 等历史文章里的旧位次也不回写。

### 修改信息或下线

- 修改规格、接入指南或分组后重新运行生成命令，README 和索引会同步更新。
- 将 `status` 改为 `building` 或从线上注册表移除后，重新生成会把该动效移出索引、README 和公开目录。评审文档中保留档案号并改成历史记录行，不再保留 `spec.ts` 链接。
- 已下线动效若还留在 `verification-smoke.ts`，生成脚本会报错，需要同时删除对应条目。

## 命令与校验

```sh
npm run docs:effects --workspace @feelcurve/web
npm run docs:effects:check --workspace @feelcurve/web
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
```

`docs:effects:check` 不写文件，发现索引、README 目录或验收表和源文件不一致时返回非零状态。Web 测试中的 `tests/effect-docs.test.ts` 还会核对目录顺序、固定档案号唯一性、分组链接和验收批量。生成块失效时先运行 `docs:effects`，不要手改 `effect-index.md` 或两个文件里的生成区块。
