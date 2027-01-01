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
| [effect-product-review.md](effect-product-review.md) | 手工给六项分数，自动汇总 | 固定档案号来源。带 `spec.ts` 链接的现行评级行用于生成索引，历史评分行保留已用编号 |
| [离线截图版](effect-product-review.html) | 自动同步评分和参数，手工维护截图 | 内嵌双语数据，按 slug 匹配截图。[V1 存档](effect-product-review-v1.md)仅供查阅 |
| [effect-index.md](effect-index.md) | 自动生成 | 全部线上动效的目录位次、固定档案号、slug、双语名称、分组、状态、实测状态、场景数和规格路径 |
| [README.md](../../README.md#动效目录) 的动效目录 | 自动生成 | 按五个浏览分组列出全部线上动效 |
| [verification.md](../operations/verification.md#前-40-项与站点导航) 的验收表 | 自动生成 | 前 40 项的操作与预期结果，每 5 项一行 |
| [verification-smoke.ts](../../packages/web/content/effects/verification-smoke.ts) | 手工补充 | 前 40 项中需要具体数值或步骤的验收文字，按 slug 保存；没有条目的动效使用 `checklist.zh[0]` |
| [effect-atlas.md](effect-atlas.md) · [effect-roadmap.md](effect-roadmap.md) · [catalog-changes.md](catalog-changes.md) | 手工记录 | 来源、候选和批次变化，不作为当前目录总表 |

`effect-product-review.md` 是固定档案号的唯一来源。生成脚本只读取带 `../../packages/web/content/effects/<slug>/spec.ts` 链接的现行评级行，并要求每个 `live` 动效恰好对应一个未被共用的编号。新增动效时，在评审文档全部 `| NNN |` 行的最大号上加一，不要填最小空号，也不要把历史编号改给新动效。

## 常用操作

### 新增上线

1. 按[新增动效指南](adding-an-effect.md)接入规格、接入指南和两个注册表，确认 `status` 为 `live`。
2. 在[动效评级](effect-product-review.md)的 `review:rows` 区域复制一行，分配下一个固定档案号，改成新动效的 `spec.ts` 链接。按表头依次填写六个 1–5 分的整数、典型场景和中英文评语。评语用 `<br>` 分隔，单元格内避免竖线。等级、总分和参数数量会自动重算。
3. 在仓库根目录运行 `npm run docs:effects --workspace @feelcurve/web`，然后运行类型检查和 Web 测试。

### 优化已有动效

先按[动效设计与验收标准](../design/motion-quality.md)记录现状和同类参照，再用相同的默认参数、视口和操作复查卡片及详情页。默认参数有调整时，另附新默认效果。批量优化逐项写明可见变化、操作结果和未测项。

### 调整评级

- 先核对[设计验收记录](../design/motion-quality.md#交付与复评)。制作和视觉满分要有对应的操作和画面证据。评语与实际表现不符时，同步复核分数和双语评语。
- 对照[六维标准](effect-product-review.md#怎么读分数)和调参面板，先记录能调出什么差别、哪些场景合适，再填写评分。影响关键操作的问题要注明触发条件，按制作精良度的上限评分。只改评级不会改变公开目录或实测状态。
- 运行 `npm run docs:effects --workspace @feelcurve/web` 重算等级、组内次序、分布和离线版数据。复评后检查正文中的三个示例是否仍适用。
- [四批动效复评](effect-product-review.md#四批动效复评)与[原 D 级改版](effect-product-review.md#本轮升级)两张表保留当时的前后分数。离线页从 `#rNNN` 链接和紧随其后的原等级、分数列读取改版前记录，按批次链接归组。当前分数取自逐项评分。
- 四批复评的 `shots` 放默认图，`frames` 依次放旧版、操作和结果图。原 D 级的 `shots` 放结果图，`frames` 依次放旧版、起始和动作中画面。更换演示画面时保留旧版对照。
- 离线页的 `#shots` 保存各 slug 对应的 WebP 截图，值为不含前缀的 Base64 字符串。新增或替换截图时只改该项。暂无截图时保留文字和分数。不要直接改 `review:data` 生成区。

### 重排顺序

**效果库的默认推荐顺序**由 [recommendations.ts](../../packages/web/content/effects/recommendations.ts) 管理。磁吸按钮固定第一，其余 S 级按[评级表](effect-product-review.md#s-级旗舰)的次序展示。接着交错展示四批改版的 32 项和原 D 级升级的 13 项，其余按注册顺序排列。重复入选时只保留靠前的位置。

管理员可在后台「推荐排序」页面调整完整顺序，保存后立即应用到效果库分类页和详情页侧栏的默认推荐浏览，不需要重新构建前端。恢复默认会删除已保存的自定义顺序。已保存顺序中没有的新增动效按上述默认规则补在后面，已下线动效不会展示。

输入关键词后按搜索相关性排列。最近添加、使用次数、名称排序、首页精选和公开目录保持各自的顺序。复评改变 S 级名单或次序时同步更新 `flagshipSlugs`，由[文档测试](../../packages/web/tests/effect-docs.test.ts)核对。调整优化组时更新 `upgradedSlugs` 和[目录测试](../../packages/web/tests/effect-catalog.test.ts)。

**调整注册顺序**会影响目录位次、最近添加和验收范围。需要调整时按以下步骤操作。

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

`docs:effects:check` 只检查差异，发现评级汇总、离线数据、索引、README 目录或验收表与源文件不一致时返回非零状态。Web 测试还会核对评分边界、目录顺序、固定档案号唯一性、分组链接和验收批量。生成区有差异时先运行 `docs:effects`，不要手改 `effect-index.md` 或自动汇总字段。
