# FeelCurve 管理后台剩余问题交接

> **历史交接记录（2026-12-30，已归档）**　文中的 HEAD、工作区状态、测试数量、目录规模和待办均已过时，只用于追溯当时的修复范围与未测项。现行后台行为以[管理员与统计](admin.md)和[动效管理](catalog.md)为准。

2026-12-30 · 本地工作区 · [可直接转发的任务提示词](admin-agent-prompt.md)

**本轮状态：A1、A2、A3、B1、B2、B3 均已在本地复现、修复并补充回归测试。** 自动化检查、浏览器验证均通过；尚未提交 Git、推送或部署，也没有连接生产数据库。上一轮未提交修改和新增文件全部保留。

## 接手前先确认版本

审查时 HEAD 为 `2267743`，**上一轮修复和本轮修改均未提交**。先看 `git status --short`、`git diff` 和未跟踪文件。工作区包含 `packages/api/scripts/database-cli.cjs`、`packages/api/src/admin/overview-history.ts`、`packages/api/src/admin/stack-combos.ts`、`packages/api/src/analytics/tracking-start.ts`、`packages/web/scripts/verify-admin.mjs` 及相应测试。移交到另一台机器时，请提供完整工作区改动和新增文件，排除环境文件、凭据、数据库、日志和依赖目录。

上一轮已修复选错库、管理员凭据写入失败后仍改密、正常连续清理抹掉留存、无效使用筛选、小时注册量、技术栈导出、省份分项、组件搜索、MCP 耗时截断和工具明细跳转。已有回归测试通过。A1 专指清理中途失败后的重试，与连续两次正常清理是两个场景。

## 本轮状态总览

| 项目 | 状态 | 证据与剩余事项 |
| --- | --- | --- |
| A1 清理中断与重试 | 已解决 | `analytics-prune-recovery.test.cjs` 5 项；完整 API 测试通过 |
| A2 历史明细缺汇总 | 已解决 | `growth-reports.test.cjs` 历史明细补算、不可用与残缺保护用例 |
| A3 历史落地页重复计数 | 已解决 | `growth-reports.test.cjs` 同日多语言 1 人 2 PV、渠道/落地页归并、65 组先排序再截取 60 |
| B1 跨午夜退出统计 | 已解决 | `admin-pages.test.cjs` 跨午夜再浏览、仅心跳，界面/详情/CSV 一致 |
| B2 长隐藏后恢复计数 | 已解决 | 前后端心跳测试；29、30、31 分钟边界和重复恢复去重 |
| B3 采集起点与历史趋势 | 已解决 | `admin-history-completeness.test.cjs`、`admin-history-edge.test.cjs` 等 |
| C 待完善与产品决策 | 部分保留 | 见文末 C 部分；没有阻塞 A、B 的遗留故障 |

## A · 维护与统计

### A1 高 · 分批清理中断后无法继续

- **复现**　在 100 天前的同一天各写入 1 条网页复制和 1 条访问，生成汇总后只删掉复制明细，再调用 `rollupRange`：返回 `Incomplete source data`，旧汇总仍保留 1 次复制，维护脚本下一轮继续卡在同一天。缺少汇总完成标记或观察窗口、仅有 `done` 标记、同表只删一批时，都存在把头一天当成可重算日的问题。
- **修复**　`growth.service.ts` 的 `rollupDay` 在源数据下降时附带错误代码、日期和来源涨幅；`rollupRange` 增加 `tolerateIncomplete` 与 `rolledUpDays/completedDays/completedThroughDay/skippedDays/incompleteDays` 进度。`analytics-maintenance.cjs` 清理时使用宽容模式：旧日期有 D30/D7 观察窗口已结束且完整性可证明的汇总时跳过重算并保留旧汇总；缺少可靠汇总时输出 `aborted`、报告日期/原因并以 1 退出，不删除该日明细。覆盖校验按老年份要求已封闭观察窗口，近期仍要求到当天。
- **前后数据**　修复前：重算抛错，旧日 1 PV、1 次复制、1 位激活、D30 1 人的汇总无法推进清理。修复后：可靠旧日汇总逐字段保持不变，清理继续删除该日剩余明细（样例 2 条 PV 明细归零），D30 和 5 天前明细不动，维护标记写入 1 条；重跑无变化。汇总不可靠时：状态 1、无删除、无维护标记，补齐明细并重算后同一脚本成功删除全部到期明细。
- **测试**　`analytics-prune-recovery.test.cjs`（5 项）、`analytics-ops.test.cjs`；覆盖不可靠汇总中止、缺观察窗口、缺概览完整标记、同表部分删除后跳过和重复执行。
- **主要文件**　`packages/api/src/analytics/growth.service.ts`、`packages/api/scripts/analytics-maintenance.cjs`、`packages/api/scripts/analytics-preflight.cjs`、上述测试、`docs/admin/admin.md`、`docs/backend/database.md`。
- **历史数据**　已删除且没有可靠旧汇总的明细无法还原；脚本保留现有数据等待备份恢复或补录，不伪造结果。

### A2 高 · 旧日期有明细但缺汇总，增长页显示零

- **复现**　100 天前同一访客 2 条页面访问、没有当日汇总，查询该日增长报表得到 PV 0、访客 0、趋势 0；补跑 `rollupDay` 后应为 2 和 1。
- **修复**　增长报表先区分完整汇总、保留期内完整明细、旧日期可补齐明细和不存在的依据。保留期外有可信完整明细但缺汇总的日期查询前自动补算；无法证明的日期、跨 90 天边界缺失日、上期缺失日返回 `dataAvailable=false`、`unavailableDays` 和原因，界面用中英文提示且不展示数值；上期没有可靠覆盖时返回空值。旧归档只允许读取，不再用部分明细覆盖，`rollupDay` 仍拒绝下降写入。界面不再把这些天展示成 0。
- **前后数据**　修复前旧日 2 PV 显示 `0`、访客 `0`。修复后同一数据自动汇总为 PV 2、访客 1，日趋势 `pv=2, visitors=1`、`liveDetail=false`，且只生成 1 条完成标记；最近 90 天边界测试确认上期按日去重人数只返回可证明的 PV/注册，UV 与会话返回 `null`。无数据无汇总的 95 天前日期返回不可用、`unavailableDays=[该日]`、趋势为空数组；140 天前 2 位访客的归档在明细删除后仍保持 PV 2、访客 2，重算被拒绝。
- **测试**　`growth-reports.test.cjs` 的“historical detail without a summary is rebuilt…”；`admin-history-completeness.test.cjs`、`admin-history-edge.test.cjs`、`growth-analytics.test.cjs` 覆盖旧汇总、上期和 CSV。
- **主要文件**　`packages/api/src/analytics/growth.service.ts`、`packages/web/components/admin/views/GrowthView.tsx`、测试、`docs/admin/admin.md`。
- **历史数据**　既无明细也无汇总的日期无法恢复；只能标记不可用，需从备份或原始导入补数据后再汇总。

### A3 高 · 历史落地页把同一访客重复计数

- **复现**　同一天同一访客、同一渠道和首访路径，先中文后英文访问：全站访客 1，历史落地页出现两行各 1 人，前端相加显示 2；且列表在合并前截取前 60 行。
- **修复**　每日汇总和实时查询统一按“渠道 + 首访落地页”分组，不再按设备或语言拆分；聚合历史行按最终维度归并后排序再截取 60 条。旧版已按设备/语言拆分的汇总无法还原重叠访客，保留可靠 PV，把访客/新访客留空并返回 `landingHistoryComplete=false`。前端直接展示接口行，不再二次合并/截断。
- **前后数据**　修复前该样本返回 2 行、合并后显示 2 人；修复后归档与实时两条路径均为 1 行、访客 1、PV 2。65 个落地页分组的测试中，按 PV 排序后返回前 60 条：最高 `landing-64` 65 PV，最后 `landing-05` 6 PV，`landing-04` 被截掉；旧拆分汇总样例 PV 4+6 保留为 12，访客和新访客为 `null`。
- **测试**　`growth-reports.test.cjs` 新增“landing visitors merge by day, channel and landing before the top 60 limit”，同时验证实时和归档路径；旧汇总兼容断言在首条增长测试。
- **主要文件**　`packages/api/src/analytics/growth.service.ts`、`packages/web/components/admin/views/GrowthView.tsx`、`packages/api/tests/growth-reports.test.cjs`、`docs/admin/admin.md`。
- **历史数据**　旧版按设备/语言归档的落地页无法精确还原访客去重；界面提示缺失，不猜测。

## B · 时间边界和页面行为

### B1 中 · 跨午夜会话的退出次数消失

- **复现**　北京时间 23:58 进入 `/a`，次日 00:03 转到 `/b` 后退出：修复前第一天 `/a` 入口 1、退出 0，第二天 `/b` 入口 0、退出 0。退出按会话开始日筛选，页面按浏览日筛选。
- **修复**　会话仍归属开始日并保持一次；退出归属最后一次页面浏览的页面和日期。页面列表、页面详情和 CSV 使用同一口径。只跨午夜发心跳时保留最后浏览页和最后浏览日。
- **前后数据**　修复后第一天 `/a`：PV 1、入口 1、退出 0、会话 1；第二天 `/b`：PV 1、入口 0、退出 1、会话 1；两日合并每页各 1 次会话，总退出 1。CSV 中 `/a` 入口/退出为 `1/0`，`/b` 为 `0/1`。仅午夜后心跳的样例只有 1 个页面事件，停留 10 秒，退出仍记在第 1 天 `/a`。
- **测试**　`admin-pages.test.cjs` 的跨午夜再浏览、跨午夜仅心跳用例；另外覆盖旧页面记录无会话 ID 的兼容。
- **主要文件**　`packages/api/src/analytics/analytics.service.ts`、`packages/api/src/admin/content.service.ts`、`packages/api/src/admin/exports.service.ts`、`packages/api/src/admin/admin.service.ts`、`packages/api/tests/admin-pages.test.cjs`、`docs/admin/admin.md`。

### B2 中 · 标签页隐藏超过 30 分钟后，原页恢复使用没有记录

- **复现**　打开页面并活动 31 分钟无操作后，在同一路径恢复发送 15 秒有效心跳：修复前活跃人数 0、停留 0；前端恢复计时，但后端因原会话超时找不到有效会话而直接返回。
- **修复**　前端只累计前台可见时间，隐藏时长不计入；`visibilitychange` 与 `pageshow` 连续触发只结算一次。后端在会话超时后收到本标签页曾经访问过的路径的有效心跳时，按同一访客建立新会话，把当前页面作为新会话入口和退出页，并补记一次当前页 PV；同一 `eventId` 幂等，重复恢复不重复增加会话或 PV。没有历史访问的陌生心跳继续忽略。隐藏前原会话退出页和最后浏览日不变。
- **前后数据**　修复前样例：活跃 0、停留 0。修复后 31 分钟样例：会话 2、页面事件 2、停留 15 秒，实时活跃 1 人；首次 9 秒加恢复 15 秒，29/30 分钟阈值内合并为 1 个会话 24 秒，31 分钟拆成 2 个会话 `[9s, 15s]`。重复发送同一次恢复心跳仍为 2 个会话/2 条 PV，停留 15 秒；后续新心跳再累计到 30 秒。修复后的口径已写入 `docs/admin/admin.md`：恢复后的首个有效心跳补记当前页一次 PV。
- **测试**　`packages/api/tests/analytics-recovery.test.cjs`、`analytics-prune-recovery.test.cjs`、`admin-pages.test.cjs`；`packages/web/tests/page-heartbeat.test.ts`。
- **主要文件**　`packages/api/src/analytics/analytics.service.ts`、`packages/api/src/admin/content.service.ts`、`packages/api/src/analytics/tracking-start.ts`、`packages/web/lib/page-analytics.ts`、`packages/web/components/analytics/PageTracker.tsx`、测试、`docs/admin/admin.md`。
- **历史数据**　此前长隐藏恢复未写入的活动没有明细或会话依据，无法补记；修复只保证之后的恢复。

### B3 中 · 概览无法区分站点上线前和归档缺口，旧单日默认图为空

- **复现一**　新库只有今天 1 次访问：修复前全部时间 PV 1、UV 空、`pvComplete=false`，因为从 2020-01-01 起逐日要求汇总。修复二：100 天前只有 2 PV 日汇总、无小时/访问明细时，默认小时趋势返回总计 2、小时桶合计 0。
- **修复**　新增可信采集起点：新库首次有效采集写 `DailyMetric` collection marker；旧库只有保留 90 天前的已归档每日汇总时才推断起点，两者都没有时全部时间为不可用，不把当前最早明细当成历史起点。全时间范围起点决定后只检查起点之后的日期，起点之后的保留期空日按真实 0；跨日 UV 明细不全时仍为 `null` 并给出原因。只有可信日汇总而没有小时明细时默认粒度改为按天，显式请求小时返回 24 个不可用空桶并说明原因；有当天明细时继续按小时；未来小时标为未采集。概览/趋势/CSV 统一区分真实零、未采集、已归档缺项和无法计算。
- **前后数据**　新库仅今天 1 位访客访问：修复前全部时间 PV 1、UV 空、`pvComplete=false`；修复后采集起点为今天、来源 marker，全部时间 PV 1、UV 1、`pvComplete/uvComplete=true`，无缝覆盖；无 marker 且无旧归档的库全部时间为空并带 `collection_start_unavailable`。旧单日归档 PV 2：修复前默认小时桶合计 0；修复后默认 `granularity=day`、1 个桶 PV 2、UV `null` 并说明 `uv_unavailable`；显式小时为 24 个 `null` 桶及 `hourly_detail_unavailable`。混合跨天范围按日/周汇总不冒充精确去重 UV。
- **测试**　`admin-history-completeness.test.cjs`、`admin-history-edge.test.cjs`、`admin-analytics.test.cjs`、`admin-analytics.test.ts` 关联前端类型与 CSV。
- **主要文件**　`packages/api/src/analytics/tracking-start.ts`、`packages/api/src/admin/range.ts`、`packages/api/src/admin/overview-history.ts`、`packages/api/src/admin/admin.service.ts`、`packages/api/src/admin/admin.controller.ts`、`packages/api/src/admin/exports.service.ts`、`packages/web/components/admin/views/OverviewView.tsx`、`packages/web/components/admin/Charts.tsx`、`packages/web/lib/admin-types.ts`、`packages/web/lib/i18n.ts`、字体子集、测试、`docs/admin/admin.md`。
- **历史数据**　缺少可信起点且无旧归档的库，全部时间保持不可用；缺失小时明细的日期不能恢复小时分布，只能显示不可用；旧库没有 marker 但有可信 90 天前归档时可推断起点。

## C · 待验证或需要产品决定

| 项目 | 状态与下一步 |
| --- | --- |
| 维护并发与性能 | **尚未解决/待验证。** 维护脚本有独占锁和单次清理校验，本轮验证的是中断后续跑和重复执行，没有对多实例同时查询、重算、清理做压力或故障注入，也没有实测锁等待和响应时间。上线前建议用一次性库并发运行并记录耗时。 |
| 排行和导出范围 | **需产品决定。** 组件来源筛选仍只保留有该来源使用的组件，只选网页时零使用组件不自动入榜；地域 API 支持 `pageview`，界面只有全部/网页/MCP，地域 CSV 仍只含国家和中国省份。本轮未改变范围。 |
| 维护可观测性及审计 | **需产品决定。** 设置页仍只有定时配置和最近成功清理，尚无最近失败原因、耗时、备份状态或管理员操作审计。本轮维护失败已能输出 `aborted` 日期和原因，但未新增持久化日志或审计功能。 |
| 新的运营分析 | **需产品决定。** 试玩到复制、上线首周表现、下降排行等未实现；没有可靠试玩事件，不能以 PV 代替试玩。 |
| 浏览器覆盖 | **部分覆盖，待补充。** `verify-e2e.mjs` 与 `verify-admin.mjs` 通过，覆盖 10 个后台入口、两种宽度、技术栈表格/CSV、增长链路。尚未为增长不可用状态、旧日期、MCP 翻页、断网重试、主题切换和全部双语交互添加浏览器断言。 |

### 本轮发现的其他统计问题

- 除 A1–B3 外，未发现新的独立统计错误。修复 B3 时同时校正了“仅有日汇总却默认请求小时粒度”的默认选择；修复 A2 时补上上期不完整覆盖和旧归档被部分明细覆盖的保护。A3 的回归测试加入了实时与归档两条路径以及超过 60 组先排序再截取。

## D · 验证记录与交付条件

### 本轮实际命令

- `npm run prisma:generate --workspace @feelcurve/api`：通过。
- `npm run typecheck --workspace @feelcurve/web`：通过。
- `npm test --workspace @feelcurve/web`：137 项全部通过。
- `npm run build --workspace @feelcurve/web`：通过。
- `python packages/web/scripts/subset-fonts.py`：通过，重建 4 个字体子集文件。
- `npm test --workspace @feelcurve/api`：最终 47 项全部通过（含新增 A3 用例；此前 46 项另含 A1 的 5 项恢复测试）。
- 一次性 SQLite 验证库位于 `output/fc-verify-final-20261230/verify.db`，由 `prisma db push` 建表并只写入临时管理员；没有读写生产库或真实账号。

### 浏览器端到端

- `verify-e2e.mjs` 在全新一次性库通过：活动 `e2e_mya2ru1ax0q5dl` 渠道 direct、来源 verify_e2e、medium campaign、visitors 1、sessions 1、pageViews 4、effectiveCopies 2、signups 1；`registeredAfterCore=1`、`activatedUsers=1`，cohort direct/email size 1、activated 1、激活率 100%。截图和日志在 `output/fc-verify-final-20261230/`。
- `verify-admin.mjs` 通过：访问 `/admin/usage`、`/admin`、`/admin/growth`、`/admin/effects/magnetic-button`、`/admin/regions`、`/admin/mcp`、`/admin/effects`、`/admin/pages`、`/admin/users`、`/admin/settings`，`stackRows=1`、`effects=150`。
- 观察：`verify-e2e.mjs` 假设全新空库；在已有注册数据的库重跑会出现 signups 计数累积导致断言不匹配，验收请每次使用新的临时库。该现象属于脚本前提，不代表产品统计错误。

### 上线前注意

1. **无新增 Prisma schema 变更，本轮不需要新的数据库迁移。** 已有数据库仍需按此前发布要求应用 `prisma/changes/` 中的增量 SQL（尤其 `20261228_admin_analytics.sql`、`20261230_growth_analytics.sql`、`20261230_mcp_search_telemetry.sql`）；Prisma Client 已重新生成。
2. 同步发布 Web 与 API 构建产物、完整 `scripts/`（含共享 `database-cli.cjs`）和更新后的自托管字体。旧版脚本只认识 `--db=<文件>`，核对定时任务的工作目录、预检输出和最近失败记录。
3. 上线后先观察维护日志：出现 `aborted` 说明该日明细不完整且没有可靠汇总，需查明缺失来源并从备份补录后重跑；不要手工改 `done` 标记或把不可用值当作零。旧库若没有可信起点，全部时间保持不可用，等待确认历史归档或产品接受仅从确认日起统计。
4. 历史遗留的旧落地页拆分汇总只能保留 PV；已删除且无可靠汇总的明细、从未记录的长隐藏恢复活动、缺失小时明细的日期都无法重建，界面和 CSV 已按不可用/留空处理。
5. 尚未做 Go-live、备份恢复演练或生产库数据核对；任何修复性回填都应先在生产备份副本验证并另行授权。

完整修改范围以 `git status` 和 `git diff` 为准。本轮未清理工作区、未提交、未推送、未部署。
