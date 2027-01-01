import type { Localized } from "./types";

type Recommendation = { slug: string; reason: Localized };
export type EffectGuide = {
  scenarios: Localized[];
  limit: Localized;
  param: string;
  tip: Localized;
  notes: Localized[];
  related: Recommendation[];
};

const copy = (zh: string, en: string): Localized => ({ zh, en });
const link = (slug: string, zh: string, en: string): Recommendation => ({
  slug, reason: copy(zh, en),
});

export const guides: Record<string, EffectGuide> = {
  "folding-breadcrumb": {
    scenarios: [
      copy("桌面端云盘或代码仓库的长路径导航，折叠中间两级只保留开头与当前目录，点击折叠标记可选择要回退的上级文件夹，适合目录层级较深的项目。", "On a desktop cloud drive or code repository breadcrumb, collapse the two middle levels to preserve the root and current folder, letting a click on the ellipsis jump back to an ancestor in deep paths."),
      copy("移动端 H5 电商分类或笔记文件夹页的层级路径，空间有限时收起中间分类，点按折叠项展开并截断到所选层级，方便在窄屏中返回上级。", "Use it for category or notebook paths in a mobile H5 shop or notes app, folding middle levels on a narrow screen and trimming the path to the chosen ancestor when expanded."),
      copy("桌面网页版企业知识库的文档导航，从“产品”进入三级子目录后中间两级折叠成省略号，点击可跳回任一层级，适合技术文档层级较深的团队。", "In a desktop web company wiki, a three-level documentation path folds its middle levels into an ellipsis that opens a list of ancestors, useful when the folder hierarchy runs deep."),
      copy("博物馆展厅的触摸屏藏品检索机，观众沿“馆藏、年代、材质、器物”逐级浏览时中间两级收起，点按折叠处直接切到上级分类，适合展项内快速换类目。", "On a museum gallery touchscreen catalog kiosk, visitors browsing collection, era, material, and object levels see the two middle levels folded, and tapping the ellipsis jumps to an ancestor category."),
      copy("微信小程序里的连锁药房商品分类页，顾客从感冒用药进入三级分类时中间两级折叠，点按省略号选择上级分类，适合长辈在手机上快速缩小范围。", "In a WeChat mini program for a pharmacy chain, a customer browsing cold medicine through nested categories sees the middle levels folded and can tap the ellipsis to trim the path to a higher category, which helps older shoppers narrow results on a phone."),
    ],
    limit: copy("展开后按 Escape 保留全部 4 级。", "Escape keeps all four levels intact."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("折叠中间两级，按所选索引截断路径。", "Collapse the two middle levels and trim the path at the chosen index."),
      copy("点开省略号，选择上级目录让路径缩短。", "Expand the hidden path and choose a parent to shorten it."),
    ],
    related: [
      link("folder-tree", "展开目录，点选文件让高亮移到对应行。", "Open a folder and select a file to move the highlight."),
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
    ],
  },
  "date-range-picker": {
    scenarios: [
      copy("桌面端酒店预订或民宿平台选择入住与退房日期，两个端点自动排序，显示包含首尾的日期天数，另算住宿晚数，适合比较不同日期的房价与空房。", "On a desktop hotel or homestay booking flow, pick check-in and check-out dates, sort the endpoints, and show the inclusive day count separately from nights booked for comparing rates and availability."),
      copy("移动端 H5 SaaS 报表或个人记账应用的日期区间筛选，手指点选起止日期后显示天数，适合导出周报、月报和旅行预算汇总。", "Use it in a mobile H5 SaaS report or personal budgeting filter, selecting start and end dates and showing the inclusive day count for weekly, monthly, or trip summaries."),
      copy("平板端房车租赁门店的预订台，店员点选取车和还车日期，两个端点自动排序并显示含首尾的租期天数，方便当面向顾客解释费用。", "On a tablet at a camper van rental counter, the clerk selects pick-up and return dates and the picker sorts the endpoints and shows the inclusive rental days so costs are easy to explain."),
      copy("桌面端财务软件的报销审核窗口，会计点选费用所属的起止日期，区间按日期自动排序并显示天数，方便核对差旅补贴是否覆盖完整行程。", "In a desktop accounting app's expense review window, an accountant selects the start and end of the expense period and sees the sorted range with its inclusive day count to verify travel allowances."),
      copy("宠物寄养小程序里的预约页，主人点选寄养开始和接回日期，自动排列先后并显示含首尾的天数，方便比较不同寄养套餐。", "In a pet boarding mini program, an owner taps drop-off and pick-up dates, and the picker orders the endpoints and shows the inclusive day count for comparing boarding packages."),
    ],
    limit: copy("先点 7 日再点 3 日仍选中 5 天。", "Picking 7 then 3 selects five days."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("示例按周一开始排列 1 月 25 日至 2 月 7 日。第一次点按设起点，悬停或用方向键预览，第二次点按按先后排序，分两行绘制选区。Escape 恢复上次选择。", "Show January 25 through February 7 starting on Monday. Pick an anchor, preview with hover or arrow keys, and sort the endpoints on the second press. Draw a band per week. Escape restores the saved range."),
      copy("依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
    related: [
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
      link("gantt-schedule", "拖动任务条或点左右箭头改期，原位置留下淡影。", "Drag a task or use the arrows to shift dates and compare its previous slot."),
    ],
  },
  "time-adjuster": {
    scenarios: [
      copy("移动端 H5 闹钟或睡眠 App 的起床时间设置，小时按 24 小时循环、分钟以 5 分钟为步长，适合睡前快速确认闹钟。", "In a mobile H5 alarm or sleep app, set a wake-up time with hours wrapping at 24 and minutes stepping by five for a quick bedtime check."),
      copy("桌面端会议预约或医疗挂号系统的时段选择，逐小时和逐 5 分钟微调预约时间，跨过零点后自动循环并显示正确时刻。", "Use it for appointment times in a desktop meeting scheduler or clinic booking system, adjusting hours and five-minute steps with the clock wrapping correctly past midnight."),
      copy("平板端酒店前台的叫醒服务设置，点箭头调整小时和 5 分钟步长，分钟从 55 滚到 00 时小时保持不变。", "On a tablet at a hotel front desk, set a wake-up call by rolling hours and five-minute steps, with the hour unchanged when minutes wrap from 55 to 00."),
      copy("桌面端录屏应用的定时录制计划，逐小时和逐 5 分钟调整开始时间，跨过零点后自动循环到正确时刻。", "In a desktop screen recorder app, schedule a recording with hour and five-minute arrows that wrap correctly past midnight."),
      copy("医院自助挂号机的检查预约时间栏，点上下箭头调整小时和分钟，分钟按 5 分钟循环，时间显示随箭头滚动。", "On a hospital self-service appointment kiosk, adjust the exam time with arrow controls that roll hours and five-minute steps around the clock."),
    ],
    limit: copy("分钟从 55 加到 00 时小时不变。", "Moving from 55 to 00 leaves the hour unchanged."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("小时按 24 循环，分钟每次增减 5，跨过 55 时不进位。上下拖动每 20px 预览一档，松手确认。点箭头时两组数字沿相反方向滚动，行程为 travel 像素。", "Wrap hours at 24 and minutes in five-minute steps without carrying. Preview one step per 20px of vertical drag and commit on release. Reverse the digit roll for decrement, with travel in pixels."),
      copy("点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
    ],
    related: [
      link("sunrise-clock", "向上拖动升起太阳，让时钟走到正午。", "Drag upward to raise the sun and advance to noon."),
      link("date-range-picker", "依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
  },
  "file-dropzone": {
    scenarios: [
      copy("桌面端设计审稿或招聘系统上传附件与作品集，拖入或点选文件后预览最近两个文件名，放错时可以撤回最后一项，适合收集多份候选稿。", "In a desktop design review or recruiting system, drag or select attachments, preview the last two filenames, and undo the most recent addition when a file was dropped by mistake."),
      copy("移动端 H5 保险理赔或作业提交页的附件区，点按选择照片与文档，列表只显示最新两个文件名并允许撤掉最后一个，适合手机上分批补充材料。", "Use it for attachments in a mobile H5 insurance claim or homework submission, picking photos and documents, showing the last two names, and removing the latest one before submitting."),
      copy("桌面网页版建筑设计院的招标文件上传区，设计师拖入图纸和资质扫描件，列表显示最近两个文件名，传错时可撤回最后一项，适合核对整套投标资料。", "On a desktop web bid portal for an architecture firm, a designer drags in drawings and qualification scans, sees the last two filenames in the list, and can undo the latest addition when a file is wrong."),
      copy("平板端口腔诊所的分诊登记页，前台点按添加医保卡照片和转诊单，列表只显示最新两个文件名，误选时撤回末项，适合接待台快速补全病历附件。", "On a tablet at a dental clinic reception desk, staff tap to add insurance card photos and referral letters, with the latest two filenames shown and the last addition undoable before the record is saved."),
      copy("家电售后小程序的上门维修预约页，用户点按添加购买凭证和故障视频，附件区保留最近两个文件名，选错时可撤回最后一项，适合出门前补交材料。", "In a home appliance service mini program, a customer adds a purchase receipt and a video of the fault, sees the latest two filenames, and removes the last one if the wrong clip was picked before booking a visit."),
    ],
    limit: copy("添加 2 次再撤回剩 1 项，不读取或上传内容。", "Two additions and one undo leave one name without reading or uploading contents."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("仅保留最近两个文件名，撤回时移除末项。", "Keep the last two names locally and undo the last addition."),
      copy("拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
    ],
    related: [
      link("empty-library", "载入示例让文件夹翻开，两张照片依次展开。", "Load samples to open the folder and fan out two photos."),
      link("split-save", "点主键保存，展开箭头选择另存方式。", "Save directly or open the arrow menu for other options."),
    ],
  },
  "status-badges": {
    scenarios: [
      copy("桌面端内容管理系统或媒体编辑部的稿件审核流，用同一个索引切换“草稿、待审、已排期、已发布”徽标颜色与处理建议，编辑能迅速判断下一步。", "In a desktop CMS or newsroom review workflow, use one index to switch draft, in review, scheduled, and published badge colors along with the suggested next action."),
      copy("移动端 H5 物业报修或客服工单 App 的状态进度，点按推进从“待受理”到“处理中”再到“已完成”，徽标色与处理建议同步变化，适合现场人员更新。", "Use it on a mobile H5 property repair or support ticket, advancing from received to in progress to resolved while the badge color and guidance update together for on-site staff."),
      copy("桌面网页版电商履约后台的订单列表，运营点选“待付款、待拣货、已打包、已发货”查看徽标颜色与下一步处理建议，适合大促期间快速安排发货。", "In a desktop web order fulfillment console, operations staff select pending payment, to pick, packed, or shipped to see the matching badge color and next-step advice during a sales rush."),
      copy("平板端社区诊所的分诊看板，护士点按“候诊、初检、就诊中、已离院”切换徽标色与建议动作，适合候诊区高峰时协调诊室。", "On a tablet triage board in a community clinic, a nurse taps waiting, vitals taken, in consultation, or departed to switch the badge color and suggested action while coordinating rooms at peak hours."),
      copy("汽车维修小程序里的工单页，服务顾问点选“已接车、检测中、待配件、可提车”查看徽标色和处理建议，适合车主在休息区询问进度时当面说明。", "In an auto repair mini program's work order, a service advisor selects checked in, inspecting, waiting for parts, or ready for pickup to see the badge color and next action while explaining progress to a waiting customer."),
    ],
    limit: copy("连点第 2 项两次仍显示复核建议。", "Selecting the second badge twice keeps the review advice."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("三段轨道共用一个标记。按 size 设置图标大小，移动时抬升 lift 像素，用 spread 调节外圈，按阶段同步颜色、图标和建议。", "Move one marker along three stops. Size the icon with size, raise it by lift pixels, and set the halo with spread. Update the color, icon, and next action together."),
      copy("切换审核状态，标记沿进度线跳到下一步。", "Choose a review stage to move its marker along the track."),
    ],
    related: [
      link("event-timeline", "点时间节点，进度线延伸到对应记录。", "Pick a time to extend the line to that event."),
      link("gantt-schedule", "拖动任务条或点左右箭头改期，原位置留下淡影。", "Drag a task or use the arrows to shift dates and compare its previous slot."),
    ],
  },
  "sortable-table": {
    scenarios: [
      copy("桌面端电商后台或仓储系统的库存表格，点按库存量或销量列排序，每行按稳定的行标识计算纵向位移，数据更新时行位置平滑换位而不跳到页面顶部。", "On a desktop e-commerce admin or warehouse inventory table, sort by stock or sales and move rows with stable ID-based offsets so values change position smoothly without jumping to the top."),
      copy("移动端 H5 销售排行榜或门店库存清单，手指点按表头按数量排序，商品行在窄屏中上下交换位置，适合快速找出最高销量或最低库存。", "Use it in a mobile H5 sales leaderboard or store stock list, tapping the header to sort by count while rows swap vertically to surface top sellers or low stock."),
      copy("桌面网页版采购管理后台的供应商报价表，采购员点按单价或交期列排序，各报价行平滑换位，适合在多家供应商之间比较成本与到货速度。", "In a desktop web procurement console, a buyer taps the unit price or lead time heading to reorder supplier quotes while rows slide into place, making cost and delivery comparisons easier."),
      copy("平板端高校实验室的仪器台账，管理员点按“剩余校准天数”列排序，设备行上下换位，方便安排下周的送检顺序。", "On a tablet in a university lab, the equipment manager sorts the instrument list by days remaining until calibration so rows swap in order and next week's checks are easy to schedule."),
      copy("音乐培训小程序里的学员成绩表，钢琴老师点按“练习次数”或“考级分数”列排序，学员行上下交换，方便课后挑出进度落后的孩子。", "In a music school mini program, a piano teacher sorts students by practice count or exam score, watching rows swap vertically to spot who needs extra help after class."),
    ],
    limit: copy("同一表头点 2 次后顺序反转。", "Two presses on one heading reverse the order."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("按数值排序，用稳定的行标识计算纵向位移。", "Sort numerically and compute vertical offsets by stable row ID."),
      copy("点列表头，整行滑到新的排名。", "Press a column heading to slide rows into rank order."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("uptime-history", "切换设备查看七日在线率，点柱子核对告警。", "Switch devices and select a day to check uptime alerts."),
    ],
  },
  "folder-tree": {
    scenarios: [
      copy("桌面端设计工具的素材库或代码编辑器的文件目录树，展开文件夹后才把子项加入键盘焦点顺序，收起时保留当前选中的文件，适合整理多层素材。", "In a desktop design tool asset library or code editor file tree, expose child items to keyboard focus only while their folder is open and keep the selected file when collapsing."),
      copy("移动端 H5 云笔记或在线课程资料目录，点按文件夹展开子章节，收起后仍保留上次选中的资料，适合在手机上浏览课程附件。", "Use it in a mobile H5 cloud notebook or course materials folder tree, tapping to expand child lessons and keeping the previously selected file when a folder closes."),
      copy("桌面端电子书管理软件的目录树，读者展开作者文件夹查看书目，收起后仍保留当前选中的书，适合整理上千本藏书。", "In a desktop e-book manager's folder tree, a reader expands an author folder to see titles, and collapsing it keeps the selected book highlighted while organizing a large library."),
      copy("平板端律所的案卷应用里，律师展开客户文件夹查看合同与证据，收起文件夹时保留选中的文件，适合开庭前在座位上快速核对材料。", "On a tablet in a law firm's case archive, an attorney expands a client folder to review contracts and exhibits and keeps the selected document when the folder collapses before a hearing."),
      copy("连锁门店的设备维护小程序里，店员展开“冷柜、制冰机、烤箱”等节点查找手册，收起后选中条目仍在，适合打烊前按步骤检修。", "In a store equipment mini program, staff expand folders for freezers, ice machines, and ovens to reach maintenance manuals, and the selected file stays active when a folder closes during closing-time checks."),
    ],
    limit: copy("选第 2 项后折叠再展开，选中状态保留。", "The second file stays selected after closing and reopening."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("只在展开时开放子项焦点，保留选中文件。", "Expose child controls only while open and preserve the selection."),
      copy("展开目录，点选文件让高亮移到对应行。", "Open a folder and select a file to move the highlight."),
    ],
    related: [
      link("folding-breadcrumb", "点开省略号，选择上级目录让路径缩短。", "Expand the hidden path and choose a parent to shorten it."),
      link("multi-select-menu", "展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
    ],
  },
  "split-resizer": {
    scenarios: [
      copy("桌面端代码编辑器或建站工具的分屏预览，拖动中间分界线调整左侧代码区与右侧预览区的宽度占比，双击分界线恢复等分，适合边写边看效果。", "In a desktop code editor or site builder split preview, drag the divider to change the share between code and preview and double-click it to restore equal panes."),
      copy("桌面端双语对照阅读或翻译工作台，左右并排显示原文与译文，拖动中缝调节阅读宽度，双击还原对半布局，适合校对长文档。", "Use it in a desktop bilingual reading or translation workspace, dragging the center split to resize the source and translation panes and double-clicking to restore an even split."),
      copy("桌面网页版投研平台的行情页，分析师拖动左右分隔线调整自选列表和走势图的宽度，双击分隔线恢复等分，适合长时间盯盘。", "On a desktop web market research page, an analyst drags the divider to change the balance between the watchlist and the price chart, then double-clicks it to return to an even split."),
      copy("平板端烹饪教学应用的备料页，用户用手指拖动分隔线放大左侧食材清单或右侧步骤视频，查看细节后再拖回来，适合厨房里边做边看。", "In a tablet cooking lesson app, a home cook drags the divider by finger to widen the ingredient list or the step video and drags it back while following a recipe."),
      copy("桌面端字幕翻译软件的校对窗口，译者拖动分隔线调整原文与译文的左右宽度，双击恢复对半，适合逐句校对长视频字幕。", "In a desktop subtitle editor, a translator drags the divider to resize the source and translated subtitle columns and double-clicks to restore equal widths while proofreading a long video."),
    ],
    limit: copy("拖到边缘仍给另一栏留出 20%。", "At either edge the smaller pane keeps 20%."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("按容器宽度计算左栏占比，双击恢复等分。", "Derive the left share from container width and double-click for equal panes."),
      copy("拖动分隔线，左右两栏同步伸缩。", "Drag the divider to resize both panes."),
    ],
    related: [
      link("revision-diff", "切换布局，看原句里的两处改动分到左右两栏。", "Switch layouts to move inline edits into before and after columns."),
      link("view-flip", "点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
  },
  "shortcut-recorder": {
    scenarios: [
      copy("桌面端代码编辑器或设计工具的键位设置页，用户按下修饰键加字母录入自定义快捷键，只接收有效组合并忽略自动重复。", "In a desktop code editor or design tool keymap settings, record a modified letter as a custom shortcut while accepting only valid combinations and ignoring key repeats."),
      copy("桌面端团队协作 SaaS 或浏览器扩展的快捷键偏好面板，录制组合键时暂停重复触发，再次点击即可重新绑定。", "Use it in a desktop collaboration SaaS or browser extension shortcut preferences panel, pausing repeat triggers during recording and allowing another click to rebind."),
      copy("桌面端视频剪辑应用的快捷键设置页，聚焦录制框后按下 Ctrl+Shift+L 显示键帽，按 Escape 可取消本次录制。", "In a desktop video editing app's shortcut settings, focus the recorder, press Ctrl+Shift+L to show the keycaps, and cancel recording with Escape."),
      copy("平板外接键盘的远程桌面应用键位面板，按下修饰键加字母才会录入，单按 Shift 不生成键帽。", "On a tablet with a keyboard attached, record a modified letter in a remote desktop app's keymap panel while pressing Shift alone records nothing."),
      copy("嵌入在企业门户里的知识库快捷操作设置，点录制框后按组合键显示键帽，长按产生的重复按键会被忽略。", "In a knowledge base's shortcut settings embedded in a company portal, focus the recorder, press a chord to reveal keycaps, and ignore key repeats."),
    ],
    limit: copy("单按 Shift 不录入，Escape 撤销本次录制。", "Shift alone records nothing and Escape cancels recording."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("只在录制按钮聚焦且已开始录制时接收修饰键加字母。按按下顺序显示键帽，按 stagger 错开，倾斜 tilt 度并落下 travel 像素。忽略重复，失焦或 Escape 保留旧组合。", "Only capture modifiers plus a letter while the focused button is recording. Render keys in press order with stagger delays, tilt degrees of rotation, and travel pixels of drop. Ignore repeats and keep the previous chord on blur or Escape."),
      copy("点录制后按组合键，或点试按查看键帽落下。", "Record a shortcut or tap Try to see the keys land."),
    ],
    related: [
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "split-save": {
    scenarios: [
      copy("桌面端在线文档或协作编辑器的保存按钮，主区域直接保存当前版本，右侧箭头展开另存副本、导出等选项，选择后菜单收起并归还焦点。", "Use it in a desktop online document or collaborative editor, where the main area saves the current version and the arrow opens save a copy or export, then returns focus after selection."),
      copy("桌面端低代码平台或设计工具的保存与发布操作，主按钮保存当前草稿，下拉菜单提供发布、生成模板等次级动作，避免误触。", "Use it in a desktop low-code platform or design tool, where the primary button saves the draft and the menu offers publish or create template as secondary actions to avoid mistakes."),
      copy("桌面端矢量插画应用的保存按钮，主区域直接保存当前文件，右侧箭头展开“另存副本、导出 SVG”等选项，选择后菜单收起并把焦点还给按钮。", "In a desktop vector illustration app, the main Save area saves the file while the arrow opens Save a Copy and Export SVG, then closes and returns focus after selection."),
      copy("平板端笔记应用的保存操作，手指点按主区域保存笔记，点按箭头展开另存为模板或导出 PDF，菜单选择后焦点回到保存按钮。", "In a tablet notes app, tapping the main area saves the note and the arrow opens Save as Template or Export PDF, returning focus to the button after a choice."),
      copy("桌面端学校教务后台的通知编辑页，主按钮保存草稿，右侧箭头提供发布通知和创建模板，管理员选完后菜单收起，减少误发布。", "In a desktop school admin console notice editor, the primary button saves the draft and the arrow offers Publish Notice and Create Template, closing with focus restored so admins avoid accidental publishing."),
    ],
    limit: copy("按 Escape 关闭菜单，保存次数不变。", "Escape dismisses the choices without incrementing saves."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("主操作和菜单触发器分开，选择后收起并归还焦点。", "Separate the primary action from the menu trigger and restore focus after selection."),
      copy("点主键保存，展开箭头选择另存方式。", "Save directly or open the arrow menu for other options."),
    ],
    related: [
      link("expanding-search", "点图标展开输入框，关闭后收回。", "Expand an icon into a search field and close it again."),
      link("file-dropzone", "拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
    ],
  },
  "period-bars": {
    scenarios: [
      copy("桌面端 SaaS 访问统计或运营周报的六根柱状图，所有柱共用固定上限，合计取当前序列之和，适合比较六段周期的访问量并了解总量。", "Use it for six visit periods in a desktop SaaS report, scaling all bars against one fixed maximum and summing the active series so period sizes and total are easy to compare."),
      copy("移动端 H5 家庭能耗或门店用电汇总，六根柱展示连续六天或六周的用量，切换数据后柱高与合计同步更新，适合节能回顾。", "On a mobile H5 home energy or store electricity summary, show six days or weeks as bars against a shared range with the total updating alongside the active series."),
      copy("桌面端工厂排产软件的班组看板，主管在六根柱上对比连续六个班次的产量，切换生产线时柱高与合计同步更新，适合早会复盘产能。", "In a desktop factory planning app, a supervisor compares output across six shifts as six bars and switches production lines to update the bars and total together during morning reviews."),
      copy("平板端连锁餐厅的店长日报，店长查看六天营业额柱状图和合计，切换午市与晚市序列，适合打烊后快速总结一周经营。", "On a tablet dashboard for a restaurant manager, six daily revenue bars share one scale and the total updates when switching between lunch and dinner series at closing time."),
      copy("博物馆大厅触摸屏上的展厅人流看板，观众切换六个展厅查看过去六天的参观人数，柱高按统一上限绘制并显示合计，适合了解各展厅热度。", "On a museum lobby touchscreen, visitors switch among six galleries to compare six days of visitor counts, with bar heights on a shared scale and the total shown alongside."),
    ],
    limit: copy("切回第 1 组恢复原先的 21。", "Returning to the first series restores 21."),
    param: "height",
    tip: copy("把柱高上限从 42px 调到 80px，对比两次操作的变化。", "Compare the same action with maximum height set to 42px and 80px."),
    notes: [
      copy("以 9 kWh 对应 height 像素。每根柱上方显示用量，下方显示时段。切换周期时重新计算合计并突出峰值。悬停或聚焦可预览，移出后恢复选择。", "Scale 9 kWh to height pixels. Show values above each bar and period labels below. Recompute the sum and highlight the peak on period changes. Preview on hover or focus, then return to the selection."),
      copy("切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
    ],
    related: [
      link("uptime-history", "切换设备查看七日在线率，点柱子核对告警。", "Switch devices and select a day to check uptime alerts."),
      link("radar-profile", "切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
  },
  "command-palette": {
    scenarios: [
      copy("桌面端 SaaS 后台或开发者文档站的命令菜单，输入关键词过滤常用操作与页面入口，方向键循环选择，Escape 清空查询。", "In a desktop SaaS admin or developer docs site, filter common actions and pages from a command menu, wrap arrow-key selection, and clear the query on Escape."),
      copy("桌面端效率工具或项目管理应用的全局快捷面板，输入时重置选中索引，快速跳转到任务、项目和设置。", "Use it as a global quick panel in a desktop productivity tool or project management app, resetting the selected index while typing so tasks, projects, and settings are quick to reach."),
      copy("桌面端代码编辑应用的命令面板，输入“主题”筛选命令，方向键循环移动高亮，回车执行选中的命令，Escape 清空查询。", "In a desktop code editing app, open the command palette, type a keyword to filter commands, cycle the highlight with arrow keys, and press Enter to run the selected one."),
      copy("桌面端浏览器扩展的侧边栏命令面板，输入关键词筛选客服操作，方向键循环选择，回车运行高亮项。", "In a customer support browser extension's side panel, filter help actions by keyword, wrap arrow-key selection, and run the highlighted action with Enter."),
      copy("平板外接键盘的在线文档应用，呼出命令面板后输入关键词筛选插入表格等操作，回车执行，零匹配时不会误触发。", "On a tablet with a keyboard in an online docs app, open the command palette, filter actions such as insert table, and press Enter to run a match while zero matches do nothing."),
    ],
    limit: copy("结果为 0 时回车不执行命令。", "Enter does nothing with zero matches."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("过滤后重置索引，方向键循环，Escape 清空。", "Reset the index on filtering, wrap arrow navigation, and clear on Escape."),
      copy("输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
    ],
    related: [
      link("shortcut-recorder", "点录制后按组合键，或点试按查看键帽落下。", "Record a shortcut or tap Try to see the keys land."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "light-pad": {
    scenarios: [
      copy("移动端或平板智能灯 App 的 H5 调光面板，手指在色温亮度盘上拖动，横向改变冷暖、纵向改变亮度，适合客厅、书房和卧室灯具。", "In a mobile or tablet H5 smart lighting app, drag across the pad to adjust warmth horizontally and brightness vertically for living room, study, or bedroom lamps."),
      copy("桌面端摄影后期或视频调色工具的色彩校正面板，用鼠标在色温与亮度二维区域取点，适合批量统一白平衡和画面明暗。", "Use it in a desktop photo editor or video color correction panel, where a pointer pick sets temperature and brightness together for consistent white balance across a batch."),
      copy("桌面端智能台灯控制应用里，用户在色温亮度面板上拖动取点，横向调冷暖、纵向调亮度，为晚间阅读设定合适的灯光。", "In a desktop smart desk lamp app, users drag across the pad to set warmth horizontally and brightness vertically for evening reading light."),
      copy("酒店客房床头的触控屏，住客在二维调光区拖动设置冷暖与明暗，横向越过冷白、纵向拉高亮度，找到睡前喜欢的灯光。", "On a hotel bedside touchscreen, guests drag across the light pad to adjust warmth horizontally and brightness vertically for a comfortable pre-sleep light."),
      copy("摄影棚灯光小程序里，助理拖动色温亮度盘设定灯组的色温和亮度，方便拍摄前快速匹配场景氛围。", "In a photo studio lighting mini program, assistants drag across the pad to set color temperature and brightness for the light rig before a shoot."),
    ],
    limit: copy("中心显示 4600K 和 50%，取消后回到拖前值。", "The center reads 4600K and 50% and cancellation restores both values."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("横向从 2700K 调至 6500K，纵向向上调亮。拖动时标记、十字线、灯泡和读数直接跟手。方向键每次调 1%，回车回到中心。只在键盘调节和取消复位时用 duration 过渡。", "Map horizontal travel to 2700–6500K and upward travel to brightness. Track the pointer directly with the marker, guides, bulb, and values. Use 1% arrow steps and Enter to reset. Apply duration to keyboard changes and cancellation only."),
      copy("在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
    ],
    related: [
      link("sunrise-clock", "向上拖动升起太阳，让时钟走到正午。", "Drag upward to raise the sun and advance to noon."),
      link("aperture-control", "拖动光圈刻度，叶片转动并改变进光孔径。", "Slide the aperture scale to rotate blades and resize the opening."),
    ],
  },
  "revision-diff": {
    scenarios: [
      copy("桌面端法务合同或品牌文案审阅页的版本对比区，保留删除线与新增标记，切换排布时方便核对修改内容。", "On a desktop legal contract or brand copy review page, keep deletion and insertion marks visible while changing the layout so edits stay easy to verify."),
      copy("桌面端媒体编辑部或设计系统文档的发布前校对页面，对照旧版与新版文案，只改变排布并保留新增、删除状态。", "On a desktop pre-publication proofing page for an editorial team or design system docs, compare old and new copy while preserving insertion and deletion states."),
      copy("桌面端合同管理应用的条款修订页，切换行内与分栏对比，删除线和新增标记都保留，法务能逐句核对改动。", "In a desktop contract management app, switch a clause between inline and side-by-side comparison while deletion and insertion marks stay visible for legal review."),
      copy("平板端新闻编辑部的稿件校对页，点按切换对比方式，修改处的删除线和新增标记仍在，方便会上确认。", "On a tablet in a newsroom, tap to switch proof layouts for an article revision and keep both edit marks visible during the meeting."),
      copy("桌面端管理后台的公告审批页，切换行内与分栏视图时，新增和删除标记始终保持可见。", "In a desktop admin console's announcement approval view, switch revision views and keep added and removed text marked in either layout."),
    ],
    limit: copy("切换 2 次后两处标记都还在。", "Both marks remain after two switches."),
    param: "gap",
    tip: copy("把栏间距从 4px 调到 20px，对比两次操作的变化。", "Compare the same action with column gap set to 4px and 20px."),
    notes: [
      copy("行内显示完整句子，切换时保留同一对 del 和 ins 元素，移到间距为 gap 的原文和修订栏。用 shift 调整纵向位置，用 stagger 错开两处改动。", "Keep the same del and ins nodes as the sentence splits into before and after columns separated by gap. Use shift for the vertical offset and stagger for the delay between edits."),
      copy("切换布局，看原句里的两处改动分到左右两栏。", "Switch layouts to move inline edits into before and after columns."),
    ],
    related: [
      link("split-resizer", "拖动分隔线，左右两栏同步伸缩。", "Drag the divider to resize both panes."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "gantt-schedule": {
    scenarios: [
      copy("桌面端项目管理系统或活动执行后台的一周排期，五列等分工作日，任务条宽度包含首尾两天，方便核对上线、彩排和交付的工期。", "In a desktop project management or event operations schedule, divide a work week into five equal columns and size task bars to include both endpoints for launch or delivery planning."),
      copy("移动端 H5 装修施工或婚礼筹备时间表，把五天的任务排进五列甘特图，手指横向查看各工序起止，适合现场快速确认工期是否重叠。", "Use it in a mobile H5 renovation or wedding planning schedule, placing five days of tasks in five columns and checking start and end dates for overlapping work on site."),
      copy("平板端影视剧组的通告排期，制片主任把五天的拍摄任务排进五列甘特图，点按任务条展开起止日期，适合外景地现场核对演员档期。", "On a tablet call sheet for a film crew, the production coordinator places five shooting days across five columns and taps a task bar to reveal its start and end dates on location."),
      copy("桌面端实验室的周实验排期软件，研究员给五天的培养与检测任务设定起止，条形按含首尾的天数延伸，方便确认设备是否撞档。", "In a desktop app for lab scheduling, a researcher lays out five days of culture and testing tasks, with bars sized to include both endpoints so equipment conflicts are easy to spot."),
      copy("烘焙小程序里的节日礼盒生产计划，店主把五天的接单、烘烤、包装和配送排在五列时间轴上，手指点按任务条查看起止，适合备货前检查工序重叠。", "In a bakery mini program's holiday gift box plan, the owner maps order cutoff, baking, packing, and delivery across five columns and taps each bar to check its dates before production starts."),
    ],
    limit: copy("第 2 项从第 2 天排到第 4 天，占 60%。", "The second task spans days 2 through 4 and fills 60%."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("五天等宽，三项任务初始为 1–2、2–4、4–5 日。按整天拖动或用方向键平移，保持工期，取消拖动恢复原位。radius 控制圆角，lift 控制抬升，trail 控制上次位置的透明度。", "Start tasks on days 1–2, 2–4, and 4–5 of five equal columns. Drag or use arrows to shift by whole days. Preserve length and roll back canceled drags. Set rounding with radius, lift the selection by lift, and use trail for the old slot’s opacity."),
      copy("拖动任务条或点左右箭头改期，原位置留下淡影。", "Drag a task or use the arrows to shift dates and compare its previous slot."),
    ],
    related: [
      link("event-timeline", "点时间节点，进度线延伸到对应记录。", "Pick a time to extend the line to that event."),
      link("date-range-picker", "依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
  },
  "comment-feed": {
    scenarios: [
      copy("桌面端设计审稿或文档协作页面的批注列表，提交前自动去掉首尾空白，累计意见数量并只展示最新两条，适合多人评审时聚焦近期反馈。", "In a desktop design review or document collaboration page, trim each submitted comment, count all entries, and show only the latest two so reviewers focus on recent feedback."),
      copy("移动端 H5 客服工单或物业报修的跟进记录，工作人员每回复一条就累加数量，列表保留最新两条沟通内容，适合现场快速查看处理进展。", "Use it in a mobile H5 support ticket or property repair thread, counting each reply and keeping the newest two messages visible for quick updates on site."),
      copy("桌面网页版线上研讨会的问答栏，参会者输入问题后回车提交，页面累计提问总数并只显示最新两条，适合主持人聚焦当前话题。", "In a desktop web webinar Q&A panel, attendees type a question and press Enter, with the total count accumulating and only the latest two entries visible so the host can stay on topic."),
      copy("美术馆出口的平板留言台，观众用屏幕键盘写下观展感受后回车提交，页面统计留言总数并展示最近两条，适合收集现场反馈。", "On a tablet guestbook at a gallery exit, visitors type a short reflection on the on-screen keyboard and press Enter, while the total count grows and the latest two notes stay visible."),
      copy("健身教练小程序里的学员打卡区，学员提交当日训练或饮食记录，教练端累计条数并只看到最近两条，适合随时跟进恢复情况。", "In a fitness coaching mini program, clients submit daily training or meal notes while the feed counts every entry and keeps only the newest two visible for the coach to review recovery."),
    ],
    limit: copy("提交空格不增加条数，中文选词回车不发送。", "Whitespace and Enter during composition add no replies."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("去掉首尾空白，累计条数并展示最新两条。", "Trim each entry, count submissions, and show the latest two."),
      copy("输入批注并回车，新消息从下方浮入。", "Type a comment and press Enter to bring it in from below."),
    ],
    related: [
      link("reply-thread", "展开子回复，再输入文字把回复挂到原文下。", "Expand a thread and add a reply beneath its parent."),
      link("avatar-group", "点头像或按方向键，当前成员浮起并显示分工。", "Choose an avatar or use arrow keys to raise it and reveal the role."),
    ],
  },
  "radar-profile": {
    scenarios: [
      copy("桌面端人力资源或团队管理系统的能力雷达图，按上右下左四项百分比计算半径，用来比较团队成员在沟通、执行、协作与复盘上的差异。", "On a desktop HR or team management dashboard, scale top, right, bottom, and left radii by four percentages to compare communication, execution, collaboration, and review skills."),
      copy("移动端 H5 室内环境检测或运动能力自测的四维图，按温度、湿度、光照、空气质量或四项体能指标的百分比展示当前状态，适合现场快速判断。", "Use it in a mobile H5 room environment check or fitness self-test, scaling four radii by temperature, humidity, light, and air quality or four physical metrics for a quick read."),
      copy("音乐学校桌面端学员档案里的四维评估页，老师切换学生查看听音、节奏、识谱、表现力的评分雷达，适合期末给家长讲进步。", "In a desktop app for music school student records, a teacher switches between students to compare four scores for ear training, rhythm, sight-reading, and expression on a radar chart before parent meetings."),
      copy("平板端温室大棚的环境监测面板，种植户切换棚区查看温度、湿度、光照、土壤四项百分比轮廓，四个顶点沿各自轴变化，适合巡查时快速判断哪项偏弱。", "On a tablet in a greenhouse, a grower switches zones to compare temperature, humidity, light, and soil moisture on a four-axis radar chart and see which factor runs low during inspections."),
      copy("连锁咖啡巡检小程序里的门店评分页，督导切换门店比较卫生、陈列、出品、服务四项得分，顶点随百分比移动，适合区域例会上横向对比。", "In a coffee chain inspection mini program, a supervisor switches stores to compare four scores for cleanliness, displays, drinks, and service as the radar vertices move with each percentage."),
    ],
    limit: copy("第 2 组顶部从 80% 缩至 40%。", "The second profile reduces the top radius from 80% to 40%."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("按采光、湿度、静谧、通风的百分比分别计算上右下左的半径。顶点、填色轮廓与读数条同速变化。用虚线和短刻度标记上一组数值。", "Map light, humidity, quiet, and airflow to the top, right, bottom, and left radii. Animate vertices, the filled profile, and bars in sync. Keep a dashed outline and ticks for the last sample."),
      copy("切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("uptime-history", "切换设备查看七日在线率，点柱子核对告警。", "Switch devices and select a day to check uptime alerts."),
    ],
  },
  "waveform-seek": {
    scenarios: [
      copy("桌面端播客网站或在线音频编辑器的播放进度区，显示声音波形并随播放时间推进，拖动波形可跳转到新的时间点。", "Use it on a desktop podcast site or online audio editor, where a waveform shows playback progress and dragging lets listeners jump to another point in the episode."),
      copy("移动端 H5 音乐试听或语音备忘录预览页，手指拖动波形定位播放起点，窄屏里也能看清段落起伏，适合样例试听和采访整理。", "In a mobile H5 music preview or voice memo page, drag the waveform to seek while the peaks remain readable on a narrow screen, useful for sample clips and interview review."),
      copy("桌面端访谈转写应用的录音回放条，转写员拖动波形定位被访者说话的段落，播放时波形按时间依次点亮，便于校对文字。", "In a desktop transcription app, editors drag the waveform to seek to a speaker's sentence while playback lights the waveform in sequence for proofreading."),
      copy("平板端 H5 英语听力练习页的音频进度条，学生拖动波形跳到对话关键句反复听，窄屏上也能看清段落起伏。", "On a tablet H5 English listening exercise, students drag the waveform to replay a key line in a conversation while peaks stay readable on the narrow screen."),
      copy("古琴教学小程序的示范音频页，学员拖动波形定位指法示范段落，点击播放后波形随时间推进点亮。", "In a guqin lesson mini program, students drag the waveform to find a fingering demonstration and press play to watch progress light up over time."),
    ],
    limit: copy("暂停后拖到 50%，进度保持在中点。", "Seeking to 50% while paused holds the midpoint."),
    param: "height",
    tip: copy("把柱高上限从 42px 调到 80px，对比两次操作的变化。", "Compare the same action with maximum height set to 42px and 80px."),
    notes: [
      copy("用 56 根波形柱和游标显示进度。可见时每 period 毫秒循环一轮。拖动时暂停计时并放大游标附近的波形，松手从新位置继续，取消则恢复。减少动态效果时点按前进 10%。", "Draw 56 bars and a playhead. Loop every period milliseconds while visible. Freeze the clock and magnify nearby bars while seeking. Resume from the selected position or restore it on cancellation. With reduced motion, advance 10% per press."),
      copy("点播放让波形逐段亮起，拖动可跳转。", "Play to light the waveform in sequence or drag to seek."),
    ],
    related: [
      link("mute-memory", "静音时保留音量位置，点恢复让声波重新展开。", "Mute to keep a volume marker and restore to expand the waveform."),
      link("decibel-meter", "拖动增益，指针摆入红区后亮起峰值灯。", "Slide the gain to swing the needle and light the peak warning."),
    ],
  },
  "multi-select-menu": {
    scenarios: [
      copy("桌面端 SaaS 数据报表的筛选条件菜单，勾选多个地区、渠道或产品线时保持菜单展开，顶部总数按唯一选项计算，方便连续调整多维条件。", "In a desktop SaaS report filter, keep the menu open while checking multiple regions, channels, or product lines and count distinct selected options for handling several filters in a row."),
      copy("移动端 H5 邮件或消息应用的收件人分组选择，勾选多个部门或联系人组时菜单不收起，选中数量实时更新，适合群发通知前确认名单。", "Use it in a mobile H5 mail or messaging recipient picker, keeping the menu open while selecting departments or groups and updating the distinct count before sending a group notice."),
      copy("桌面端播客制作软件的发布面板，主播勾选多个分发平台时菜单保持展开，顶部按唯一平台数计数，方便一次调整整期节目的分发范围。", "In a desktop podcast app's publishing panel, a host checks several distribution platforms while the menu stays open and the distinct count updates above, making it easy to set an episode's reach."),
      copy("平板端二手房经纪的房源搜索页，经纪人勾选“带车位、有电梯、南北通透”等条件时菜单不收起，选中总数实时累加，适合带客户看房前缩小范围。", "On a tablet used by a real estate agent, a property search menu stays open while parking, elevator, and south-facing windows are checked, with the count updating before showing homes to a client."),
      copy("活动搭建小程序的设备清单里，策划勾选多组桁架、桌椅和灯光时下拉菜单保持展开，顶部显示已选组数，适合婚礼前一次配齐物料。", "In an event rental mini program, a planner checks multiple truss, table, and lighting add-ons while the menu stays open and the count of distinct items updates before a wedding order is confirmed."),
    ],
    limit: copy("选中 2 项后取消 1 项，收起仍显示 1。", "Check two and uncheck one to keep a count of one when closed."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("用唯一选项集合计算总数，勾选时保持展开。", "Count distinct choices and keep the menu open during selection."),
      copy("展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
    ],
    related: [
      link("transfer-list", "选中成员后点箭头，沿弧线移入另一栏。", "Select members and use an arrow to move them along an arc."),
      link("permission-matrix", "点列名批量切换权限，或逐格勾选。", "Toggle a permission column or change one cell at a time."),
    ],
  },
  "event-timeline": {
    scenarios: [
      copy("桌面端行业大会官网的日程时间线，把签到、主题演讲和闭幕安排在三个等距节点上，分别对应开始、过半和结束，方便参会者快速了解流程。", "On a desktop conference site, place check-in, keynote, and closing at three evenly spaced timeline nodes representing start, midpoint, and end for a quick event overview."),
      copy("移动端 H5 电商物流或家电维修的进度追踪，用三个等距节点显示已下单、运输中或维修中、已完成，适合用户随时查看订单走到哪一步。", "Use it in a mobile H5 shipment or appliance repair tracker with three evenly spaced nodes for ordered, in transit or repairing, and completed so customers can see progress at a glance."),
      copy("汽车工厂参观大厅的触摸屏，访客点按冲压、焊装、总装三个时间节点，进度线延伸到对应环节，了解厂区参观流程。", "On a touchscreen in an auto factory visitor center, guests tap the stamping, welding, and final assembly nodes and the progress line extends to the chosen stage for an overview of the tour."),
      copy("桌面网页版大学申请系统的进度页，申请人点按提交申请、材料审核、录取结果三个节点，进度线停在对应阶段，适合随时查看申请状态。", "On a desktop web university application tracker, an applicant taps the submit, review, and decision nodes and sees the progress line reach that stage to understand the status of the application."),
      copy("宠物美容小程序的订单追踪页，主人点按送达、洗护中、可取回三个节点，进度线延伸到对应位置，适合下班前判断何时去接猫。", "In a pet grooming mini program, an owner taps dropped off, grooming, and ready for pickup to extend the progress line to the current stage before planning the trip to collect a cat."),
    ],
    limit: copy("从末项返回中间，线长恢复到 50%。", "Returning from the last event to the middle restores 50%."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("三个节点等距，进度分别为 0%、50% 和 100%。配送车与进度线共用缓动，返回时车头掉转，经过 duration 的 62% 后淡入状态。", "Place three stops at 0%, 50%, and 100%. Move the van and progress line with the same easing. Turn the van on reversal and fade in the status after 62% of duration."),
      copy("点时间节点，进度线延伸到对应记录。", "Pick a time to extend the line to that event."),
    ],
    related: [
      link("gantt-schedule", "拖动任务条或点左右箭头改期，原位置留下淡影。", "Drag a task or use the arrows to shift dates and compare its previous slot."),
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
    ],
  },
  "uptime-history": {
    scenarios: [
      copy("桌面端 SaaS 服务状态页或运维监控面板的七日在线率柱状图，切换服务器时保留当前查看的日期索引，方便比较同一日期不同设备的稳定性。", "On a desktop SaaS status page or operations dashboard, show seven daily uptime bars and keep the selected day when switching servers to compare reliability on the same day."),
      copy("移动端 H5 智能路由器或光伏逆变器监控 App，用七根柱显示设备每日在线情况，切换设备时仍停在上次查看的日期，适合巡检多台设备。", "Use it in a mobile H5 smart router or solar inverter monitor, scaling seven bars by daily uptime and retaining the day index across devices during inspections."),
      copy("桌面端运维工具里的无线接入点监控，技术员点选某天查看在线率，切换楼层接入点时保留当前日期索引，方便对比同一位置不同 AP 的稳定性。", "In a desktop IT monitoring app for Wi-Fi access points, a technician selects a day and switches between floor access points while the same day stays selected to compare stability at one location."),
      copy("平板端社区医院疫苗冰箱的监控应用，护士点选日期查看七日在线率，切换冰柜时保留所选日期，适合晨检时核对冷链设备。", "On a tablet in a community clinic, a nurse selects a day on a seven-day uptime chart and switches among vaccine refrigerators while keeping that day selected for the morning cold-chain check."),
      copy("充电桩运维小程序的站点详情页，运维员点选某天查看七日在线率柱状图，切换充电桩时仍停留在该日期，适合巡检多台设备。", "In an EV charging operator's mini program, a technician taps a day to read seven-day uptime and switches chargers while the chosen day stays selected during a site inspection."),
    ],
    limit: copy("第 1 天从 98% 切换为 76%。", "Day one changes from 98% to 76%."),
    param: "height",
    tip: copy("把柱高上限从 42px 调到 80px，对比两次操作的变化。", "Compare the same action with maximum height set to 42px and 80px."),
    notes: [
      copy("七根柱以 height 为满高，按 stagger 逐日过渡。虚线标出 threshold，低于阈值的日期变色并显示告警文字。切换设备保留日期。", "Scale seven bars to height and stagger daily transitions by stagger. Draw a dashed line at threshold. Mark lower values with color and alert text. Keep the day when switching devices."),
      copy("切换设备查看七日在线率，点柱子核对告警。", "Switch devices and select a day to check uptime alerts."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("radar-profile", "切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
  },
  "page-jump": {
    scenarios: [
      copy("桌面端 SaaS 后台的长数据表格分页，输入目标页码后快速跳转，按页码计算标记位置并限制在 1 至 12 页，适合运营核对记录。", "In a desktop SaaS data table, jump to a page by number and position the marker accordingly, clamped between pages 1 and 12 for operations reviews."),
      copy("移动端 H5 文档目录或活动名单列表的翻页控件，快速跳到指定页码，适合条目较多但单页内容较短的场景。", "Use it as a pagination control in a mobile H5 document index or event attendee list, jumping to a page when there are many entries but short pages."),
      copy("桌面端设备说明书阅读应用的页码跳转框，输入页码并确认后页标滑到对应位置，12 页的样例手册里能直接翻到目标页。", "In a desktop manual reader app, type a page number and confirm so the marker slides into place across the 12-page device guide."),
      copy("平板端护理规范手册的章节页跳转，输入 7 并确认，页标滑到第七页，方便值班护士快速定位。", "On a tablet nursing handbook, enter section 7 and confirm to slide the page marker there out of 12."),
      copy("政务大厅自助查询机的办事指南翻页控件，输入页码确认后页标滑到对应位置，老人也能直接找到指定章节。", "On a government hall self-service kiosk, let visitors type a page number and confirm so the marker slides to that page of the service guide."),
    ],
    limit: copy("输入 15 停在 12，输入 0 回到 1。", "Entering 15 stops at 12 and entering 0 returns to 1."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("页码取整后限制在 1 至 12，用 size 设置页标大小，落在对应刻度中心。根据新旧页码决定方向，缩略图从 travel 像素外带着 tilt 度转入。", "Truncate and clamp the page to 1–12. Center the size marker on its tick. Use page direction to slide the thumbnail by travel pixels and rotate it by tilt degrees."),
      copy("点刻度或输入页码，缩略图按翻页方向滑入。", "Select a tick or enter a page to slide in the matching thumbnail."),
    ],
    related: [
      link("folding-breadcrumb", "点开省略号，选择上级目录让路径缩短。", "Expand the hidden path and choose a parent to shorten it."),
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
    ],
  },
  "transfer-list": {
    scenarios: [
      copy("桌面端 SaaS 团队管理后台的成员分配，按编号把成员从“可选”移到“已加入”或移回，移动后清除勾选，适合配置项目成员和角色名单。", "In a desktop SaaS team admin, move members by ID between available and assigned lists, clearing checks after each transfer to configure project rosters and roles."),
      copy("移动端 H5 表单搭建或权限配置页的字段选择，从左侧可用字段勾选后移到右侧已选，适合把联系人字段或报表列分配给当前表单。", "Use it in a mobile H5 form builder or permissions page, selecting fields on the left and moving them to the chosen side before clearing checks for the current form or report."),
      copy("平板端宴会厅的排班应用里，领班在“可派人员”和“已排岗位”两栏间勾选服务员并用箭头移动，移动后清除勾选，适合开场前临时补位。", "On a tablet in a banquet hall staffing app, a captain checks servers in the available and assigned columns, moves them with the arrow, and clears the checks after each move when filling a gap before an event."),
      copy("桌面端快印店的生产管理软件，店长把待印订单从待排列表移到对应机台队列或退回，移动后勾选自动清空，适合按纸张和交期分派任务。", "In a desktop app for a print shop, the manager moves orders from the pending list into a press queue or back again, with checks clearing after each transfer to assign jobs by paper and deadline."),
      copy("社区合唱团小程序的曲目编排页，指挥从曲库里勾选歌曲移到演出曲目或移回，移动后清除勾选，适合排练前定下当晚顺序。", "In a community choir mini program's setlist editor, the conductor selects songs from the library and moves them into the program or back, clearing checks after each move before rehearsal."),
    ],
    limit: copy("移出 2 项再退回 1 项，右侧只留 1 项。", "Send two and return one to leave one on the right."),
    param: "gap",
    tip: copy("把栏间距从 4px 调到 20px，对比两次操作的变化。", "Compare the same action with column gap set to 4px and 20px."),
    notes: [
      copy("用稳定 ID 保持成员节点，按 gap 留出栏距。按 stagger 逐项跨栏，途中抬高 arc 像素并倾斜 tilt 度。两侧依原序补位，移动后清除勾选。", "Keep stable member nodes and separate columns with gap. Stagger transfers by stagger, lifting each member by arc pixels and rotating by tilt degrees at the midpoint. Reflow both lists in original order and clear selection."),
      copy("选中成员后点箭头，沿弧线移入另一栏。", "Select members and use an arrow to move them along an arc."),
    ],
    related: [
      link("multi-select-menu", "展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
      link("permission-matrix", "点列名批量切换权限，或逐格勾选。", "Toggle a permission column or change one cell at a time."),
    ],
  },
  "gallery-lightbox": {
    scenarios: [
      copy("桌面端摄影作品集或建筑案例页的相册灯箱，从缩略图打开灯箱后切换三张图片，切换时自动清除上一张的缩放，适合展示同一项目的不同角度。", "On a desktop photography portfolio or architecture case page, open a lightbox with three images, browse the enlarged views, and reset zoom on each change to show one project from several angles."),
      copy("移动端 H5 酒店客房或家具商品图册，点按主图打开大图预览，在灯箱中切换照片时重置缩放，适合在手机上查看房间细节和产品材质。", "Use it for room or furniture galleries in a mobile H5 app, opening a large preview from the main image and resetting zoom as three photos are cycled."),
      copy("桌面网页版二手房房源页的室内照片灯箱，购房者点开三张客厅与户型图切换查看，点击图片放大后再换图会自动重置缩放，适合远程看房。", "On a desktop web home listing, a buyer opens a three-photo lightbox of the living room and floor plan, zooms in on one image, and sees zoom reset after switching to the next."),
      copy("珠宝门店的平板展示册，店员点开戒指的三个角度大图，用上一张和下一张按钮切换，换图时缩放自动重置，点按图片可放大查看镶口细节，适合柜台介绍。", "On a tablet presentation book in a jewelry boutique, staff open three angles of a ring, switch with the previous and next buttons while zoom resets each time, and tap the image to enlarge the setting at the counter."),
      copy("汽车展厅的触摸屏车型展示，顾客点开三张车身与内饰照片切换，点按图片放大，换图后自动恢复原始比例，适合试驾前了解车辆细节。", "On a car showroom touchscreen, a visitor opens three exterior and interior photos, taps to zoom, and sees the zoom reset when moving to the next image before a test drive."),
    ],
    limit: copy("第 3 张向后翻回第 1 张，Escape 关闭。", "Advancing from picture three returns to one and Escape closes the viewer."),
    param: "zoom",
    tip: copy("把放大比例从 120% 调到 200%，对比两次操作的变化。", "Compare the same action with zoom set to 120% and 200%."),
    notes: [
      copy("从叠放的缩略图放大到原生 dialog，点图按 zoom 百分比放大。用左右键或按钮循环切换三幅图，换图时重置缩放。关闭时缩回缩略图并还焦。", "Expand a stack of thumbnails into a native dialog. Tap the image to scale it to zoom percent. Cycle through three images with arrows or buttons, resetting zoom each time. Collapse back to the thumbnail and restore focus on close."),
      copy("点缩略图打开灯箱，切换照片后再点图放大。", "Open a thumbnail, browse the gallery, and tap to zoom."),
    ],
    related: [
      link("composition-grid", "切换画幅和网格，辅助线滑到新的构图位置。", "Switch ratios and grids to slide guides into place."),
      link("view-flip", "点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
  },
  "rating-distribution": {
    scenarios: [
      copy("桌面端电商商品评价页的星级分布，五档评价数量除以总数显示比例，点选某一档查看时其他档位降低透明度，帮助买家快速判断口碑集中在哪一档。", "On a desktop product review page, divide each star level's count by the total and dim other rows when one level is selected so shoppers can see where ratings cluster."),
      copy("移动端 H5 课程评价或活动问卷统计，用五档比例条呈现参与者打分分布，手指点按一档突出查看，适合在手机上快速归纳反馈。", "Use it in a mobile H5 course evaluation or event survey, showing the distribution of five rating levels and dimming the others when one level is tapped."),
      copy("桌面端餐饮经营软件的评分页，店长查看外卖平台五档星级分布，点选一星或五星时其余档位变淡，方便找出差评集中在哪一档。", "In a desktop app for restaurant management, the owner views five star levels across delivery platforms and selects one level to dim the others, making it clear where complaints cluster."),
      copy("平板端酒店前台的住客满意度看板，经理点按五档评分比例条核对各档人数与占比，选中后其他档位降低透明度，适合例会复盘服务问题。", "On a tablet at a hotel front desk, the manager taps one of five rating bars to inspect its count and share while the other levels dim during a service review meeting."),
      copy("观影社群小程序的评分统计页，组织者在活动结束后查看成员打出的五档评分分布，点选某一档突出显示占比，适合决定下次放映片单。", "In a film club mini program, the organizer reviews the five-level distribution of member ratings after a screening and taps one level to see its share before choosing the next film."),
    ],
    limit: copy("5 星显示 10 条，占 50%，取消后共 20 条。", "Five stars show 10 of 20 reviews or 50%, then deselection restores 20."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("五档分别有 10、5、3、1、1 条评论。条宽按实际比例绘制，thickness 调整基础线宽，选中增加 emphasis 像素。从 lift 像素外滑入对应评论，取消后显示总数。", "Use counts of 10, 5, 3, 1, and 1. Set bar width by share and base weight with thickness. Add emphasis pixels to the selected bar. Slide a matching review in by lift pixels and restore the total on deselection."),
      copy("点星级筛选评论预览，再点恢复总览。", "Select a star rating to preview a matching review or tap again to reset."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("storage-quota", "点容量图例，对应色段抬起并显示占用。", "Pick a legend item to lift its segment and show usage."),
    ],
  },
  "avatar-group": {
    scenarios: [
      copy("桌面端 SaaS 项目看板或文档顶部的协作成员头像组，悬停或聚焦某位成员时提高其层级并显示姓名与在线状态，适合快速找到当前在线的同事。", "In a desktop SaaS project board or document header, raise the hovered or focused avatar layer and show the member's name and online status to find available teammates quickly."),
      copy("移动端 H5 活动筹备或门店值班安排页的成员头像组，点按头像后更新姓名与到岗状态，适合负责人当场确认每个岗位由谁值守。", "Use it in a mobile H5 event prep or store shift roster, updating the name and availability when an avatar is tapped so leads can confirm who is covering each role."),
      copy("桌面端在线课堂软件的课中栏，老师把鼠标悬停在头像上或按方向键切换，当前学生浮起并显示姓名与在线状态，适合点名提问时确认谁在教室。", "In a desktop online classroom app, the teacher hovers over an avatar or uses arrow keys so the current student rises with name and online status, which makes roll call during class easier."),
      copy("平板端病房护士站的护理团队头像，护士点按头像查看当班医生和护师的姓名与在岗状态，适合交接班时快速找人。", "On a tablet at a hospital nurse station, a nurse taps team avatars to see each doctor's and nurse's name and on-duty status, speeding up handoffs."),
      copy("业余篮球队小程序的报名页，队长点按头像查看队员姓名和是否确认到场，适合周末约球前核对人数。", "In an amateur basketball team mini program, the captain taps avatars to see each player's name and whether they confirmed attendance before the weekend game."),
    ],
    limit: copy("从第 1 人向左切到第 4 人。", "Left from member one wraps to member four."),
    param: "overlap",
    tip: copy("把重叠宽度从 2px 调到 20px，对比两次操作的变化。", "Compare the same action with overlap set to 2px and 20px."),
    notes: [
      copy("按索引提高层级并更新姓名与在线状态。", "Raise the selected layer by index and update the name and availability."),
      copy("点头像或按方向键，当前成员浮起并显示分工。", "Choose an avatar or use arrow keys to raise it and reveal the role."),
    ],
    related: [
      link("reply-thread", "展开子回复，再输入文字把回复挂到原文下。", "Expand a thread and add a reply beneath its parent."),
      link("permission-matrix", "点列名批量切换权限，或逐格勾选。", "Toggle a permission column or change one cell at a time."),
    ],
  },
  "reply-thread": {
    scenarios: [
      copy("桌面端设计审稿或代码评审的讨论串，保留父级内容和连接线，折叠某条回复时隐藏其子项，适合阅读多层评审意见而不丢失上下文。", "In a desktop design or code review thread, keep the parent content and connector visible and hide replies when a branch collapses so layered feedback stays easy to follow."),
      copy("移动端 H5 学习社区或客户支持问答的嵌套回复，点按收起子回复只留主问题，再次展开继续阅读，适合在窄屏里整理长篇讨论。", "Use it in a mobile H5 learning community or support Q&A, collapsing child replies to keep the main question and expanding them again to manage long discussions on a small screen."),
      copy("桌面端摄影论坛客户端里的器材讨论串，版主折叠某条回复隐藏其后跟帖，保留父帖和连接线，展开后再输入回复挂到原帖下，适合整理长贴。", "In a desktop photography forum client, a moderator collapses a branch to hide follow-up posts while the parent and connector remain visible, then expands it and adds a reply beneath the original post."),
      copy("平板端读书会的章节讨论页，带领人收起一条读后感下的子回复只留主问题，再展开继续阅读或追加评论，适合课堂围读时控制讨论节奏。", "On a tablet at a book club meeting, the facilitator collapses replies under a reflection to keep only the main post and expands them again to continue reading or add a comment while guiding the group."),
      copy("小区自治小程序的楼道改造通知，居民点按收起装修意见下的多条跟帖，保留主贴和连接线，展开后可以补充回复，适合物业汇总反馈。", "In a neighborhood mini program for a building renovation notice, residents collapse several follow-up comments under the main post, keep the parent and connector visible, and expand to add their own reply for the property manager to review."),
    ],
    limit: copy("追加 1 条后折叠再展开仍有 2 条。", "Add one reply and reopen to find two."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("保留父内容和连接线，折叠时隐藏子项。", "Keep the parent and connector and hide replies on collapse."),
      copy("展开子回复，再输入文字把回复挂到原文下。", "Expand a thread and add a reply beneath its parent."),
    ],
    related: [
      link("comment-feed", "输入批注并回车，新消息从下方浮入。", "Type a comment and press Enter to bring it in from below."),
      link("avatar-group", "点头像或按方向键，当前成员浮起并显示分工。", "Choose an avatar or use arrow keys to raise it and reveal the role."),
    ],
  },
  "unit-converter": {
    scenarios: [
      copy("桌面端家居电商或印刷服务网站的尺寸标注工具，编辑厘米或英寸一侧时另一侧即时换算，适合家具尺寸与纸张打印规格。", "On a desktop furniture store or print service site, edit either centimeters or inches and update the other side immediately for furniture dimensions and paper sizes."),
      copy("移动端 H5 缝纫教程或海淘购物助手页的尺寸换算面板，以正在编辑的一侧为准按每英寸 2.54 厘米换算，方便对照尺码表。", "In a mobile H5 sewing tutorial or overseas shopping helper, convert from the edited side at 2.54 centimeters per inch so measurements are easy to compare with size charts."),
      copy("平板端软装设计应用的窗帘尺寸面板，输入厘米后英寸即时跳出，方便对照进口面料的规格表。", "On a tablet interior design app's curtain panel, type a width in centimeters so inches update for comparison with imported fabric specs."),
      copy("桌面端激光切割排版应用的板材尺寸栏，编辑英寸或厘米一侧时另一侧随之换算，清空一侧后两边都清空。", "In a desktop laser cutting layout app, edit either inches or centimeters for the sheet size and let the edited side drive the other while clearing one empties both."),
      copy("微信小程序装修量房工具的窗台尺寸换算，以正在编辑的一侧为准按每英寸 2.54 厘米换算，方便记录墙面宽度。", "In a WeChat mini program for home renovation measuring, convert a windowsill width between centimeters and inches from whichever field is edited."),
    ],
    limit: copy("输入 25.4 厘米显示 10 英寸，清空后两侧都空。", "Enter 25.4 cm for 10 inches and clear both by clearing one."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("保留输入原文，按 1 英寸等于 2.54 厘米即时换算，结果最多保留 precision 位小数。标尺只显示 0 至 30 厘米，超出后停在端点。停笔 pause 毫秒后仅抬升结果一侧，lift 控制幅度。", "Keep the typed value and convert immediately at 2.54 cm per inch with at most precision decimal places. Clamp only the ruler to 0–30 cm. After the configured pause, lift only the result by the configured amplitude."),
      copy("编辑厘米或英寸，刻度跟随长度，停笔后提示换算结果。", "Edit centimeters or inches to move the ruler and highlight the result after typing."),
    ],
    related: [
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
      link("page-jump", "点刻度或输入页码，缩略图按翻页方向滑入。", "Select a tick or enter a page to slide in the matching thumbnail."),
    ],
  },
  "multi-step-form": {
    scenarios: [
      copy("桌面端 SaaS 新手引导或偏好问卷的三步表单，前两屏的选择在第三屏汇总展示，点返回时保留已填内容并反向过渡，适合首次设置工作区。", "Use it for a desktop SaaS onboarding or preference survey, carrying choices from the first two screens into a third summary and reversing the transition when going back."),
      copy("移动端 H5 保险报价或健康评估表单，依次填写基本信息、习惯与保障偏好，最后汇总，返回上一屏时不丢失选项，适合手机上的长决策流程。", "On a mobile H5 insurance quote or wellness assessment, collect basics, habits, and coverage preferences across screens and summarize them at the end while preserving choices on back."),
      copy("家居门店的平板选购页，导购陪顾客依次选面料、尺寸和送货方式，第三屏汇总全部选项，点返回修改时之前的选择仍保留，适合到店定制沙发。", "On a tablet in a furniture store, a sales associate guides a customer through fabric, size, and delivery choices, with the third screen summarizing all selections and going back preserving earlier answers."),
      copy("桌面端个人报税软件的申报向导，纳税人分三步填写收入类型、扣除项和确认信息，末页汇总前两页选项，返回上一页不会清空已填内容。", "In a desktop tax preparation app's filing wizard, a taxpayer fills in income types, deductions, and confirmation across three steps, and the final page summarizes earlier choices while going back preserves them."),
      copy("社区羽毛球联赛报名小程序，选手依次选择组别、搭档和参赛时段，最后确认汇总，返回修改搭档时前面的组别仍然有效，适合手机上报完整个流程。", "In a community badminton league mini program, a player picks a division, partner, and time slot across three screens, then reviews the summary while going back keeps the earlier division choice intact."),
    ],
    limit: copy("从第 3 屏返回第 2 屏保留原选项。", "Returning from step three preserves the second answer."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("保留两次选择，在第三屏汇总，返回时反向过渡。", "Keep both choices for the third screen and reverse the transition on return."),
      copy("逐步选择偏好，前进和返回时内容反向滑动。", "Choose preferences and slide in opposite directions on forward and back."),
    ],
    related: [
      link("scene-presets", "选择场景联动开关，手动修改后显示自定义。", "Choose a scene to change switches together and edit one to customize."),
      link("date-range-picker", "依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
  },
  "permission-matrix": {
    scenarios: [
      copy("桌面端团队协作 SaaS 的角色权限配置矩阵，管理员按成员或角色勾选查看、编辑等权限，整列全选后再次点击即可清空。", "In a desktop team collaboration SaaS, let admins set view and edit permissions per role in a matrix, selecting or clearing a whole column with a click."),
      copy("桌面端或平板共享文档、网盘文件夹的协作授权面板，用紧凑矩阵控制不同成员的访问级别，适合项目组和外部合作伙伴的权限分配。", "Use it in a desktop or tablet sharing panel for documents or cloud folders, where a compact matrix assigns access levels to project teams and external partners."),
      copy("桌面端代码托管平台的团队权限页，负责人按角色勾选查看与合并权限，整列全选后再次点击即可清空，方便项目交接时快速调整。", "In a desktop code hosting platform's team permissions page, the owner toggles view and merge permissions per role, and a full column clears on a second click during handoffs."),
      copy("平板端 H5 医院科室的设备使用权限表，护士长按角色勾选预约和操作权限，点选整列可一次授予或收回，适合在科室会议上确认。", "On a tablet H5 hospital department access page, the head nurse toggles booking and operation permissions per role and can grant or clear a whole column during a staff meeting."),
      copy("物业公司管理小程序的楼宇门禁权限页，管理员按岗位勾选大门和车库的通行权限，紧凑矩阵让值班人员一眼核对。", "In a property management mini program, admins toggle gate and garage access per role in a compact matrix so duty staff can audit permissions at a glance."),
    ],
    limit: copy("空列点 1 次增加 2 项，再点回到 0。", "An empty column adds two grants and a second press returns to zero."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("保留两行两列，列头区分未选、部分和全部。整列操作时依次描出勾号，撤销时反向收回。size 控制标记大小，stagger 控制行间延迟，burst 决定波纹能扩散多远。", "Keep two roles and two permissions. Distinguish empty, mixed, and full columns. Draw checks in order and clear in reverse. Use size for the marks, stagger for row delay, and burst for ripple radius."),
      copy("点列名批量切换权限，或逐格勾选。", "Toggle a permission column or change one cell at a time."),
    ],
    related: [
      link("multi-select-menu", "展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
      link("transfer-list", "选中成员后点箭头，沿弧线移入另一栏。", "Select members and use an arrow to move them along an arc."),
    ],
  },
  "storage-quota": {
    scenarios: [
      copy("桌面端云盘或创意资产管理器的存储配额条，按文档、媒体两类用量与剩余空间的比例分段显示，可用量由总量减去两类用量得出，适合团队管理员分配空间。", "In a desktop cloud drive or creative asset manager, show quota as proportional segments for documents, media, and free space, deriving available room from the total minus both used amounts."),
      copy("移动端 H5 手机云备份或团队工作区容量页，三段色条按容量比例排列，清楚标出已用空间和剩余额度，适合在手机上快速判断是否需要清理。", "Use it in a mobile H5 phone backup or team workspace capacity page, drawing three proportional segments so used space and remaining quota are easy to judge for cleanup."),
      copy("桌面端备份软件的磁盘概览，用户查看文档、媒体和剩余空间三段配额条，点按图例让对应色段抬起并显示占用，适合决定先清理哪类文件。", "In a desktop backup app's disk overview, a user views segments for documents, media, and free space and taps a legend item to lift that segment and show its usage before cleaning files."),
      copy("摄影工作室的平板资产面板，前台按“RAW 原片、精修成片、剩余空间”查看共享存储配额，点按图例色段抬起显示占用，适合接单前确认容量。", "On a photo studio's tablet asset dashboard, staff check shared storage split into RAW files, edited exports, and free space, tapping a legend segment to lift it and read the usage before taking new shoots."),
      copy("行车记录仪小程序里的云空间页，车主查看循环录像、紧急片段和剩余额度三段容量条，点选图例抬起对应色段并显示占用，适合出行前判断是否需要清理。", "In a dashcam mini program's cloud storage page, a driver compares loop recordings, emergency clips, and free space in three segments and taps a legend item to lift it and read usage before a trip."),
    ],
    limit: copy("总量 100GB，用掉 45GB 和 25GB 后剩 30GB。", "Using 45GB and 25GB out of 100GB leaves 30GB."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("总容量 100GB，初始图片 45GB、文稿 25GB。剩余量实时计算。每次调整 5GB，限制在零和剩余容量内。三段同时变宽或变窄，选中段上移 lift 像素。", "Start with 45GB of photos and 25GB of documents out of 100GB. Derive free space, change usage in 5GB steps, and prevent negative values and overflow. Resize segments together and lift the selection by lift pixels."),
      copy("点容量图例，对应色段抬起并显示占用。", "Pick a legend item to lift its segment and show usage."),
    ],
    related: [
      link("rating-distribution", "点星级筛选评论预览，再点恢复总览。", "Select a star rating to preview a matching review or tap again to reset."),
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
    ],
  },
  "highlight-search": {
    scenarios: [
      copy("桌面端 SaaS 帮助中心或笔记应用的文内检索，输入关键词后按字面匹配并高亮命中位置，忽略英文大小写。", "In a desktop SaaS help center or notes app, search a document literally and highlight each hit, ignoring English letter case."),
      copy("移动端 H5 电子书或课程文字稿搜索，输入术语后标记匹配段落，适合快速回看采访记录和学习资料。", "Use it to search a mobile H5 ebook or course transcript, marking matching passages so interview notes and learning material are quick to revisit."),
      copy("桌面端邮件客户端的邮件正文查找，输入关键词后按字面匹配并逐处高亮，英文大小写不影响命中。", "In a desktop mail client, search the open message for a keyword and highlight every literal match while ignoring letter case."),
      copy("平板端法律文书阅读器的判决书检索，输入术语后标记所有匹配段落，律师核对引用时能一眼看到位置。", "On a tablet legal reader, type a term to mark matching passages in a judgment so a lawyer can check citations quickly."),
      copy("嵌入在房产中介系统里的合同范本查找栏，输入“违约金”后逐处高亮，清空输入框后标记全部取消。", "On a contract template page embedded in a real estate system, highlight every literal hit for the query and clear all marks when the field is emptied."),
    ],
    limit: copy("输入句点只匹配句点，清空后命中数为 0。", "A period matches only itself and clearing resets the count to zero."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("按字面匹配并用 mark 标记，忽略英文大小写。", "Match literal text case-insensitively and wrap hits in mark elements."),
      copy("输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
    related: [
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
      link("revision-diff", "切换布局，看原句里的两处改动分到左右两栏。", "Switch layouts to move inline edits into before and after columns."),
    ],
  },
  "empty-library": {
    scenarios: [
      copy("桌面端设计工具或 SaaS 工作区的空项目库，没有内容时提供两份示例模板和同一个导入入口，用户可切换查看空状态与示例，再决定从零创建还是导入。", "For an empty desktop design tool or SaaS workspace library, offer two sample templates and one consistent import action so users can compare empty and example states before starting."),
      copy("移动端 H5 阅读或笔记 App 的空书架，首次打开时展示空状态并可切换到两份示例笔记，保留相同的导入按钮，适合引导新用户开始整理。", "Use it for a mobile H5 reading or notes app's empty shelf, switching between the empty state and two sample notes while keeping the same import button to guide new users."),
      copy("平板端班级作品集应用在开学时的空白状态，老师可以切换到两份示例学生作品，底部导入按钮保持不变，适合先给学生演示再收集作业。", "On a tablet classroom portfolio app at the start of term, the teacher switches between the empty state and two sample student projects while the same import button stays in place before collecting work."),
      copy("桌面端照片管理软件新建目录后的空相册，界面上提供两份示例相册和同一个导入入口，用户可以对比空状态与示例后再决定从光盘或硬盘导入。", "In a desktop photo catalog app, a new empty album offers two sample albums and one consistent import action so the user can compare the empty state with examples before importing from a disc or drive."),
      copy("植物养护小程序新用户的空花园，页面上展示空状态、两份示例植物和同一个导入按钮，用户切换查看后再手动添加家里的盆栽。", "In a plant care mini program, a new user's empty garden shows the empty state, two sample plants, and one shared import button before adding houseplants by hand."),
    ],
    limit: copy("载入再清空后条数从 2 回到 0。", "Loading and clearing takes the count from two back to zero."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("封面沿底边翻转 fold 度。两张照片从夹内沿相反方向展开，travel 控制行程，angle 控制角度，stagger 控制间隔。清空时倒序收回，保留按钮焦点。", "Tilt the cover by fold degrees around its lower edge. Fan two photos out from inside the folder in opposite directions using travel, angle, and stagger. Reverse the order on clear and keep button focus."),
      copy("载入示例让文件夹翻开，两张照片依次展开。", "Load samples to open the folder and fan out two photos."),
    ],
    related: [
      link("file-dropzone", "拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
      link("expanding-search", "点图标展开输入框，关闭后收回。", "Expand an icon into a search field and close it again."),
    ],
  },
  "scene-presets": {
    scenarios: [
      copy("移动端智能家居 App 的客厅场景页，一键切换会同时设置灯光与风扇，用户单独调整其中一个设备后，场景选中态自动清除。", "On a mobile smart home app living room page, switch a scene that sets lights and fan together; manually changing one device clears the selected scene."),
      copy("桌面端或平板智能办公会议室的 H5 控制面板，会议、演示、清洁等场景成组换设备状态，适合办公室和共享空间的设备联动。", "Use it in a desktop or tablet H5 control panel for smart meeting rooms, where meeting, presentation, and cleaning presets change device states together for shared offices."),
      copy("桌面端智能家居应用的主卧场景页，点击“睡前模式”会同时设置灯光和风扇，之后手动调整其中一个设备，当前场景选中态自动清除。", "In a desktop smart home app bedroom page, choosing Bedtime sets lights and fan together, and manually changing either device clears the selected preset."),
      copy("酒店客房墙面的平板控制面板，住客点选“欢迎、阅读、离房”场景时灯光和风扇成组切换，单独调灯后场景高亮随即消失。", "On a tablet wall panel in a hotel room, choosing Welcome, Reading, or Away changes lights and fan together, and adjusting one device clears the scene highlight."),
      copy("民宿管家小程序的房间控制页，管家点按“入住准备、清洁、退房”预设同时切换灯光与风扇，单独改风扇后场景选中自动取消。", "In a homestay manager mini program, choosing Check-In Prep, Cleaning, or Checkout switches lights and fan together, and a manual fan change clears the selected scene."),
    ],
    limit: copy("切到夜间后开灯显示自定义，再选夜间关闭灯。", "Turning on the night light marks a custom scene and selecting night again turns it off."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("早晨同时打开灯和风扇，夜间同时关闭。手动调整时保留窗景，设备开关独立控制光晕和扇叶，滑块移动 travel 像素。离屏或减少动态效果时停止转动。", "Morning turns both devices on and night turns both off. Keep the sky on manual changes, move each thumb by travel pixels, and control the glow and blades separately. Stop rotation offscreen or with reduced motion."),
      copy("选择场景联动开关，手动修改后显示自定义。", "Choose a scene to change switches together and edit one to customize."),
    ],
    related: [
      link("light-pad", "在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
      link("multi-step-form", "逐步选择偏好，前进和返回时内容反向滑动。", "Choose preferences and slide in opposite directions on forward and back."),
    ],
  },
  "composition-grid": {
    scenarios: [
      copy("桌面端图片编辑器的裁剪或海报排版工具，锁定画幅高度后叠加三分线或黄金分割参考线，帮助设计师把主体放在合适位置。", "In a desktop image editor crop view or poster layout tool, keep the frame height fixed and overlay rule-of-thirds or golden-section guides so the subject lands in a strong position."),
      copy("移动端 H5 摄影取景助手或社交媒体封面制作器，选择三分法或黄金分割网格预览构图，适合在拍摄前或发布前检查画面重心。", "Use it in a mobile H5 framing assistant or social cover maker, choosing thirds or golden-section grids to check visual balance before shooting or publishing."),
      copy("平板端绘画应用的封面构图页，插画师把画幅高度固定后切换 4:5 或 1:1，并叠加三分线或黄金分割参考线，适合给系列插画统一主体位置。", "In a tablet drawing app's cover composition view, an illustrator keeps the frame height fixed, switches between 4:5 and 1:1, and overlays third or golden-section guides to place the subject consistently across a series."),
      copy("桌面端快印店的排版工具，店员选择画幅并切换三分法或黄金分割网格来摆放照片，辅助线随画幅滑到新位置，适合制作明信片和台卡。", "In a desktop app for print shop layout, a clerk picks a frame ratio and switches between thirds and golden-section grids to position photos, with guides sliding into place for postcards and table cards."),
      copy("科技馆互动海报机的触摸屏上，观众选择画幅比例并叠加三分线预览构图，确认主体位置后再打印纪念海报，适合亲子展区的动手体验。", "On a science museum's interactive poster kiosk touchscreen, visitors choose a frame ratio and overlay thirds guides to check the composition before printing a souvenir poster in the family gallery."),
    ],
    limit: copy("切换到 1:1 后宽高相同，辅助线不越界。", "At 1:1 width equals height and guides stay inside."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("固定原图和画幅高度，从 16:9 切到 1:1 时遮暗框外。三分线和黄金分割线跟随取景框。拖动方框或按左右键移动取景位置，Escape 取消拖动。", "Keep the source and frame height fixed. Dim the area outside the square crop. Position thirds or golden guides within the frame. Drag or use arrow keys to reframe horizontally. Escape cancels a drag."),
      copy("切换画幅和网格，辅助线滑到新的构图位置。", "Switch ratios and grids to slide guides into place."),
    ],
    related: [
      link("gallery-lightbox", "点缩略图打开灯箱，切换照片后再点图放大。", "Open a thumbnail, browse the gallery, and tap to zoom."),
      link("aperture-control", "拖动光圈刻度，叶片转动并改变进光孔径。", "Slide the aperture scale to rotate blades and resize the opening."),
    ],
  },
  "edge-dock": {
    scenarios: [
      copy("移动端 H5 地图或景点导览 App 的悬浮定位按钮，手指轻拖后松手自动停靠左边缘或右边缘，轻点可换边，减少遮挡地图内容。", "In a mobile H5 map or attraction guide, a floating locate button docks to the left or right edge after a drag and swaps sides on a tap to keep the map readable."),
      copy("桌面端室内地图、仓储拣货或大屏导航网页的快捷入口，拖动到边缘后贴边停靠，适合展示平面图中需要避让路线的操作。", "Use it for shortcuts on a desktop indoor map, warehouse picking page, or large navigation display, where dragging docks the button to an edge so it stays clear of routes."),
      copy("桌面端客服应用的悬浮快捷回复按钮，客服拖动到左边缘或右边缘后自动停靠，轻点即可换边，避免遮住对话内容。", "In a desktop support app, the agent drags the floating quick reply button sideways and releases it to dock at the nearer edge, with a tap swapping sides so chat stays readable."),
      copy("平板端电子书阅读器的悬浮笔记按钮，读者拖动后松手停靠在较近的一侧，轻点按钮换到另一边，减少遮挡正文。", "In a tablet ebook reader, drag the floating notes button and release to dock at the nearer edge, then tap it to swap sides so the page stays clear."),
      copy("商场导览触摸屏上的悬浮无障碍入口，工作人员拖动后停靠在屏幕边缘，轻点可换边，方便不同身高的访客操作。", "On a mall directory touchscreen, staff drag the floating accessibility shortcut and release to dock at the nearer edge, with a tap swapping sides for visitors of different heights."),
    ],
    limit: copy("拖过中线按 Escape 回到原侧，单击只换边 1 次。", "Escape restores the original side and a click swaps sides once."),
    param: "inset",
    tip: copy("把边缘留白从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with edge inset set to 6px and 30px."),
    notes: [
      copy("按按钮中心与舞台中线的相对位置决定停靠边，轻点换边。", "Compare the button center with the stage midpoint on release and tap to swap sides."),
      copy("横拖悬浮键，松手后滑到最近一侧。", "Drag sideways and release to dock at the nearer edge."),
    ],
    related: [
      link("expanding-search", "点图标展开输入框，关闭后收回。", "Expand an icon into a search field and close it again."),
      link("view-flip", "点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
  },
  "view-flip": {
    scenarios: [
      copy("移动端 H5 相册或笔记 App 的图库视图切换，点按后四个缩略图随翻面从网格重排为列表，适合在手机上快速切换浏览密度。", "Use it in a mobile H5 gallery or notes app, where a tap flips four thumbnails from a grid to a list so people can change browsing density on a small screen."),
      copy("桌面端设计素材管理器或电商后台的商品视图切换，点击翻面按钮在画廊网格和列表布局之间转换，方便比较图片与信息密度。", "Use it in a desktop asset manager or e-commerce admin to flip between gallery grid and list layouts, making it easy to compare image previews and information density."),
      copy("平板端票据扫描应用的报销单列表，点按翻面按钮后在缩略图网格与明细列表之间切换，方便核对每张发票的金额和日期。", "In a tablet receipt scanning app, tap the flip control to switch between a thumbnail grid and a detail list so users can check each invoice amount and date."),
      copy("桌面端邮件客户端的附件面板，点击视图切换按钮让四个附件缩略图随翻面从网格变成列表，便于比较文件名与大小。", "In a desktop email client attachment panel, clicking the view flip rearranges four attachment thumbnails from grid to list so filenames and sizes are easier to compare."),
      copy("二手书交易小程序的书籍浏览页，点按视图切换后书籍缩略图在网格和列表之间翻面重排，方便按品相筛选。", "In a used book mini program, tapping the view flip rearranges book thumbnails from grid to list so buyers can sort through condition notes."),
    ],
    limit: copy("连切 2 次，四张图回到原位置。", "Two switches restore all four positions."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("翻面半圈，同时按两种坐标排列四个缩略图。", "Rotate a half turn and move four thumbnails between two sets of coordinates."),
      copy("点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
    related: [
      link("edge-dock", "横拖悬浮键，松手后滑到最近一侧。", "Drag sideways and release to dock at the nearer edge."),
      link("gallery-lightbox", "点缩略图打开灯箱，切换照片后再点图放大。", "Open a thumbnail, browse the gallery, and tap to zoom."),
    ],
  },
  "hold-to-like": {
    scenarios: [
      copy("移动端 H5 直播间或短视频互动区，手指按住点赞按钮先立即加一，继续按住则按间隔持续增加，松手或失焦停止，适合表达连续鼓掌和实时支持。", "In a mobile H5 livestream or short video reaction area, pressing and holding adds one immediately, then keeps incrementing at a set interval until release or blur for repeated applause."),
      copy("桌面端线上演唱会或直播课堂的鼓掌按钮，鼠标长按或键盘按住时数字持续递增，松开即停，适合观众在演出高潮时集中互动。", "Use it for a desktop online concert or live class applause button, incrementing immediately and at intervals while held and stopping on release or keyboard blur."),
      copy("平板端动感单车房的教练人气榜，学员在课间平板上按住鼓掌按钮，按下先加一，继续按住持续增加，松手停下，适合下课后表达支持。", "On a tablet in a spin studio, students hold the applause button after class to add one immediately and keep incrementing while held, stopping on release to cheer the instructor."),
      copy("电台小程序直播页里的应援按钮，听众按住按钮为正在播出的节目点赞，数字按设定间隔持续上涨，松手即停，适合通勤路上参与互动。", "In a radio station mini program's live page, listeners press and hold the cheer button to add likes at a set interval for the current show, stopping when they lift a thumb during the commute."),
      copy("桌面端企业内部的致谢墙，同事用鼠标按住鼓掌按钮或按住键盘按键为项目组加油，数字连续增加，松开就停，适合远程例会结束时集体致意。", "On a desktop app's internal recognition wall, colleagues hold the clap button with a mouse or hold a keyboard key to keep adding to a project team's count, stopping on release at the end of a remote all-hands."),
    ],
    limit: copy("松手后等待 2 个间隔，计数不再增加。", "The count stays fixed for two intervals after release."),
    param: "interval",
    tip: copy("把连赞间隔从 80ms 调到 320ms，对比两次操作的变化。", "Compare the same action with repeat interval set to 80ms and 320ms."),
    notes: [
      copy("按下先加一，每隔 interval 毫秒再加一。主爱心在一个间隔内回弹，每颗小爱心独立上浮 duration 毫秒，松手后让已出现的爱心飞完。", "Increment on press and every interval milliseconds. Finish each pulse within one interval. Let each small heart float independently for duration milliseconds and finish after release."),
      copy("按住爱心连续加赞，松手停在当前数。", "Hold the heart to add likes and release to stop."),
    ],
    related: [
      link("like-burst", "点按爱心，观察单次点赞反馈。", "Tap the heart for a single reaction."),
      link("confetti-burst", "在达成目标时喷出彩纸。", "Launch confetti when a goal is reached."),
    ],
  },
  "aperture-control": {
    scenarios: [
      copy("桌面端摄影学习网站或相机品牌官网上模拟光圈值的交互区，拖动滑杆改变 f 值，八片叶片同步收拢或张开，适合教学曝光知识。", "Use it in a desktop photography course or camera brand page, where dragging changes the f-number and eight blades open or close together to teach exposure."),
      copy("移动端或平板 H5 相机模拟器与镜头选购页，手指拖动光圈滑杆观察背景虚化和进光变化，帮助初学者直观理解大光圈与小光圈。", "Use it in a mobile or tablet H5 camera simulator or lens shopping page, where dragging the aperture shows how depth of field and light change for beginners."),
      copy("桌面端镜头设计教学软件的光圈演示区，学生拖动滑杆改变 f 值，八片叶片同步收拢或张开，理解光圈叶片如何控制进光量。", "In a desktop lens design course app, students drag the slider to change the f-number and eight blades open or close together to see how the iris controls light."),
      copy("相机博物馆的触控展台上，观众拖动光圈滑杆观察叶片收拢和张开的开孔变化，直观了解不同 f 值对应的开口大小。", "On a camera museum touchscreen, visitors drag the aperture slider and watch eight blades close and open to see how each f-number changes the opening."),
      copy("摄影入门小程序的曝光练习页，学员拖动光圈滑杆调整 f 值，叶片开合与画面明暗预览同步变化，帮助理解景深。", "In a beginner photography mini program, learners drag the aperture slider and see eight blades open or close with the preview to understand depth of field."),
    ],
    limit: copy("从 f/2 调到 f/8 时中心孔径变小。", "The opening narrows from f/2 to f/8."),
    param: "angle",
    tip: copy("把旋转角度从 10° 调到 50°，对比两次操作的变化。", "Compare the same action with rotation set to 10° and 50°."),
    notes: [
      copy("八片叶片等角排列，光圈值增大时缩小中心孔。", "Space eight blades evenly and narrow the opening as the f-number rises."),
      copy("拖动光圈刻度，叶片转动并改变进光孔径。", "Slide the aperture scale to rotate blades and resize the opening."),
    ],
    related: [
      link("composition-grid", "切换画幅和网格，辅助线滑到新的构图位置。", "Switch ratios and grids to slide guides into place."),
      link("light-pad", "在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
    ],
  },
  "sunrise-clock": {
    scenarios: [
      copy("移动端 H5 闹钟或睡眠 App 的清晨唤醒预览，手指向上拖动太阳从地平线升起，时间从 6 时走到 12 时，天空也逐渐变亮。", "In a mobile H5 alarm or sleep app, drag the sun upward to preview a wake-up light while the time moves from 6 to 12 and the sky brightens."),
      copy("桌面端天气网站或智能家居日程面板的日照预览，用鼠标调整日出后的时段，适合展示窗帘、灯光和温度随清晨推进的联动。", "Use it on a desktop weather site or smart home schedule panel to preview daylight hours, such as curtains, lights, and temperature changing through the morning."),
      copy("平板端智能家居墙面板的卧室日程，用户向上拖动太阳预览 6 时到 12 时的日光变化，天空逐渐变亮，用来安排日出唤醒灯。", "On a tablet smart home wall panel, drag the sun upward to preview sunrise from 6 to 12 while the sky brightens, planning a wake-up light schedule."),
      copy("桌面端智能窗帘控制应用的清晨预览，鼠标向上拖动太阳查看不同时段的进光变化，方便设置工作日自动开帘时间。", "In a desktop smart curtain app, drag the sun upward to preview morning light through the hours and set an automatic weekday curtain opening."),
      copy("露营天气小程序的日出预览，用户向上拖动太阳查看从 6 时到 12 时的光线变化，为看日出安排起床时间。", "In a camping weather mini program, drag the sun upward to preview light from 6 to 12 and pick a wake-up time for watching the sunrise."),
    ],
    limit: copy("到达 12 点后继续向上不再增加。", "Dragging higher after noon keeps the time at 12."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("把向上位移映射到 6 至 12 时，同时降低天空暗度。", "Map upward travel to hours 6 through 12 and brighten the sky."),
      copy("向上拖动升起太阳，让时钟走到正午。", "Drag upward to raise the sun and advance to noon."),
    ],
    related: [
      link("light-pad", "在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
    ],
  },
  "radar-sweep": {
    scenarios: [
      copy("桌面端智能家居中枢或企业网络扫描面板的附近设备发现，扫描光束绕中心旋转，附近目标按角差衰减亮度，适合展示发现中的路由器、灯具或传感器。", "In a desktop smart home hub or network scanner, rotate a sweep beam around the center and fade nearby targets by angular distance as routers, lamps, or sensors are discovered."),
      copy("移动端 H5 展会室内地图或门店查找页的附近搜索，雷达光束扫过展位和商品位置，靠近光束的目标更亮，适合在陌生场馆里找附近展位。", "Use it in a mobile H5 venue map or store finder, sweeping a radar beam with brighter nearby booths or products so visitors can spot what is close."),
      copy("水族馆入口的触摸屏导览，雷达光束绕中心扫描，附近的喂食点和触摸池按角差亮起，观众点按可暂停扫描查看位置，适合馆内找路线。", "On a touchscreen guide at an aquarium entrance, a radar beam rotates around the center and nearby feeding stations and touch pools brighten by angular distance, with a tap to pause the sweep while finding a route."),
      copy("冷链仓库的平板巡检应用，仓管员查看周围蓝牙温湿度传感器的发现状态，光束扫过时靠近的传感器更亮，适合抽查冷库点位是否在线。", "On a tablet used for cold-chain warehouse checks, a worker watches nearby Bluetooth temperature sensors on the radar, with sensors brighter as the beam passes to confirm which cold-room points are online."),
      copy("桌面网页版的医院设备定位看板，工程师查看蓝牙标签标记的输液泵分布，扫描光束旋转并按角差衰减亮度，适合快速判断哪台设备在附近。", "On a desktop web equipment locator for a hospital, a technician views infusion pumps tagged with Bluetooth beacons on a rotating radar, with nearby pumps glowing brighter to see which units are close."),
    ],
    limit: copy("每周期旋转 360°，暂停后角度不变。", "Each cycle turns 360° and pausing holds the angle."),
    param: "beam",
    tip: copy("把光束角度从 20° 调到 100°，对比两次操作的变化。", "Compare the same action with beam angle set to 20° and 100°."),
    notes: [
      copy("一圈为 period 毫秒，按相邻帧的时间差累加角度。扫描过后按目标与光束的角差衰减亮度并扩大光圈。暂停和离屏时冻结角度，减少动态效果时每次前进 45°。", "Advance by frame delta with period milliseconds per revolution. Fade and expand each echo by angular distance behind the beam. Freeze offscreen or paused. Advance 45° per press with reduced motion."),
      copy("点按暂停扫描，光束经过目标时亮点增强。", "Tap to pause the sweep that lights each target as it passes."),
    ],
    related: [
      link("ring-timer", "用环形刻度显示剩余时间。", "Show time remaining on a dial."),
      link("radar-profile", "切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
  },
  "mute-memory": {
    scenarios: [
      copy("桌面端音乐或视频播放器的音量控件，用户静音后再次打开仍恢复之前的音量，波纹随当前有效音量变化，适合长时间播放页面。", "Use it in a desktop music or video player volume control, where unmuting returns to the previous volume and the waves reflect the audible level during long playback."),
      copy("移动端 H5 语音通话或音频 App 的通话设置，静音与音量分别保存，取消静音时不会突然跳到最大声，适合会议和客服场景。", "In a mobile H5 voice call or audio app, store mute and volume separately so unmuting does not jump to full volume, useful for meetings and customer support."),
      copy("桌面端视频会议应用的扬声器控制，参会者静音后再次点按恢复原来的音量，声波随有效音量变化，适合长时间会议。", "In a desktop video meeting app, muting the speaker and tapping again restores the previous volume while waves follow the audible level during long calls."),
      copy("平板端教室广播控制应用的音量开关，老师取消静音后回到之前的音量，波纹随当前音量变化，避免突然响声吓到学生。", "In a tablet classroom broadcast control app, the teacher unmutes to the earlier volume with waves matching the audible level so students are not startled."),
      copy("冥想小程序的背景音控制，用户静音后再次点按恢复原音量，声波随有效音量伸缩，适合睡前播放白噪音。", "In a meditation mini program, unmuting restores the previous background sound level and waves scale with the audible volume for bedtime white noise."),
    ],
    limit: copy("设为 60% 后静音，轨道保留 60% 的位置，恢复时回到 60%。", "Muting and restoring 60% returns to 60%."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("分开记录音量与静音。thickness 控制扬声器线宽，amplitude 控制波形高度，stagger 决定各段声波何时展开。静音保留亮度为 memory 的轨道和原位置，显示恢复值。拖动解除静音。", "Keep volume and mute separate. Use thickness for speaker strokes, amplitude for waveform height, and stagger for wave delays. While muted retain the track at memory percent opacity and show the restore level. Adjusting the volume unmutes it."),
      copy("静音时保留音量位置，点恢复让声波重新展开。", "Mute to keep a volume marker and restore to expand the waveform."),
    ],
    related: [
      link("decibel-meter", "拖动增益，指针摆入红区后亮起峰值灯。", "Slide the gain to swing the needle and light the peak warning."),
      link("waveform-seek", "点播放让波形逐段亮起，拖动可跳转。", "Play to light the waveform in sequence or drag to seek."),
    ],
  },
  "decibel-meter": {
    scenarios: [
      copy("桌面端音频工作站或播客录制网页的增益监视表，输入电平升高时指针向峰值移动，适合录音、混音和直播时快速判断是否过载。", "Use it in a desktop audio workstation or podcast recording page as a gain meter, where the needle moves toward peak as levels rise for recording, mixing, or live checks."),
      copy("移动端 H5 分贝测试或听力筛查 App 的峰值提示表，屏幕上的指针随环境声变化，帮助用户判断当前空间是否过吵或麦克风是否爆音。", "Use it in a mobile H5 sound level or hearing screening app, where the needle tracks ambient sound and warns whether a space is too loud or the microphone is clipping."),
      copy("桌面端直播推流软件的麦克风增益表，主播调节滑杆时指针向峰值摆动，接近峰值会亮起预警，方便在开播前检查是否过载。", "In a desktop live streaming app, the microphone gain meter swings toward peak as the host moves the slider and lights a warning near clipping before going live."),
      copy("商场录音亭触控屏上的麦克风电平表，用户滑过滑杆调节增益，指针随电平摆动并在峰值处亮起警示，避免录进爆音。", "On a mall recording booth touchscreen, users slide the gain control and watch the needle swing toward peak with a warning light to avoid clipped recordings."),
      copy("平板端 H5 物理声学实验页，学生滑动增益滑杆，指针在表盘上随输入电平移动，用来比较不同材料的隔音效果。", "On a tablet H5 physics sound lab, students slide the gain and watch the needle move along the dial to compare how well different materials block sound."),
    ],
    limit: copy("低于 0dB 熄灯，达到 0dB 亮灯。", "The warning stays off below 0dB and lights at 0dB."),
    param: "arc",
    tip: copy("把表盘角度从 90° 调到 150°，对比两次操作的变化。", "Compare the same action with dial arc set to 90° and 150°."),
    notes: [
      copy("将负 60 至正 6 分贝线性映射到表盘角度。", "Map minus 60 through plus 6 decibels linearly onto the dial arc."),
      copy("拖动增益，指针摆入红区后亮起峰值灯。", "Slide the gain to swing the needle and light the peak warning."),
    ],
    related: [
      link("mute-memory", "静音时保留音量位置，点恢复让声波重新展开。", "Mute to keep a volume marker and restore to expand the waveform."),
      link("waveform-seek", "点播放让波形逐段亮起，拖动可跳转。", "Play to light the waveform in sequence or drag to seek."),
    ],
  },
  "gaze-tracking": {
    scenarios: [
      copy("桌面端互动绘本或儿童教育网站的引导角色，插画角色的眼睛按各眼中心计算方向，瞳孔追随鼠标并限制在半径内，适合做阅读引导和品牌吉祥物。", "On a desktop interactive storybook or children's education site, make a guide character's pupils follow the pointer within a capped radius, ideal for reading guides and mascots."),
      copy("平板端 H5 博物馆语音导览或企业展厅的互动插画，手指在屏幕上移动时角色目光跟随，适合在触屏展项里吸引观众注意下一步说明。", "Use it in a tablet H5 museum audio guide or showroom illustration, where a guide character's eyes follow finger movement to draw attention to the next instruction."),
      copy("桌面网页版流浪动物领养站的首屏，等待领养的猫咪插画眼睛追随鼠标，移开指针后瞳孔回正，适合给领养页增加亲和力。", "On a desktop web adoption site for rescue animals, an illustration of a waiting cat follows the pointer with its eyes and recenters when the cursor leaves, adding a friendly touch to the adoption page."),
      copy("火车站服务台的触摸屏问询页，卡通站务员的视线跟随观众手指移动，手指离开屏幕后目光回正，适合在候车厅引导旅客注意问询页。", "On a touchscreen at a train station help desk, a cartoon attendant's eyes follow a visitor's finger across the screen and recenter when the hand leaves, adding a friendly touch to the waiting hall inquiry page."),
      copy("茶饮品牌移动端 H5 活动页里的杯子吉祥物，手指在手机屏幕上滑动时两只眼睛跟着转动，离开后回正，适合节庆活动时增加页面趣味。", "On a milk tea brand's mobile H5 campaign page, a cup mascot's eyes follow a finger moving across the phone screen and recenter when it leaves, adding playfulness to the holiday promotion."),
    ],
    limit: copy("移出后两个瞳孔偏移都回到 0。", "Both offsets return to zero on exit."),
    param: "reach",
    tip: copy("把追踪半径从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with tracking radius set to 4px and 16px."),
    notes: [
      copy("按各眼中心计算方向，将瞳孔偏移限制在半径内。", "Compute direction from each eye center and cap pupil travel at the radius."),
      copy("移动指针，两只眼睛跟随目标，移出后回正。", "Move the pointer to direct both eyes and leave to recenter."),
    ],
    related: [
      link("type-pressure", "沿文字移动，靠近指针的字被压扁。", "Move along the line to compress letters near the pointer."),
      link("light-pad", "在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
    ],
  },
  "tear-off-ticket": {
    scenarios: [
      copy("移动端 H5 活动入场或影院取票页面，向右撕下票根，印章落下表示检票完成，松手保留撕开结果，再次点按可以复原。", "On a mobile H5 event check-in or cinema pickup page, pull the stub right to stamp the ticket. Tap again to reset."),
      copy("桌面端优惠券中心或会员权益页的核销演示，用鼠标拖动票根确认使用优惠，适合线下门店展示和活动页面中的防误触确认。", "Use it in a desktop coupon center or membership benefits page, where dragging the stub confirms redemption and gives offline stores and event pages a deliberate action."),
      copy("展会入口的平板核销台，工作人员拖动电子票的票根完成检票，松手后保持撕开状态，再次点按可以复原以便下一位观众。", "At an exhibition entrance tablet check-in desk, staff drag the ticket stub to redeem entry, the detached state stays after release, and a tap resets it for the next visitor."),
      copy("洗车店小程序的次卡核销页，店员拖动票根撕开确认使用一次洗车，撕开后保持状态，再次点按恢复以便核对剩余次数。", "In a car wash mini program pass page, staff drag the stub to redeem one wash, and the torn state stays until a tap resets it to check remaining uses."),
      copy("桌面端影院售票系统的会员券核销页，检票员用鼠标拖动票根完成核销，松手后保持撕开效果，方便现场确认优惠已使用。", "In a desktop cinema ticketing system, staff drag the coupon stub with the mouse to redeem it, with the detached state staying after release."),
    ],
    limit: copy("演示只在本地记录检票状态。", "The demo records admission locally."),
    param: "threshold",
    tip: copy("从 48px 调到 72px，给手指留出更多拉回取消的空间。", "Raise the threshold from 48px to 72px for more room to pull back."),
    notes: [
      copy("让齿孔沿同一条线咬合，向右拖动时票根绕左下角偏转。", "Align the perforations and rotate the moving stub around its lower left corner."),
      copy("接入票务系统时，等服务端确认后再显示已检票。", "Wait for the server to confirm admission before marking a ticket as used."),
    ],
    related: [
      link("slide-to-confirm", "在固定轨道内滑动确认。", "Confirm an action on a fixed track."),
      link("corner-peel", "从纸角掀开下一层。", "Peel a corner back to reveal another layer."),
    ],
  },
  "crosshair-reveal": {
    scenarios: [
      copy("桌面端插画教程或画师作品集的线稿与上色对照区，拖动十字交点同时改变彩色区域宽高，松手吸附网格，便于观察同一细节的前后差异。", "On a desktop illustration course or artist portfolio, drag the crosshair to resize a color layer over aligned line art and snap to the grid when comparing details."),
      copy("平板端 H5 摄影后期教学或图层蒙版演示，用手指拖动交点查看调色前后，适合课堂演示和客户审稿时局部对照。", "Use it in a tablet H5 photo editing lesson or layer mask demo, where dragging the handle compares before and after colors for classroom demos and client reviews."),
      copy("桌面端漫画上色软件的前后对照视图，画师拖动十字交点同时改变彩色区域的宽高，松手后吸附到网格，便于检查同一细节的上色差异。", "In a desktop comic coloring app, artists drag the crosshair to resize the colored layer over line art and release to snap to the grid when comparing details."),
      copy("美术馆修复展的触控对照屏，观众用手指拖动十字交点查看修复前后的局部，拖动两个轴向可以分别控制彩色区域的宽高。", "On an art restoration exhibit touchscreen, visitors drag the crosshair to compare before and after sections, resizing the color layer along both axes before it snaps to the grid."),
      copy("装修公司小程序的墙面翻新对比页，业主拖动十字交点查看旧墙与翻新后的差异，松手后吸附网格，方便和设计师确认方案。", "In a renovation company mini program, homeowners drag the crosshair to compare the old wall with the finished look and release to snap to the grid before approving the plan."),
    ],
    limit: copy("两层图需要相同的构图和宽高比。", "Match the framing and aspect ratio of both layers."),
    param: "grid",
    tip: copy("用 5% 查看局部细节，改成 25% 可按四分之一幅图对照。", "Use 5% for detail work or 25% to compare quarters."),
    notes: [
      copy("裁切上层，保留底图的完整尺寸。", "Clip the top layer and keep the base at full size."),
      copy("只在交点接管双轴拖动，画面其余部分保留页面纵向滚动。", "Capture both axes on the handle and allow vertical page scrolling elsewhere."),
    ],
    related: [
      link("image-comparison", "只沿一个方向对比两张图。", "Compare two images along one axis."),
      link("image-magnifier", "放大指针附近的细节。", "Inspect details under the pointer."),
    ],
  },
  "scroll-minimap": {
    scenarios: [
      copy("桌面端长页作品集或交互式图文手册，右侧小地图按正文顺序列出缩略图，视窗框高亮当前段落，同时看到相邻的下一张图。", "On a desktop long-form portfolio or illustrated manual, show thumbnails in document order along the right side and highlight the current section with a frame that can span adjacent images."),
      copy("平板端 H5 数字展览导览或家居画册，小地图用实际内容比例分配缩略图空间，帮助观众在长页面中快速定位正在观看的展品。", "Use it in a tablet H5 digital exhibition guide or furniture catalog, scaling thumbnail space to actual content height so visitors can locate the work currently in view."),
      copy("微信小程序房产中介的楼盘详情长页，看房者滚动时右侧缩略图小地图的视窗框标出当前户型段落。", "In a real estate agency's long property listing on WeChat mini program, the viewport frame on the right-hand thumbnail minimap marks the current floor plan section as buyers scroll."),
      copy("桌面客户端在线课堂的电子教材长页，学生滚动时右侧小地图按章节顺序排列缩略图，框出当前页。", "In the e-textbook embedded in a desktop learning app, a minimap on the right lists thumbnails in chapter order and frames the current section as students scroll."),
      copy("城市规划展览馆触屏的展区图录，观众滑动长页时侧边缩略图框随当前展区移动，同时露出相邻展区。", "On a city planning exhibition hall's touchscreen gallery guide, the thumbnail frame moves with the current zone as visitors scroll the long page and shows the neighboring zone alongside."),
    ],
    limit: copy("示例中四幅画各占一屏。", "Each of the four prints takes one screen."),
    param: "width",
    tip: copy("从 40px 加宽到 80px，看看窄屏上能否分辨每幅缩略图。", "Try 40px and 80px to check thumbnail clarity on narrow screens."),
    notes: [
      copy("内容高度不同时，按实际高度分配缩略图空间。", "Size thumbnails in proportion to the height of each section."),
      copy("用实际滚动位置更新视窗框，中途打断也能对齐。", "Read the scroll offset to keep the frame aligned during interruptions."),
    ],
    related: [
      link("reading-progress-ring", "用圆环节省导航空间。", "Save space with a reading progress ring."),
      link("scroll-card-stack", "用层叠展示相邻作品。", "Stack neighboring pieces as you scroll."),
    ],
  },
  "prismatic-headline": {
    scenarios: [
      copy("桌面端音乐节官网或艺术展览专题页的首屏标题，鼠标划过时笔画内留下彩色轨迹，移动越快彩带越长，适合预览海报主题。", "On a desktop music festival or art exhibition hero, pointer strokes leave colored ribbons inside the letters, with faster movement drawing longer trails."),
      copy("移动端 H5 潮流品牌或数字艺术展的互动标题，手指在标题上滑动留下彩色流光，颜色限制在笔画内部并保持文字可读。", "Use it for an interactive title on a mobile H5 fashion brand or digital art show, where finger strokes leave flowing color inside the letterforms while keeping them readable."),
      copy("平板端数字艺术展的导览标题，手指在标题上滑动留下彩色流纹，颜色留在笔画内，观众可以边看边玩。", "On a tablet docent page at a digital art show, let visitors drag a finger across the title so colored ribbons spread inside the strokes and fade."),
      copy("商场美妆专柜的触控宣传屏，顾客划过新品发布标题时彩带沿笔画铺开再褪去，适合吸引路过顾客停留。", "On a cosmetics counter touchscreen, let shoppers sweep a finger over the launch title and leave ribbons of color inside the letterforms."),
      copy("桌面端网页的潮流杂志专题页封面标题，鼠标划过时彩色流纹留在笔画里，移动越快彩带越长。", "On a desktop web fashion magazine feature, sweep the pointer across the headline and let faster strokes draw longer ribbons inside the letters."),
    ],
    limit: copy("短标题能给笔画留出更多上色空间。", "Short headlines leave more room for color inside each letter."),
    param: "radius",
    tip: copy("从 40px 调到 112px，比较单个笔画和整段文字的上色范围。", "Try 40px for one stroke or 112px for several letters at once."),
    notes: [
      copy("保留可读的标题，色带层对读屏隐藏。", "Keep the title accessible and hide the color layer from screen readers."),
      copy("字体加载后重新测量笔画，按画布比例换算触点。", "Measure the text after fonts load and scale pointer coordinates to the canvas."),
    ],
    related: [
      link("gradient-text-sweep", "让高光自动扫过标题。", "Sweep a highlight across the headline."),
      link("type-pressure", "让指针附近的字形变矮。", "Compress letters near the pointer."),
    ],
  },
  "hanging-gallery": {
    scenarios: [
      copy("桌面端版画商店或艺术画廊官网的展品墙，鼠标横向拖动整排挂画，画片随方向轻微倾斜，松手后逐渐摆正，适合浏览系列作品。", "On a desktop print shop or art gallery site, drag a row of framed works sideways so the prints lean with the motion and settle back on release."),
      copy("移动端或平板 H5 明信片店与线上展览，手指滑动浏览悬挂的摄影作品或插画，适合文创商店和艺术家个人主页。", "Use it in a mobile or tablet H5 postcard shop or online exhibition, where a swipe moves hanging photos or illustrations for stationery stores and artist portfolios."),
      copy("桌面端家居软装应用的挂画搭配墙，用户用鼠标横向拖动一排装饰画查看不同组合，画框随方向轻微倾斜，松手后慢慢摆正。", "In a desktop home decor app, users drag a row of framed prints sideways to try arrangements while the frames swing with the motion and settle on release."),
      copy("文创展馆的触控展示墙，观众用手指滑动一排明信片和版画，固定销沿轨道移动，画面轻轻摆动后回正，方便挑选喜欢的作品。", "On a cultural gift shop touchscreen display wall, visitors swipe a row of postcards and prints so the pins slide along the rail and the prints swing back into place."),
      copy("独立书店小程序的封面展示页，读者横向拖动一排新书封面，书封随方向轻微摆动，松手后摆正，便于浏览本周推荐。", "In an independent bookstore mini program, readers drag a row of new book covers sideways and watch them swing and settle to browse the weekly picks."),
    ],
    limit: copy("一次拖动最多换一张画。", "Each drag moves at most one print."),
    param: "angle",
    tip: copy("先试 6°，再调到 26°，观察绳子和画片的摆幅。", "Compare the swing of the pins and prints at 6° and 26°."),
    notes: [
      copy("把吊线和画片放在同一个旋转容器里。", "Rotate the string and print together around the pin."),
      copy("等画片完全移出视口后，再从另一侧补入。", "Wrap a print to the opposite side only after it leaves the frame."),
    ],
    related: [
      link("hanging-badge", "拖动一张工牌，观察单个挂点。", "Drag a badge to explore a single pivot."),
      link("spring-carousel", "让每张图沿水平方向回弹。", "Keep the rebound on a horizontal track."),
    ],
  },
  "noise-dissolve": {
    scenarios: [
      copy("桌面端智能照明或室内设计网站的场景对比区，点击在白天暖光与夜晚冷光之间溶解切换，适合展示同一空间两种灯光方案。", "Use it on a desktop smart lighting or interior design site to dissolve between warm daylight and cool evening scenes, comparing two lighting schemes in one room."),
      copy("移动端 H5 修图或家居 App 的光照预览，点按切换两张场景图，中途再次点按可以看到边缘原路退回，适合对比滤镜和日夜照片。", "In a mobile H5 photo editor or home app, tap to switch two lighting versions and tap during the transition to watch the edge retrace, useful for filters and day-night photos."),
      copy("桌面端建筑可视化软件的方案对比，点击在日景与夜景之间以不规则边缘完成溶解切换，方便向客户展示同一建筑的两种光照。", "In a desktop architectural visualization app, click to dissolve between day and night along a rippling edge so clients can compare two lighting schemes for one building."),
      copy("平板端酒店预订 H5 的房型预览页，点按切换白天与夜景照片，过渡中再次点按可以看到边缘沿原路退回，帮助住客确认窗外景色。", "On a tablet H5 hotel booking room preview, tap to switch between day and night photos and tap again during the transition to retrace the edge along the same path."),
      copy("售楼处触摸屏的样板间光照对比，购房者点按切换日景和夜景并沿不规则边缘溶解，比较同一户型的采光效果。", "On a sales office touchscreen, buyers tap to dissolve between daytime and evening views of a model apartment along a rippling edge to compare natural light."),
    ],
    limit: copy("两幅画要对齐，主体错位会在边缘出现重影。", "Align both scenes to avoid double edges around the subject."),
    param: "roughness",
    tip: copy("用 15% 保留圆形轮廓，调到 90% 让边缘散成小块。", "Use 15% for a round outline or 90% to break the edge into clusters."),
    notes: [
      copy("提前准备两张图，点击后只更新过渡区域的颜色。", "Prepare both images before the first tap and blend along the moving edge."),
      copy("中途反向时保留同一张噪声图和起点。", "Reuse the noise field and origin when reversing."),
    ],
    related: [
      link("pixel-dissolve", "让像素块向外飞散。", "Scatter blocks of pixels outward."),
      link("crosshair-reveal", "用十字线手动控制揭开的范围。", "Drag a crosshair to control the reveal area."),
    ],
  },
  "disc-carousel": {
    scenarios: [
      copy("桌面端唱片店或音乐厂牌官网的专辑陈列，左右拖动唱片轮播，靠近中央的唱片转正并露出封套图案，适合专辑推荐和新歌发布。", "On a desktop record store or music label site, drag records left and right so the center album turns toward the viewer, useful for album features and new releases."),
      copy("移动端 H5 音乐收藏或播客节目选择页，手指滑动唱片浏览专辑，中央唱片盘面旋转，适合在手机上挑歌和展示歌单封面。", "Use it in a mobile H5 music collection or podcast picker, where swiping turns each record as it reaches the center to browse albums or playlist art on a phone."),
      copy("桌面端 DJ 混音软件的曲库浏览区，音乐人横向拖动唱片，滑到中央的唱片转正并旋转标签，方便挑选下一首混音曲目。", "In a desktop DJ mixing app, drag records sideways so the disc that slides into the center turns toward the viewer and spins its label while browsing tracks."),
      copy("音乐杂志 iPad 应用的年度唱片盘点，读者横向滑动唱片浏览年度专辑，唱片靠近中央时翻正并旋转盘面，方便边读边听。", "On a music magazine tablet app, readers swipe sideways through records so each disc turns toward the viewer and spins its label as it centers."),
      copy("咖啡馆点唱机的触控屏，顾客横向滑动黑胶唱片挑选歌曲，中央唱片转正并旋转标签，滑动到位后即可点播。", "On a cafe jukebox touchscreen, customers drag records sideways to pick a song, and the disc turns toward the viewer with its label spinning at center before playing."),
    ],
    limit: copy("点选唱片只切换封面，不播放音频。", "Selecting a record changes the artwork without playing audio."),
    param: "tilt",
    tip: copy("从 24° 调到 64°，观察侧边盘面变窄后还看不看得清盘标。", "Try 24° and 64° to see how much of each side label stays visible."),
    notes: [
      copy("用固定宽度的容器接收拖动，避免倾角改变命中范围。", "Keep the drag target fixed as the records tilt."),
      copy("让盘标跟着转，盘面反光只随位置变化。", "Spin each label while keeping the reflections tied to its position."),
    ],
    related: [
      link("vinyl-player", "演示唱臂落下和唱片加速。", "Lower the tonearm and spin up one record."),
      link("hanging-gallery", "查看画片绕挂点摆动的效果。", "Try prints that swing from pins."),
    ],
  },
  "voxel-burst": {
    scenarios: [
      copy("移动端 H5 游戏或学习 App 的长按奖励徽章，按住后方块收紧、进度环走满再向外飞出并拼回，适合完成关卡或连续打卡后的解锁反馈。", "Use it for a hold-to-unlock reward badge in a mobile H5 game or learning app, where the cube contracts, flies apart, and reassembles after someone finishes a level or streak."),
      copy("桌面端品牌活动页或开发者社区的互动徽章，鼠标长按蓄力后释放方块，适合发布成就、活动抽奖和会员等级揭晓。", "Use it as an interactive achievement badge on a desktop campaign or developer community page, where a held press builds up and bursts to reveal a level or reward."),
      copy("桌面端解谜游戏的成就解锁按钮，玩家长按方块直到进度环走满，方块收紧后向外飞散并回位，给通关时刻一个完整反馈。", "In a desktop puzzle game, the player holds the cube until the ring fills, and the blocks contract, fly outward, and return to place for a full achievement reveal."),
      copy("平板端企业培训应用的课程通关徽章，学员长按后才解锁下一课，进度环走满时方块散开再拼回，确认课程已完成。", "In a tablet corporate training app, trainees hold the badge to unlock the next lesson and the blocks burst and reassemble when the ring fills."),
      copy("科技馆互动集章机的触控屏，观众长按徽章印面完成集章，方块收紧后向外散开再合拢，留下清晰的完成提示。", "On a science museum stamp kiosk touchscreen, visitors press and hold the badge face to collect a stamp, and the blocks contract and burst before reassembling."),
    ],
    limit: copy("小方块聚回原位后才能再次蓄力。", "Wait for the cube to reassemble before charging again."),
    param: "holdMs",
    tip: copy("先试 400ms，再试 1400ms，留意松手取消的时间是否充足。", "Compare 400ms with 1400ms to leave enough time to cancel."),
    notes: [
      copy("按实际经过的时间判断蓄力是否完成。", "Measure elapsed time to determine when the charge completes."),
      copy("只在蓄满时发出一次完成通知，松手后才能开始下一轮。", "Signal completion once at full charge and require release before restarting."),
    ],
    related: [
      link("hold-to-delete", "给需要确认的操作加上长按计时。", "Use a timed hold to confirm an action."),
      link("confetti-burst", "完成时从按钮周围撒出彩纸。", "Scatter confetti around the button on completion."),
    ],
  },
  "fractured-type": {
    scenarios: [
      copy("桌面端活动官网的章节标题或作品集项目链接，鼠标移动时控制裂纹高度，点按后固定分开的双色切面，移开后仍可查看。", "On a desktop event site or portfolio link, move the pointer to position a fracture and click to pin the two colored edges open after the pointer leaves."),
      copy("移动端 H5 音乐节主题页或新品发布海报的标题，手指拖动调整裂纹位置，点按固定切面，适合作为可探索的互动标题。", "Use it as an explorable title on a mobile H5 music festival or product launch poster, dragging to position the seam and tapping to pin the split colors."),
      copy("平板端密室逃脱预约页的活动标题，手指拖动裂纹位置，点按固定分开的双色切面，移开手指后仍能查看。", "On a tablet escape room booking page, drag a finger to position the seam in the event title and tap to pin the two colored edges open."),
      copy("剧院大堂的触摸屏演出季海报，观众拖动裂纹高度再点按锁定，分开的两半露出双色切面。", "On a theater lobby touchscreen, let visitors drag the fracture across the season poster title and tap to keep the split open after they lift a finger."),
      copy("桌面端海报设计应用的标题预览，鼠标移动控制裂纹高度，点击后固定分开的双色切面，方便核对配色。", "In a desktop poster design app, move the pointer to set the crack height on a title and click to pin the split for a closer color check."),
    ],
    limit: copy("细笔画或多行标题不易看清裂纹。", "Fine strokes and multiline titles make the split harder to see."),
    param: "gap",
    tip: copy("从 6px 调到 24px，比较切面宽度和文字可读性。", "Compare gaps of 6px and 24px to keep the split readable."),
    notes: [
      copy("两层文字共用字体和行高，避免合拢时错位。", "Use the same font and line height for both halves."),
      copy("给触屏保留点按入口，只让读屏读取一份文字。", "Support taps on touchscreens and expose the title only once to screen readers."),
    ],
    related: [
      link("type-pressure", "沿标题移动，改变附近字形的高度。", "Move across a title to compress nearby letters."),
      link("prismatic-headline", "把流动的颜色限制在笔画里。", "Keep flowing color inside the letters."),
    ],
  },
  "curtain-menu": {
    scenarios: [
      copy("桌面端旅行杂志的专题目录，悬停或键盘聚焦不同目的地时左侧预览图随之更换，点选目的地后菜单收起、主图才正式切换，适合多目的地专题。", "On a desktop travel magazine feature menu, preview destinations as the pointer or keyboard focus moves, then close the menu and update the main image only after selection."),
      copy("平板端艺术展互动导览或设计作品集导航，点按或聚焦项目先预览缩略图，确认后幕布菜单收起并加载项目主图，适合展厅现场的触屏浏览。", "Use it in a tablet art exhibition guide or design portfolio, previewing a thumbnail on focus or tap and closing the curtain menu to load the selected project's main image."),
      copy("桌面网页版独立电影节的展映单元菜单，观众悬停或键盘聚焦不同单元时先看到预览剧照，点选后幕布菜单收起、主图才正式切换，适合多单元专题页。", "On a desktop web indie film festival program, visitors hover or tab through sections to preview stills, and the main image updates only after a selection closes the curtain menu."),
      copy("酒店大堂的触摸屏楼层导览，客人点按餐厅、健身房或宴会厅先预览实景图，确认后幕布菜单收起并加载该区域的主图，适合陌生客人查找设施。", "On a hotel lobby touchscreen directory, guests tap a restaurant, gym, or ballroom to preview a photo and then close the curtain menu to load that venue's main image while locating facilities."),
      copy("新茶饮小程序的产品系列页，用户点按某一系列先预览杯型图，确认后幕布菜单收起并展示该系列主图，适合节日新品上线时浏览菜单。", "In a tea brand mini program's product menu, a customer taps a series to preview a cup image and then closes the curtain menu to show the series hero image while browsing seasonal drinks."),
    ],
    limit: copy("示例只切换演示区内的三幅画。", "The demo switches between three illustrations within the preview."),
    param: "stagger",
    tip: copy("将间隔从 0ms 调到 100ms，比较选项同时出现和依次落下的差别。", "Try 0ms to show all items at once or 100ms to bring them in one at a time."),
    notes: [
      copy("让预览跟随指针和焦点，确认后再更新主图。", "Preview on hover and focus, then update the main image on selection."),
      copy("用 inert 阻止键盘进入收起的菜单。", "Use inert to keep the closed menu out of the tab order."),
    ],
    related: [
      link("adaptive-dropdown", "让菜单根据可用空间选择展开方向。", "Place the menu where it has room to open."),
      link("scroll-curtain-reveal", "用滚动控制幕帘开合。", "Use scroll position to open the curtains."),
    ],
  },
  "scissor-reveal": {
    scenarios: [
      copy("移动端 H5 电子贺卡或礼物电商的揭晓页，手指沿虚线向右剪开纸面，剪过一半才正式打开，适合生日、节日和伴手礼。", "On a mobile H5 greeting card or gift shop reveal, drag scissors along the line to cut the paper open, with the cut length deciding whether it stays open for birthdays and holidays."),
      copy("桌面端活动邀请函或品牌节日专题的创意揭幕，用鼠标或触屏剪开封面露出礼物与祝福，适合营销活动和线上展览入口。", "Use it for event invitations or a brand holiday feature, letting visitors cut open the cover with a mouse or touch to reveal a gift or greeting before entering."),
      copy("平板端 H5 在线花店的母亲节贺卡页，手指向右拖动剪刀剪开纸面，剪过一半才正式展开祝福，适合下单前给妈妈写句话。", "On a tablet H5 online florist page for Mother's Day cards, drag scissors to the right to cut open the cover, and the cut length at release decides whether the greeting opens."),
      copy("蛋糕店小程序的生日惊喜礼盒页，用户向右拖动剪刀沿虚线剪开包装，剪过一半后纸面展开露出惊喜内容。", "In a bakery mini program birthday surprise page, drag scissors to the right along the line and the cover opens to show the surprise if cut far enough."),
      copy("桌面端电子贺卡制作软件的预览窗口，作者用鼠标向右拖动剪刀剪开封面，剪过一半确认展开，提前松手则纸面保持闭合。", "In a desktop e-card maker preview, drag the scissors to the right to cut the cover open, and releasing past halfway opens the card while an earlier release keeps it closed."),
    ],
    limit: copy("横向拖动只作用于纸封，页面仍可上下滚动。", "Drag across the paper horizontally. Vertical gestures still scroll the page."),
    param: "threshold",
    tip: copy("先试 45%，再试 85%，比较松手后能否自动剪完。", "Try 45% and 85% to compare how far you need to drag."),
    notes: [
      copy("让两片纸共用剪刀的位置，避免切口错位。", "Use the same blade position to clip both halves."),
      copy("剪完前保留取消操作，揭幕后允许重新封好。", "Allow cancellation during the cut and a reset after the reveal."),
    ],
    related: [
      link("tear-off-ticket", "沿齿孔撕开票根。", "Pull a stub along its perforations."),
      link("corner-peel", "从一角掀开纸张。", "Peel a corner to reveal the next layer."),
    ],
  },
  "scroll-refraction": {
    scenarios: [
      copy("桌面端插画长卷或博物馆线上展览的导览页，滚动时上下边缘的色彩朝不同方向错开，画面中央的角色和文字保持清晰原色。", "On a desktop illustrated scroll or museum online exhibition, split colors near the top and bottom edges while scrolling and keep the central figures and text sharp in their original colors."),
      copy("移动端 H5 艺术展导览或音乐节视觉长图，手指滑动时边缘出现轻微折射，主要信息留在画面中央，适合在手机上浏览横幅插画。", "Use it in a mobile H5 art exhibition guide or music festival visual story, letting edges refract slightly on scroll while important content stays centered and clear."),
      copy("微信小程序精酿啤酒品牌的新品长图，用户滑动浏览酒标故事时，上下边缘出现轻微色散，中央文字保持清晰。", "In a craft beer brand's launch story on WeChat mini program, the top and bottom edges shift colors slightly as users scroll while central text stays sharp."),
      copy("平板端水族馆的科普长页，游客滑动时画面边缘的珊瑚色彩轻微错开，中央的鱼群和解说文字保持原色。", "On an aquarium's long science page viewed on a tablet, colors near the edges separate slightly as visitors scroll while the central fish and captions stay sharp in their original colors."),
      copy("科技馆触屏的视觉艺术长图，观众滑动时边缘折射轻微，主要展品留在画面中央清晰可读。", "On a science museum touchscreen's visual art story, edges refract slightly as visitors scroll while the main artwork stays centered and readable."),
    ],
    limit: copy("尽量让正文避开有色散的上下边缘。", "Keep body text away from the refracted edges."),
    param: "dispersion",
    tip: copy("先切换原图和折射，对比桥柱顶端的弯曲。再从 6px 调到 28px，观察彩边变宽。", "Toggle the original to compare the bridge towers. Then raise the separation from 6px to 28px to widen the color fringes."),
    notes: [
      copy("先绘制完整长卷，滚动时只重算边缘像素。", "Draw the full strip once and resample just the edges as it scrolls."),
      copy("保留可聚焦的原生滚动区，让页面在两端接着滚动。", "Keep a focusable native scroll region so scrolling can continue at either end."),
    ],
    related: [
      link("ripple-distortion", "在触点周围产生局部折射。", "Refract the image around a tap."),
      link("scroll-parallax", "用不同速度移动前景与背景。", "Move the foreground and background at different speeds."),
    ],
  },
  "type-pressure": {
    scenarios: [
      copy("桌面端字体工作室或创意海报网站的互动标题，鼠标靠近时附近字符按水平距离压缩，底边固定并保持行内对齐。", "On a desktop type studio or creative poster site, compress nearby characters by horizontal pointer distance while keeping each baseline aligned within the line."),
      copy("平板端互动展览或博物馆数字导览页的章节标题，指针扫过时字面局部受压，适合展示字形实验和视觉主题。", "Use it for chapter titles in a tablet interactive exhibition or museum guide, compressing glyphs near the pointer to showcase typographic experiments and visual themes."),
      copy("桌面端电子杂志制作应用的封面标题预览，鼠标沿标题移动时附近字形被压扁，底边固定保持行内对齐。", "In a desktop magazine layout app, move the pointer along a cover title to compress nearby glyphs while baselines stay aligned."),
      copy("桌面端网页的电影节排片页章节标题，指针横向划过时邻近字符纵向压缩，字形实验风格适合专题页。", "On a desktop web film festival schedule page, sweep the pointer across a section heading so characters near it flatten vertically while the baseline holds."),
      copy("嵌入在音乐流媒体网页里的专辑专题标题，鼠标划过文字时局部受压，字符底边始终对齐。", "On an album feature embedded in a music streaming site, let the pointer squeeze glyphs along the title while each character keeps its baseline."),
    ],
    limit: copy("移出后所有字的纵向比例回到 1。", "All vertical scales return to one on exit."),
    param: "depth",
    tip: copy("把压缩幅度从 20% 调到 70%，对比两次操作的变化。", "Compare the same action with compression set to 20% and 70%."),
    notes: [
      copy("按水平距离衰减压缩比例，底边固定。", "Reduce compression with horizontal distance and anchor each baseline."),
      copy("沿文字移动，靠近指针的字被压扁。", "Move along the line to compress letters near the pointer."),
    ],
    related: [
      link("gaze-tracking", "移动指针，两只眼睛跟随目标，移出后回正。", "Move the pointer to direct both eyes and leave to recenter."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "infinite-marquee": {
    scenarios: [
      copy("桌面端行业大会官网的嘉宾预告或活动公告横条，两组文字循环滚动展示多场议程，鼠标悬停时降到四分之一速度便于阅读。", "On a desktop conference site, loop two equal runs of speaker previews or event announcements and slow them to quarter speed on hover for easier reading."),
      copy("移动端 H5 品牌新品发布或门店促销公告栏，单行持续滚动展示核心卖点与活动时间，两组等宽文字保证首尾无缝衔接。", "Use it for a mobile H5 launch or store promotion bar, scrolling one line of key offers and dates with two equal runs for a seamless loop."),
      copy("桌面端行情终端应用的公告横条，两组债券公告循环滚动，鼠标悬停降到四分之一速度，交易员能看清发行时间。", "In a desktop market terminal app, loop bond announcements in a horizontal marquee and slow them to quarter speed on hover so traders can catch the offering dates."),
      copy("平板端餐厅门口的等位屏，今日推荐与营业时间单行循环滚动，顾客点按可暂停细看。", "On a tablet waitlist display at a restaurant entrance, loop today's specials and hours in one line and pause on tap so guests can read them."),
      copy("机场到达厅的触控指引屏，行李提取和交通提示循环滚动，乘客点按暂停后保留当前位置。", "On an arrival hall wayfinding kiosk at an airport, scroll baggage claim and transit tips in a loop and hold the position when a traveler taps to pause."),
    ],
    limit: copy("只向读屏软件提供一组文字，暂停后保留当前位置。", "Expose one copy to screen readers and hold the offset when paused."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("复制两组等宽文字，每轮移动一组的宽度，悬停时降到四分之一速度。", "Repeat two equal runs and move one run per cycle at quarter speed on hover."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("staggered-text", "开启文字波浪，让单元依次起伏。", "Enable the wave to move each unit in sequence."),
      link("text-on-path", "文字沿圆周旋转，点按可暂停或继续。", "Letters rotate around a circle until you tap to pause or resume."),
    ],
  },
  "pixel-dissolve": {
    scenarios: [
      copy("桌面端摄影作品集或展览官网的相片切换，同一张画面被拆成 12 列 8 行的像素格并朝固定方向散开，下一张从格子里显现，适合专题封面和视觉作品。", "On a desktop photography portfolio or exhibition site, dissolve each photo into a 12-by-8 grid of cells moving in fixed directions to reveal the next image for a feature cover."),
      copy("移动端 H5 海报揭晓或艺术展品图集，点按下一张时像素格依次扩散切换，适合逐张浏览竖版海报并保持画面主体可见。", "Use it for poster reveals or artwork galleries in a mobile H5 app, letting a tap scatter pixel cells to reveal the next vertical poster while keeping the subject readable."),
      copy("商场快闪店的触摸屏互动海报，顾客点按画面后像素格按固定方向散开，再点一次重新拼回完整海报，适合需要停留拍照的互动装置。", "On a pop-up shop touchscreen, customers tap the poster to scatter its pixel cells along fixed directions and tap again to rebuild the full image, which suits an interactive photo stop."),
      copy("平板端数字艺术杂志的封面特写，读者点按封面让 12 列 8 行的像素格散开，再点按一次恢复原图，适合艺术杂志深读专题的封面互动。", "On a tablet digital art magazine, readers tap the cover to scatter a 12-by-8 grid of pixel cells and tap once more to restore the original image for a feature cover interaction."),
      copy("嵌入式页面里的音乐节电子手册封面，读者点按封面散开像素块，再点按拼回原图作为开场互动，帮助读者记住这届主视觉。", "In an embedded festival program booklet, readers tap the cover to break it into pixel cells and tap again to piece it back together as an opening interaction that leaves the key visual in mind."),
    ],
    limit: copy("中途反向沿原路径返回，拼合后不留缝隙。", "Reverse in place and leave no seams once assembled."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("前景分成 12 列 8 行，按格子位置错开扩散。碎片由左上向右下依次完全淡出，露出第二幅图。反向时按相反顺序归位，结束后显示一整张图以消除接缝。", "Split the foreground into 12 columns and eight rows. Stagger the scatter from top left to bottom right, fading every tile completely to reveal the second image. Reverse the order to reassemble, then display the full image to remove seams."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("image-blinds", "点按图片，竖条依次翻到下一张风景。", "Tap the image to flip vertical strips to the next scene."),
      link("page-wipe", "点按换页，色块遮住画面后向另一侧退场。", "Tap to switch pages behind a color panel that exits on the opposite side."),
    ],
  },
  "ring-gallery": {
    scenarios: [
      copy("桌面端数码新品或家居品牌官网的商品橱窗，左右拖动六张产品图绕环转动，鼠标或触控板都能横向浏览，适合展示同一系列的不同角度。", "On a desktop product showcase for new tech or home goods, drag six images around the ring to browse a series from different angles with a mouse or trackpad."),
      copy("移动端或平板 H5 音乐专辑、摄影作品集选图页，手指横向滑动切换唱片封面或照片，每次一张的节奏让窄屏选图更可控。", "Use it in a mobile or tablet H5 album or photography picker, where a horizontal swipe turns one cover or photo at a time for more controlled selection on a small screen."),
      copy("桌面端游戏启动器的角色皮肤选择页，玩家左右拖动六张皮肤图绕环转动，松手后最近的图片回到中央，方便比较同一角色的不同造型。", "In a desktop game launcher skin picker, drag six character images sideways around the ring and release to center the nearest one for comparing looks."),
      copy("酒店大堂的触控一体机展示六张客房实景图，客人左右拖动查看不同房型，松手后最近的图片停在中央，方便前台介绍。", "On a hotel lobby kiosk, six room photos turn around a ring as guests drag sideways and the nearest one centers on release for front desk explanations."),
      copy("茶叶品牌小程序的礼盒选择页，顾客左右滑动六种包装图，松手后最近的图片居中，方便挑出送礼的那一款。", "In a tea brand mini program gift box picker, customers swipe sideways through six package images and release to center the nearest option."),
    ],
    limit: copy("左右键每次转一格，跨过首尾时保持旋转方向。", "Move one slot per arrow press and keep direction across the wrap."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("六张图相隔 60 度，每横移 64px 转过一张。", "Space six images 60 degrees apart and rotate one position per 64px."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("horizontal-scroll-gallery", "纵向滚动时，三张风景图依次从右侧移入。", "Scroll down to pull three landscapes into view from the right."),
      link("card-shuffle", "点按牌堆，顶牌滑到侧面再插入底部。", "Tap the deck to slide the top card out and tuck it underneath."),
    ],
  },
  "hanging-badge": {
    scenarios: [
      copy("桌面端行业大会官网的嘉宾或团队名片页，鼠标拖动工牌产生倾斜摆动，松手后摆动逐渐减小，适合展示参会证和团队成员。", "On a desktop conference speaker or team page, let visitors drag a badge so it tilts and swings back with a diminishing arc, useful for event passes and staff profiles."),
      copy("移动端 H5 电子参会证或企业培训 App 的学员卡，手指拨动名片查看另一侧信息，轻度弹性反馈让证件浏览更接近实体物件。", "Use it for a mobile H5 event badge or corporate training learner card, where a finger flick bounces the profile around its pivot and makes credential browsing feel more tactile."),
      copy("桌面端网页的咖啡连锁品牌团队页，鼠标拖动咖啡师工牌向一侧摆动，松手后摆动逐渐减弱，帮助访客认识门店主理人。", "On a desktop web team page for a coffee chain, drag a barista badge sideways so it swings and settles with a diminishing arc, helping visitors meet the store leads."),
      copy("平板端酒店员工培训应用的学员证页面，手指拖动工牌使其绕挂点摆动，松手后慢慢停稳，方便培训现场核对身份。", "In a tablet hotel staff training app, finger drag swings the learner badge around its pin and settles it on release for on-site identity checks."),
      copy("行业峰会自助制证机的触控屏上，参会者拖动刚打印的工牌预览摆动效果，松手后摆动渐停，顺便确认姓名和二维码清晰可见。", "On a conference badge printing kiosk touchscreen, attendees drag the badge to see it swing and settle, checking that the name and QR code are clear."),
    ],
    limit: copy("挂点固定，摆动过程中绳长不变。", "Keep the anchor still and the strap length constant."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("把水平位移换成角度，松手后用逐次减半的反向摆幅回正。", "Map horizontal travel to a capped angle and halve each return swing."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("spring-rope", "上下拉动绳结，松手后绳索往复振荡。", "Pull the knot vertically and release it to set the string vibrating."),
      link("floating-drag-card", "拖动便签时卡片随方向倾斜，松手后回到中心。", "Drag the note to tilt it in the direction of travel and release to recenter."),
    ],
  },
  "spring-rope": {
    scenarios: [
      copy("桌面端音乐学习或吉他教学网页的拨弦练习区，拖动中间绳结感受两端固定的弹性反馈，适合展示弦的松紧与拨动幅度。", "Use it in a desktop music learning or guitar lesson page as a plucked-string exercise, letting learners drag the knot while both ends stay fixed."),
      copy("桌面端或平板创意品牌的互动专题页，用弹性绳索分隔两段内容或标记可拖动的连接线，触屏拖动时绳结跟随，松手后回弹。", "Use it on a desktop or tablet interactive brand story as an elastic divider or draggable connector, where the knot follows touch or pointer input and springs back on release."),
      copy("桌面端初中物理实验软件的弦振动演示区，学生上下拖动绳子中间的绳结，松手后绳子持续振动并逐渐衰减，理解张力与振幅的关系。", "In a desktop middle school physics lab, students drag the rope knot up and down and release it to watch the string vibrate and decay, exploring tension and amplitude."),
      copy("科技馆触控展台的弦乐器互动装置，观众用手指上下拨动绳结，松手后绳身振动，两端保持固定，直观看到驻波的样子。", "On a science museum touchscreen exhibit, visitors drag the knot on a string model and release it while both ends stay pinned, making standing waves visible."),
      copy("儿童科学启蒙小程序的互动课页，孩子上下拖动弹性绳索再松手，观察绳子振动慢慢停下，在拖动中认识弹力和振幅。", "In a children's science mini program, kids drag the elastic rope knot up and down and release to watch it vibrate and settle, learning about spring force and amplitude."),
    ],
    limit: copy("再次拖动立即中止上次回弹，最终绳结回到中线。", "Interrupt the rebound on a new drag and settle at the midpoint."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("固定两端，二次曲线控制点的偏移为绳结偏移的两倍。", "Pin both ends and offset the quadratic control point by twice the knot displacement."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("jelly-toggle", "拖动开关，松手后观察回弹。", "Drag the switch and release it to see the rebound."),
      link("hanging-badge", "横拖工牌再松手，工牌绕挂点来回摆动。", "Drag the badge sideways and release it to swing from the pin."),
    ],
  },
  "bubble-collisions": {
    scenarios: [
      copy("桌面端或移动端 H5 社交 App 的群聊成员、兴趣标签分布页，气泡互相靠近时沿圆心连线推开，适合把多位联系人或主题聚在一起展示。", "Use it for group members or interest tags in a desktop or mobile H5 social app, letting bubbles push apart along the line between centers when they get too close."),
      copy("桌面端内容平台的标签筛选区或创作者关系图谱，多个关键词气泡悬浮并自动避让，帮助用户发现相邻话题或同领域账号。", "Use it in a desktop content platform's tag filter or creator graph, where keyword bubbles float and avoid overlap so adjacent topics or accounts are easier to discover."),
      copy("平板端音乐节应用的阵容页把同一舞台的艺人做成气泡，手指拖开中心气泡时周围气泡沿圆心连线推开，松手后慢慢回到原位，方便查看艺人分布。", "In a tablet music festival app, artists on the same stage appear as bubbles, and dragging the center bubble pushes neighbors apart along the line between centers before they return on release."),
      copy("桌面端知识管理应用的笔记关联图谱，鼠标拖动中心主题气泡时周边关联笔记被挤开，松手后回到原位，帮助梳理主题群。", "In a desktop knowledge management app, dragging the center topic bubble pushes related note bubbles aside along the center line and lets them return on release."),
      copy("宠物社群小程序的成员地图页，管理员拖动中心头像气泡查看周围成员分布，靠近时气泡互相推开，松手后自动回到原位。", "In a pet community mini program member map, the admin drags the center avatar bubble so nearby members are pushed apart along the center line before drifting back."),
    ],
    limit: copy("限制圆心的移动范围，所有气泡都留在边框内。", "Constrain the centers so every bubble stays inside the frame."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("圆心间距小于两倍半径时，沿连心线推开相邻气泡。", "Push neighbors along the line between centers when the distance falls below two radii."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("spring-rope", "上下拉动绳结，松手后绳索往复振荡。", "Pull the knot vertically and release it to set the string vibrating."),
      link("particle-vortex", "移动指针改变漩涡中心，点按暂停旋转。", "Move the pointer to steer the vortex and tap to pause rotation."),
    ],
  },
  "expandable-bento-grid": {
    scenarios: [
      copy("桌面端 SaaS 数据概览页的两行两列 Bento 网格，鼠标选择某个指标格时对应行与列的权重从 1 放大，其他内容被压缩，适合在有限空间重点查看一项指标。", "On a desktop SaaS overview bento grid, expand the selected metric's row and column from one fraction to the configured ratio, compressing the others to focus on one number."),
      copy("桌面端或平板设计作品集的 2×2 项目网格，点按或键盘聚焦任意作品时该行列扩展，缩略图和标题获得更多展示面积，适合少量精选作品。", "Use it for a two-by-two project grid in a desktop or tablet portfolio, expanding the selected project's row and column on click or focus so its thumbnail and title get more space."),
      copy("桌面端管理后台的 2×2 运营指标网格，值班人员点按某个指标格后所在行列放大，其他格子压缩，再次点按还原，适合值班时聚焦一个指标。", "In a desktop admin console two-by-two metrics grid, the on-call operator taps a metric tile to enlarge its row and column, compresses the rest, and taps again to reset for focusing on one number."),
      copy("智能家居中控触摸屏的 2×2 场景面板，住户点按“回家、离家、睡眠、观影”任一格时行列扩展，再点一次恢复均分，适合墙上中控屏的常用场景。", "On a smart home control touchscreen, residents tap one of four scene tiles for home, away, sleep, or movie so its row and column expand, then tap again for an even grid of common scenes."),
      copy("移动端 H5 投资组合概览的 2×2 卡片，点按某只基金卡片放大其行列查看涨跌，再次点按回到等分网格，适合手机上快速查看单只基金。", "On a mobile H5 portfolio overview, tapping one of four fund tiles enlarges its row and column to inspect performance, and a second tap returns to equal shares for quick checks on a phone."),
    ],
    limit: copy("只允许一个区块展开，其他区块仍可直接选择。", "Expand only one tile and keep the others selectable."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("在两行两列网格中把选中行和列的权重从 1 调到 ratio。", "Change the selected row and column from one fraction to ratio fractions in a two-by-two grid."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("shared-element-transition", "点按缩略图，同一张图移动并放大为封面。", "Tap a thumbnail to move and enlarge it into the cover."),
      link("collapsible-sidebar", "点按侧栏开关，文字收起后只保留图标。", "Press the sidebar control to hide labels and leave the icons in place."),
    ],
  },
  "horizontal-scroll-gallery": {
    scenarios: [
      copy("桌面端旅行摄影集或汽车品牌官网的产品巡览页，纵向滚动带动横向画册，两幅宽画面依次滑入，适合展示车型不同角度或目的地风景。", "On a desktop travel photo album or car brand product tour, convert vertical scrolling into a horizontal gallery with two wide frames to show different angles or destinations."),
      copy("移动端 H5 精品酒店客房导览或博物馆展品精选页，手指上下滚动就能横向浏览下一张照片，轨道左移量由滚动进度精确控制。", "Use it for a mobile H5 boutique hotel room tour or museum highlight page, letting a vertical scroll move through wide photos with track travel tied directly to progress."),
      copy("微信小程序家居品牌的新系列导览，顾客上下滑动查看介绍时，两幅宽幅客厅照片依次横向滑入。", "In a home brand's new collection tour on WeChat mini program, two wide living room photos slide in horizontally as customers scroll down through the introduction."),
      copy("平板端美术馆的年度大展回顾页，观众滑动阅读导言时，两幅宽幅画作依次从右侧移入，回滚时原路返回。", "On a museum's annual exhibition recap page viewed on a tablet, two wide artworks slide in from the right as visitors scroll through the introduction and retrace on reverse."),
      copy("房地产售楼处触屏的样板间巡览，访客上下滑动查看户型说明时，两张宽幅实景照片横向切换。", "On a sales office touchscreen's model home tour, two wide interior photos move horizontally as visitors scroll through the floor plan notes."),
    ],
    limit: copy("在两端完整显示首图和尾图，回滚时按原路返回。", "Align the first and last frames at the limits and retrace on reverse."),
    param: "distance",
    tip: copy("缩短滚动行程，相同的滚动距离就能推进更多内容。", "Shorten the range to cover more of the scene with each scroll."),
    notes: [
      copy("轨道左移量等于进度乘以两个画面宽度和两段间距。", "Translate left by progress times two frame widths plus two gaps."),
      copy("使用单独的可聚焦滚动区，保留滚轮和方向键操作。", "Use a focusable region with native wheel and arrow key scrolling."),
    ],
    related: [
      link("scroll-story", "滚动到下一段时，配图和章节名称同步更换。", "Scroll to change the landscape and chapter title together."),
      link("scroll-focus", "滚动时中间的画面变清晰，远处的画面逐渐模糊。", "Scroll to focus the center image while distant images blur."),
    ],
  },
  "scroll-path-drawing": {
    scenarios: [
      copy("桌面端旅行路线故事或物流企业官网的配送地图，滚动时 SVG 路径从起点描到终点，适合展示多城市行程与站点顺序。", "On a desktop travel route story or logistics company map, draw the SVG path from start to finish as visitors scroll to show a multi-city itinerary or stop order."),
      copy("移动端 H5 博物馆导览或插画绘本的路线章节，手指下滑时路径轮廓逐步显现，让漫游路线与故事文字同步展开。", "Use it in a mobile H5 museum guide or illustrated storybook route chapter, where the path outline appears as readers scroll down and unfolds alongside the text."),
      copy("微信小程序马拉松赛事的赛道页，跑者滑动阅读时路线从起点沿补给站一路描到终点。", "In a marathon's course page on WeChat mini program, the route draws from the start through each aid station to the finish as runners scroll."),
      copy("平板端植物园的赏花路线导览，游客滚动查看五个园区介绍时，地图上的小径同步描出。", "On a botanical garden's bloom route guide on a tablet, the path on the map draws in step with visitors scrolling through five garden sections."),
      copy("科技馆触屏的航天器轨迹展项，观众滑动阅读任务阶段时，轨迹曲线从发射点延伸到着陆点。", "On a science museum touchscreen's spacecraft exhibit, the trajectory curve extends from launch to landing as visitors scroll through the mission stages."),
    ],
    limit: copy("滚到一半时恰好描出半条路径。", "Draw exactly half of the path at the midpoint."),
    param: "distance",
    tip: copy("缩短滚动行程，相同的滚动距离就能推进更多内容。", "Shorten the range to cover more of the scene with each scroll."),
    notes: [
      copy("把 SVG 路径长度归一化为 1，虚线偏移等于 1 减进度。", "Normalize SVG pathLength to one and set strokeDashoffset to one minus progress."),
      copy("使用单独的可聚焦滚动区，保留滚轮和方向键操作。", "Use a focusable region with native wheel and arrow key scrolling."),
    ],
    related: [
      link("reading-progress-ring", "滚动时圆环逐渐闭合，中心显示阅读百分比。", "Scroll to fill a ring around the reading percentage."),
      link("animated-contours", "多条等高线连续起伏，点按可停住画面。", "Contour lines undulate together and stop on tap."),
    ],
  },
  "page-wipe": {
    scenarios: [
      copy("桌面端专题报道或 SaaS 使用教程的章节切换，遮罩滑入覆盖页面后停顿设定毫秒，再滑出露出下一章，适合需要清晰段落分隔的长篇内容。", "Use it between chapters in a desktop feature story or SaaS tutorial, sliding a mask in, holding full coverage for the set pause, and sliding out to reveal the next chapter."),
      copy("移动端 H5 杂志专题或艺术展章节页，点按下一章时色块遮罩横穿屏幕，适合在手机浏览中形成明确的翻页感。", "On a mobile H5 magazine feature or art exhibition chapter, sweep a mask across the screen when moving to the next section to give touch reading a clear page-turn feel."),
      copy("科技馆触摸屏的展区章节导览，参观者点按下一章后色块遮住画面短暂停留，再从对侧滑出露出新章节，适合需要明确分段的章节导览。", "On a science museum touchscreen chapter guide, visitors tap for the next chapter as a color panel covers the screen, holds briefly, and slides out the other side to reveal it for clear section breaks."),
      copy("平板端企业年报的章节翻阅，读者点按下一节时遮罩滑入、停顿后向另一侧退场，适合长篇内容分段阅读。", "On a tablet annual report, readers tap to the next section while a mask slides in, pauses at full coverage, and exits on the opposite side to keep long-form reading clearly divided."),
      copy("嵌入式页面里的新品发布会时间线，访客点按下一阶段后色块遮住旧内容，再滑出显示新阶段说明，适合嵌在媒体页面里的发布会专题。", "In an embedded product launch timeline, visitors tap to the next stage as a color mask covers the old content and slides away to show the new stage for a launch feature hosted inside a media page."),
    ],
    limit: copy("只在完全遮住画面时换页，过渡中忽略重复点击。", "Swap only under full cover and ignore taps during the transition."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("遮罩滑入和滑出各占 duration 的一半，完全覆盖时停留 pause 毫秒。", "Spend half of duration on each leg and hold full coverage for pause milliseconds."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("page-slide", "点按进入下一页，当前页缩小滑出，返回时反向播放。", "Tap to slide in a new page as the old one shrinks and reverse on return."),
      link("image-blinds", "点按图片，竖条依次翻到下一张风景。", "Tap the image to flip vertical strips to the next scene."),
    ],
  },
  "kanban-drag-drop": {
    scenarios: [
      copy("桌面端 SaaS 项目管理或敏捷研发平台的看板，把任务卡从待处理拖到进行中或已完成，拖动时目标列出现虚线落点，减少放错列。", "On a desktop SaaS project or agile development board, drag a task from to do to in progress or done while a dashed slot marks the target column to prevent wrong drops."),
      copy("平板端或移动端 H5 管理者的审批、招聘候选人或工单分派看板，用触屏把卡片拖到下一阶段，列宽较窄时仍能看清落点。", "Use it on a tablet or mobile H5 board for approvals, candidates, or ticket assignment, where managers drag cards to the next stage and still see the drop slot on narrower columns."),
      copy("桌面端游戏开发团队的缺陷跟踪应用，测试人员把缺陷卡从“待修复”拖到“已修复”，目标列出现虚线落点，减少放错列。", "In a desktop game studio defect tracker, testers drag a bug card from Open to Fixed while a dashed slot marks the target column to prevent wrong drops."),
      copy("口腔诊所前台触控屏的接诊进度看板，护士把患者卡片从“候诊”拖到“治疗中”，卡片中心越过中线后落入目标列，现场调度更清楚。", "On a dental clinic front desk touchscreen, nurses drag patient cards from Waiting to In Treatment, and the card center decides the column while the dashed slot marks the move."),
      copy("婚礼筹备小程序的流程看板，新人把“订婚宴场地”任务卡从待定拖到已定，目标列显示虚线落点，手机端也能看清卡片去向。", "In a wedding planning mini program, couples drag the venue booking task from To Book to Booked while the target column shows a dashed slot on the phone screen."),
    ],
    limit: copy("按 Escape 或取消指针时回原列，键盘可直接切换列。", "Restore the original column on Escape or pointer cancellation and allow keyboard moves."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("用任务中心判断目标列，拖动时预留虚线落点。", "Use the task center to pick a column and mark the drop slot with a dashed outline."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("bulk-action-bar", "选中条目后操作栏升起，清空选择后落下。", "Select rows to raise an action bar and clear the selection to lower it."),
      link("undo-delete", "删除时条目滑出收起，点按撤销后在原位恢复。", "Delete to slide out a row and collapse it, then undo to restore it in place."),
    ],
  },
  "icon-morph": {
    scenarios: [
      copy("移动端 H5 导航站的汉堡菜单按钮，点按后上下两条线移向中心并旋转成关闭图标，适合在手机网页打开筛选、目录或侧边导航。", "Use it for a hamburger menu on a mobile H5 site, where the outer lines move to the center and rotate into a close icon when opening filters, categories, or side navigation."),
      copy("桌面端数据工具或电商后台的筛选面板开关，点击按钮展开或收起筛选条件，形态变化比普通文字按钮更节省工具栏空间。", "Use it as the filter panel toggle in a desktop data tool or e-commerce admin, where morphing between menu and close saves toolbar space while showing the panel state."),
      copy("桌面端 Markdown 编辑器的侧栏开关，点击三横线图标后上下两条线移向中心并旋转成关闭符号，收起目录时形态变化清楚。", "In a desktop Markdown editor, clicking the three-line sidebar toggle folds the outer lines into a close symbol so the state of the outline panel is obvious."),
      copy("平板端在线课程应用的目录按钮，点按后汉堡图标变成叉号并展开章节抽屉，学生一眼能看出侧边目录已经打开。", "In a tablet course app, the menu button morphs from hamburger lines into a close icon as the chapter drawer opens, showing at a glance that the outline is expanded."),
      copy("酒店预订小程序的筛选按钮，点按后图标从三横线折成关闭符号并拉起筛选面板，游客能清楚判断筛选区是否展开。", "In a hotel booking mini program, the filter button folds its three lines into a close icon as the filter panel opens, making the panel state easy to read."),
    ],
    limit: copy("再次点按还原三条平行线，按钮大小保持不变。", "Restore three parallel strokes on the next tap without resizing the button."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("上下两条线移到中心后分别旋转正负 angle 度，隐藏中线。", "Center the outer strokes, rotate them in opposite directions by angle, and hide the middle stroke."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("collapsible-sidebar", "点按侧栏开关，文字收起后只保留图标。", "Press the sidebar control to hide labels and leave the icons in place."),
      link("notification-bell", "开启提醒时铃铛左右摇动，关闭后提示点消失。", "Turn alerts on to ring the bell and off to remove the dot."),
    ],
  },
  "notification-bell": {
    scenarios: [
      copy("移动端电商 App 的商品详情页到货提醒铃铛，点按订阅后轻轻摆动，缺货商品恢复库存时可用同一铃铛承接提醒设置。", "Use it for a back-in-stock bell on a mobile e-commerce product page, where tapping subscribes and the bell swings briefly before the reminder setting takes effect."),
      copy("桌面端内容平台、SaaS 更新日志或课程网站的订阅铃铛，点击开启更新通知后摆动确认，适合发布提醒和版本订阅入口。", "Use it as a subscription bell on a desktop content site, SaaS changelog, or course page, swinging after a click to confirm that release or update alerts are enabled."),
      copy("社区医院小程序的疫苗到苗提醒页，居民点按铃铛开启通知后铃铛轻轻摆动，再次点按取消并移除红点，方便预约接种。", "In a community clinic mini program, residents tap the bell to enable vaccine arrival alerts and it swings briefly, and tapping again turns them off and removes the dot."),
      copy("平板端图书馆座位预约应用的提醒铃铛，读者点按开启空位释放通知后铃身摆动，中途再点可关闭，方便安排到馆时间。", "In a tablet library seat booking app, readers tap the bell to enable seat release alerts and see it swing, and can tap again to stop them before heading to the library."),
      copy("桌面端股票自选应用的股价提醒铃铛，点击后铃铛摆动并开启该股票的价位通知，再次点击关闭并去掉提示红点。", "In a desktop stock watchlist app, clicking the bell swings it and enables a price alert for the ticker, while a second click turns the alert off and clears the dot."),
    ],
    limit: copy("关闭提醒时停止摇摆，不申请系统通知权限。", "Stop the swing when alerts are off and never request device permissions."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("铃身从顶部左右摆动，最大摆角为 angle，逐次衰减。铃舌稍后反向摆动，弧线消散后保留金色铃身和红点。关闭时恢复银色。", "Swing the bell from its top with a peak angle of angle degrees. Let the clapper trail in the opposite direction. Fade the arcs and keep the gold bell and red dot until the user switches back to silver."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
      link("paper-plane-send", "点按发送，纸飞机向右上方飞出后归位。", "Press Send to launch a paper plane up and to the right before it returns."),
    ],
  },
  "paper-plane-send": {
    scenarios: [
      copy("移动端即时通讯或社交 App 的 H5 聊天输入栏，点按发送后纸飞机向右上方飞出，适合客服对话、私信和群聊的轻量发送反馈。", "Use it in a mobile H5 chat composer for instant messaging or social apps, where tapping send flies a paper plane up and right for customer support, direct messages, or group chats."),
      copy("桌面端产品反馈组件或联系表单的提交按钮，发送反馈时纸飞机飞离并淡出，失败或无网络时保留输入内容让用户重试。", "Use it as the submit action in a desktop feedback widget or contact form, flying the plane away on send while keeping the text available if the request fails."),
      copy("桌面端客服工作台的回复输入栏，客服点按发送后纸飞机向右上方飞出再淡出，让在线咨询的回复动作有明确反馈。", "In a desktop support agent console, the agent taps Send and a paper plane flies up and right before fading, giving live chat replies a clear confirmation."),
      copy("旅伴结伴小程序的私信输入栏，用户点按发送后纸飞机向右上方飞出，适合出发前快速确认集合时间和地点。", "In a travel buddy mini program chat bar, tapping Send launches a paper plane up and right, a quick way to confirm meeting times before a trip."),
      copy("酒店大堂的宾客意见触控屏，住客写完反馈后点按发送，纸飞机飞离并淡出，表单内容保留以便网络不稳时重试。", "On a hotel lobby guest feedback touchscreen, pressing Send flies the paper plane away while the message stays in the form for retry if the network drops."),
    ],
    limit: copy("示例只播放反馈，每次结束后纸飞机回到按钮旁。", "Simulate the send locally and return the plane to its starting point."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("立体纸飞机先向左下蓄力，再向右飞 travel 像素、向上飞一半距离。留一道淡出的尾迹，飞机从左侧归位后显示已发送。飞行期间忽略重复触发。", "Pull the folded plane back, then fly right by travel pixels and up by half that amount. Fade the trail, reenter from the left, and show Sent on landing. Ignore repeat requests in flight."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("click-ripple", "点按按钮，圆形波纹从落点向外扩散。", "Tap to spread a circular ripple from the contact point."),
      link("notification-bell", "开启提醒时铃铛左右摇动，关闭后提示点消失。", "Turn alerts on to ring the bell and off to remove the dot."),
    ],
  },
  "click-ripple": {
    scenarios: [
      copy("移动端 H5 计算器、收银键盘或智能家居遥控器的按键，手指点按时从落点扩散一圈水纹，帮助确认这次触屏点击命中了目标键。", "On a mobile H5 calculator, checkout keypad, or smart home remote, let a tap expand a ripple from the exact touch point so users can see which key was pressed."),
      copy("桌面端设计工具、表格编辑器或在线文档的工具栏按钮，鼠标点击时从指针落点扩散圆纹，适合高频操作但仍需清晰反馈的工具。", "Use it for toolbar buttons in a desktop design tool, spreadsheet editor, or online document, where a ripple from the pointer adds clear feedback during frequent clicks."),
      copy("平板端餐厅点餐应用的数字键盘，服务员点按菜品数量键时从落点扩散一圈水纹，确认触摸命中了正确的数字键。", "On a tablet restaurant ordering app keypad, each tap on a quantity key spreads a ripple from the touch point so servers can confirm the right number was hit."),
      copy("银行自助终端的金额输入键盘，客户点按数字时水纹从手指落点扩散，帮助确认输入没有被误触或漏按。", "On a bank self-service terminal touchscreen keypad, a ripple spreads from the touch point on each digit so customers can see their amount entry was registered."),
      copy("桌面端直播导播台的场景切换按钮，鼠标点击后从指针落点扩散圆纹，适合高频切换机位时确认当前按钮已经触发。", "On a desktop live production switcher, a ripple spreads from the pointer on each scene button so directors can confirm frequent camera cuts were triggered."),
    ],
    limit: copy("键盘触发时从中心扩散，圆形始终裁切在按钮内。", "Center keyboard ripples and clip them to the button."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("相对按钮边界计算落点，把圆从零放大到 size 像素后淡出。", "Measure the hit within the button, expand the circle to size pixels, and fade it out."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("slide-to-confirm", "拖动时填色显示确认进度。", "Drag to fill the track and confirm."),
      link("jelly-toggle", "拖动开关，松手后观察回弹。", "Drag the switch and release it to see the rebound."),
    ],
  },
  "bookmark-toggle": {
    scenarios: [
      copy("移动端 H5 旅行攻略、地图或本地生活 App 的收藏地点按钮，点按后书签向上抬起再落下，把餐厅、景点或地址保存到个人清单。", "On a mobile H5 travel guide, map, or local discovery app, lift and settle the bookmark when someone saves a restaurant, attraction, or address to a list."),
      copy("桌面端杂志、长文阅读或在线课程网站的收藏文章按钮，点击后书签向下压缩再回弹，适合稍后阅读和课程章节标记。", "Use it for a save-for-later button on a desktop magazine, long-form article, or online course site, where the bookmark lifts and compresses briefly to mark an article or lesson."),
      copy("平板端食谱应用的菜谱详情页，点按右上角书签后图标向上弹起再落回，把一道菜加入收藏，方便周末照着做。", "In a tablet recipe app, tap the bookmark on a dish page and watch it pop up and settle back to save the recipe for the weekend."),
      copy("招聘小程序的职位卡片，求职者点按书签图标后向上抬起并填充颜色，把岗位加入收藏清单，便于比较后投递。", "In a job hunting mini program, candidates tap the bookmark on a posting so it lifts and fills, saving the role to a shortlist before applying."),
      copy("桌面端播客应用的节目详情页，点击书签后图标下压再回弹，听众把想听的单集加入稍后收听列表。", "In a desktop podcast app, clicking the bookmark compresses and springs it back, saving the episode to a listen later list."),
    ],
    limit: copy("选中时保留实心图标，再次点按恢复空心。", "Keep a filled mark while selected and restore the outline on the next tap."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("以底边为支点向上移动 lift 像素，落下时短暂压扁。", "Lift the mark by lift pixels and compress it briefly on landing with a bottom pivot."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("notification-bell", "开启提醒时铃铛左右摇动，关闭后提示点消失。", "Turn alerts on to ring the bell and off to remove the dot."),
      link("star-rating", "滑动预览半星分数，松手确认。", "Slide to preview half-star ratings and release to confirm."),
    ],
  },
  "exploded-card": {
    scenarios: [
      copy("桌面端工业设计或建筑事务所作品集的图层说明，展示产品结构时中层保持不动，上下两层沿相反方向分开设定间隙，适合解释外壳、电路与内胆的关系。", "In a desktop industrial design or architecture portfolio, hold the middle layer still and offset the other two in opposite directions by the gap to explain how a shell, circuit, and inner core relate."),
      copy("桌面端印刷服务或包装定制网站的印品预览，让纸张、印刷层与烫金层错开显示，客户能看清每层工艺如何叠加，适合下单前确认材质。", "Use it in a desktop printing or packaging customization preview, separating paper, ink, and foil layers so customers can understand each finish before ordering."),
      copy("平板端球星卡鉴定应用的卡面展示，收藏者点按卡片后底板、球员图案和边框沿斜轴分离，再点按合回，方便看清卡面三层细节。", "On a tablet trading card grading app, collectors tap a card so its base, player artwork, and frame separate along a diagonal, then tap again to close it back up for inspecting all three layers."),
      copy("博物馆文创店触摸屏的版画工艺介绍，游客点按作品卡片后纸基、画面和装裱边框分层错开，帮助理解版画的装裱结构。", "On a museum gift shop touchscreen, visitors tap a print card so the paper base, artwork, and frame offset in layers to explain how the print is mounted."),
      copy("桌面端在线贺卡定制页的预览，用户点按贺卡后底色、图案与边框分层展开，再次点按还原，帮助确认各层组合效果后再下单。", "On a desktop greeting card customization page, users tap the card to separate its background, artwork, and border, then tap again to restore the preview so they can check the layers before ordering."),
    ],
    limit: copy("合并时三层四角重新对齐，顺序保持不变。", "Align all four corners again on collapse without reordering layers."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("让中层静止，另外两层沿相反方向各移动 gap 像素。", "Hold the middle layer still and offset the other two by gap in opposite directions."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("shared-element-transition", "点按缩略图，同一张图移动并放大为封面。", "Tap a thumbnail to move and enlarge it into the cover."),
      link("color-fan", "切换扑克牌模式，展开或收拢手牌。", "Switch to playing cards to fan out or close the hand."),
    ],
  },
  "floating-drag-card": {
    scenarios: [
      copy("桌面端在线白板、思维导图或协作便签网页的卡片，用鼠标拖到画布另一处时随水平偏移轻微倾斜，帮助区分正在移动的便签和静止背景。", "On a desktop online whiteboard, mind map, or collaborative sticky note page, tilt a card with horizontal pointer travel so the one being moved stands apart from the static canvas."),
      copy("平板端 H5 计划表、看板或演示文稿编辑器的卡片选区，手指拖动卡片并看到倾角变化，适合在会议或课堂上边讲边调整顺序。", "Use it for card selection in a tablet H5 planner, board, or presentation editor, where dragging tilts the card while arranging items during a meeting or lesson."),
      copy("桌面端小说写作应用的场景卡片，作者用鼠标把卡片拖到章节列表另一处时随水平位移轻微倾斜，松手后卡片回正，方便调整章节顺序。", "In a desktop novel writing app, authors drag scene cards across the chapter list and the card tilts with horizontal travel before recentering on release."),
      copy("餐厅前台触控屏的桌位安排页，领位员用手指拖动桌位卡片时卡片随移动方向倾斜，松手后回正，方便现场调整座位。", "On a restaurant host touchscreen, the host drags table cards to reshape the floor plan and each card tilts with travel before recentering on release."),
      copy("婚礼座位小程序的宾客卡片页，新人拖动宾客调整桌次时卡片倾斜，松手后回正，方便在手机上反复排座。", "In a wedding seating mini program, couples drag guest cards between tables and the card tilts with travel before recentering on release."),
    ],
    limit: copy("取消或失焦后清除偏移和旋转。", "Reset both translation and rotation on cancel or blur."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("水平偏移限制在正负 60px 内，倾角与水平偏移成正比。", "Clamp horizontal travel to 60px on either side and scale tilt with displacement."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("hanging-badge", "横拖工牌再松手，工牌绕挂点来回摆动。", "Drag the badge sideways and release it to swing from the pin."),
      link("kanban-drag-drop", "拖动任务跨过中线，松手后任务落入另一列。", "Drag a task past the midpoint and release to move it to the other column."),
    ],
  },
  "card-shuffle": {
    scenarios: [
      copy("桌面端音乐或影视平台的随机推荐卡组，点按下一张时顶牌向右移出设定距离，在最远处换到牌底再滑回，适合为新用户抽取推荐内容。", "On a desktop music or video platform, click for the next recommendation while the top card slides right, drops to the bottom at the far point, and returns to form a shuffled deck."),
      copy("移动端 H5 背单词或记忆卡复习应用，点按翻到下一张卡并把当前卡放回牌底，随机顺序帮助复习，适合语言学习与考试背诵。", "Use it in a mobile H5 vocabulary or flashcard review app, moving the top card to the bottom after a tap so randomized order supports language study and exam memorization."),
      copy("平板端课堂互动应用的随机点名卡组，老师点按牌堆后顶牌向右滑出再插入底部，抽出下一位回答问题的学生，适合课堂上公开随机点名。", "On a tablet classroom app, the teacher taps a deck of name cards so the top card slides right and drops to the bottom to pick the next student to answer for an open, visibly random pick."),
      copy("小程序家庭菜谱的今日推荐卡组，用户点按牌堆换下一道菜，顶牌滑到侧面后回到牌底，帮助一家人快速决定晚饭。", "In a mini program family recipe picker, users tap the deck to see the next dish as the top card slides aside and tucks under at the bottom to help the family settle on dinner."),
      copy("嵌入式页面里的团建抽签组件，主持人点按牌堆抽取下一位表演者，当前卡抽出后插入底部，适合顺序随机且不重复的现场抽签。", "In an embedded team event drawing widget, the host taps the deck to draw the next performer while the current card slides out and rejoins at the bottom for random, non-repeating picks on site."),
    ],
    limit: copy("每次只换一张，三次后回到初始牌序。", "Move one card at a time and restore the order after three turns."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("顶牌向右移动 travel 像素，在最远处调整层级后回到牌底。", "Move the top card right by travel pixels and lower its stacking order at the farthest point."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("color-fan", "切换扑克牌模式，展开或收拢手牌。", "Switch to playing cards to fan out or close the hand."),
      link("ring-gallery", "横拖图片环，松手后最近的图片转到正面。", "Drag the ring sideways and release to center the nearest picture."),
    ],
  },
  "shared-element-transition": {
    scenarios: [
      copy("桌面端电商商品列表或媒体文章页，点击左侧方形缩略图进入详情时，复用同一张图平滑扩展为铺满容器的封面，让用户知道打开的是哪一件商品或哪一篇文章。", "On a desktop shop listing or media article page, reuse the same image node from the square thumbnail to a full-width detail cover so users can see which product or story opened."),
      copy("移动端 H5 作品集或相册的缩略图列表，点按小图后图片直接过渡到满幅项目封面，减少详情页跳转的割裂感，适合浏览摄影与设计作品。", "Use it for thumbnails in a mobile H5 portfolio or album, transitioning the tapped image into a full-width project cover to make detail navigation feel continuous."),
      copy("平板端家居商城的商品列表，顾客点按方形商品缩略图后同一张图平滑放大为详情页封面，清楚知道打开的是哪件家具。", "On a tablet furniture shop listing, customers tap a square product thumbnail and the same image grows into the detail cover so they can tell which piece opened."),
      copy("小程序民宿预订的房源相册，用户点按小图后图片直接过渡为满幅封面，进入详情时不会突然换成另一张图。", "In a mini program homestay booking album, tapping a small photo transitions that same image into a full-width cover so the detail view never swaps to a different shot."),
      copy("嵌入式页面里的活动相册组件，访客点按缩略图让其过渡为满幅项目封面，适合嵌在品牌文章里的作品回顾。", "In an embedded event gallery widget, visitors tap a thumbnail that transitions into a full-width project cover for a portfolio recap embedded in a brand article."),
    ],
    limit: copy("收起后缩略图回到原位，不出现第二张图片。", "Return the thumbnail to its slot without a duplicate image."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("从列表打开任意一项，让该行的同一个方形缩略图节点移动并展开为封面。其余行淡出并停用。再次点按或按 Escape 收起，焦点回到原行。", "Open any row by moving its own square thumbnail into the cover position. Fade and disable the other rows. Press again or use Escape to collapse the same element back to its row and restore focus."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("expandable-bento-grid", "点按区块放大所在行列，再点一次还原。", "Tap a tile to enlarge its row and column, then tap again to reset."),
      link("hover-zoom", "移入图片放大整幅画面，焦点跟随指针。", "Hover to enlarge the full picture around the pointer."),
    ],
  },
  "text-on-path": {
    scenarios: [
      copy("桌面端精品咖啡或精酿啤酒品牌官网的圆形印章标，文字沿 SVG 圆周缓慢旋转，适合展示限定款名称或品牌口号。", "On a desktop coffee or craft beer brand site, slowly rotate a circular seal with the limited edition name or slogan set along an SVG path."),
      copy("移动端 H5 音乐节阵容页或艺术展入口的环形标题，沿圆形路径排布演出主题或展期，减少动态效果时保持静止。", "Use it for a circular heading at the entrance to a mobile H5 music festival or art exhibition, setting the theme or dates on a round path and keeping it still for reduced motion."),
      copy("桌面端音频播放器的黑胶唱片标签，专辑名沿圆周缓慢旋转，点按可暂停查看曲目信息。", "In a desktop audio player app, set the album title on a circular vinyl label path that turns slowly, with a click to pause for reading track details."),
      copy("平板端烘焙店的限定口味展示，圆形印章沿圆周排布限定款名称，点按暂停后顾客能读清口味。", "On a tablet at a bakery counter, rotate a round seal with the limited flavor name on a circular path and pause on tap while staff explain the item."),
      copy("嵌入在婚礼请柬网页里的圆形日期章，婚期沿圆周缓慢转动，宾客点按可暂停细看。", "On a wedding invitation page embedded in a couple's site, spin the date along a circular path as a seal and pause on tap so guests can read it."),
    ],
    limit: copy("多个实例的路径标识不冲突，暂停时角度保持不变。", "Use unique path IDs across instances and hold the angle on pause."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("用独立的 SVG 圆形路径排字，让整条路径匀速旋转。", "Set type on a unique circular SVG path and rotate the group at a constant rate."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("infinite-marquee", "文字循环向左移动，点按暂停或继续。", "Text moves left in a loop, and a tap pauses or resumes it."),
      link("staggered-text", "开启文字波浪，让单元依次起伏。", "Enable the wave to move each unit in sequence."),
    ],
  },
  "falling-letters": {
    scenarios: [
      copy("桌面端儿童英语学习或在线拼读课堂网页的单词卡，字母按索引延迟依次加速下落再回弹，帮助练习单词拼写。", "On a desktop children's English or phonics lesson page, let letters fall in sequence with a delayed bounce so learners can practice spelling a word."),
      copy("移动端 H5 活动倒计时或章节退场页的标题，文字逐个下落并回弹四分之一高度，适合轻量游戏开场和页面转场。", "Use it for a title leaving a mobile H5 countdown or chapter transition, dropping each letter with a quarter-height bounce for a light game intro or page change."),
      copy("平板端小学课堂的拼读练习页，老师点按单词卡让字母依次掉落再弹起，再点一下恢复整行，孩子能看清拼写顺序。", "On a tablet in an elementary classroom, let the teacher tap a spelling card so letters drop in order and bounce, with another tap restoring the row."),
      copy("儿童科技馆的触摸屏单词游戏，小朋友点按单词时字母逐个掉落并回弹，再次点按恢复整行。", "On a kids' science museum touchscreen, let children tap a word to watch each letter fall and bounce off the baseline and tap again to reset it."),
      copy("桌面端小游戏大厅的关卡开始标题，点击后字母依次掉落再回弹，营造开跑前的等待节奏。", "In a desktop arcade game hub, click the level-start title to drop its letters in sequence with a small bounce before the round begins."),
    ],
    limit: copy("再次点按恢复整行，字符顺序不变。", "Restore the row in its original order on the next tap."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("按索引延迟 35ms，加速下落 drop 像素，再回弹四分之一高度。", "Delay each letter by 35ms, accelerate through drop pixels, and bounce a quarter of the distance."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("rotating-word-slot", "在固定位置轮换短语。", "Cycle through phrases in a fixed space."),
      link("text-repulsion", "划过文字，靠近指针的字符向两侧让开。", "Move across the word to push nearby characters aside."),
    ],
  },
  "text-repulsion": {
    scenarios: [
      copy("桌面端创意机构官网或字体商店的字标试玩区，鼠标靠近标题时字符按距离线性推开，最大偏移受限，保持字标可认。", "On a desktop creative agency or type foundry wordmark preview, characters move linearly away from the pointer up to a capped offset so the mark stays recognizable."),
      copy("平板外接触控板的互动展馆或品牌发布会网页，指针扫过互动标题时字形局部避让，适合展示可变字体的动态性格。", "Use it for an interactive headline at an exhibition or brand launch on a tablet with a trackpad, where local characters give way as the pointer passes to show a variable font's character."),
      copy("桌面端海报设计应用的标题预览区，鼠标划过文字时附近字符按距离线性让开，最大偏移受限，字标仍可辨认。", "In a desktop poster design app's title preview, let nearby characters shift aside linearly up to a capped offset as the pointer passes so the wordmark stays recognizable."),
      copy("嵌入在创意比赛报名页里的主办方字标，鼠标经过时字符向两侧推开，移出后回到原位。", "On a contest signup page embedded in a partner site, let the organizer wordmark push characters away as the pointer passes and settle back on exit."),
      copy("桌面端网页版桌游商店的店名字标，鼠标划过标题时字符局部避让，偏移上限保证店名仍能认出。", "On a desktop web storefront for a board game shop, let the shop name repel nearby letters as visitors move the pointer across it while the mark stays legible."),
    ],
    limit: copy("移出或失焦时所有字符回到原位。", "Return every letter to its original slot on exit or blur."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("在 72px 范围内按距离线性减弱偏移，最大偏移为 push 像素。", "Reduce displacement linearly within 72px of the pointer, capped at push pixels."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("staggered-text", "开启文字波浪，让单元依次起伏。", "Enable the wave to move each unit in sequence."),
      link("cursor-trail", "切换图片拖尾，观察指针轨迹。", "Switch to images to trace the pointer path."),
    ],
  },
  "starfield-warp": {
    scenarios: [
      copy("桌面端天文馆或太空科普网站的启动画面，星点沿固定射线向外加速，半径随周期平方增长，适合在进入太阳系或深空专题前营造穿梭感。", "Use it as the launch screen of a desktop planetarium or space science site, accelerating stars along fixed rays with squared cycle progress for a warp feel before entering a deep-space feature."),
      copy("移动端 H5 科幻游戏加载页或新品发布会开场，星轨从中心向四周扩散，加载完成后切到主界面，适合营造速度和科技氛围。", "Use it for a mobile H5 sci-fi game loading screen or product launch opener, radiating stars outward before switching to the main interface for a sense of speed."),
      copy("科技馆触摸屏的深空展项背景，星轨从中心向外加速，参观者点按屏幕可暂停或继续，适合长时间循环展示。", "On a science museum touchscreen deep-space exhibit, star trails accelerate outward from the center and visitors can tap to pause or resume, which suits a long-running display loop."),
      copy("平板端天文科普应用的启动页，星点沿固定射线向外扩散，孩子点按画面暂停观察后再次点按继续，适合在进入星图前看清星轨方向。", "On a tablet astronomy app launch screen, stars expand along fixed rays and a child can tap to pause the motion and tap again to resume for a clear look at the star trails before the map opens."),
      copy("桌面端太空策略游戏的主菜单背景，星轨持续加速向外，玩家点按可暂停或继续，进入战役前带出穿梭感。", "Behind the main menu of a desktop space strategy game, star trails accelerate outward and players can tap to pause or resume before starting a campaign."),
    ],
    limit: copy("每条星轨单独重置，边缘不出现整屏闪烁。", "Recycle rays individually to prevent a flash at the edge."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("星点按固定角度分布，半径随周期进度的平方增长。", "Use fixed ray angles and grow the radius with squared cycle progress."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("particle-vortex", "移动指针改变漩涡中心，点按暂停旋转。", "Move the pointer to steer the vortex and tap to pause rotation."),
      link("floating-bokeh", "光斑沿不同轨迹漂移，点按可定格。", "Soft lights drift along distinct paths and freeze on tap."),
    ],
  },
  "floating-bokeh": {
    scenarios: [
      copy("桌面端 AI 工具或设计服务网站的登录页背景，八个半透明光斑以不同相位缓慢漂浮，输入框置于清晰前景层，适合低干扰的深色入口。", "Behind a desktop AI tool or design service sign-in page, float eight translucent bokeh disks at different phases while the form stays on a clear foreground layer."),
      copy("移动端 H5 音乐节头图或精品酒店封面，柔和光斑在标题后方缓慢漂移，适合在窄屏上增加夜景氛围而不影响文字对比度。", "Use it behind a mobile H5 music festival header or boutique hotel cover, drifting soft disks behind the title for nightlife atmosphere without hurting text contrast."),
      copy("平板端精品酒店大堂的迎宾展示页，柔和光斑在欢迎语后方缓慢漂浮，访客点按屏幕可定格画面，适合放在前台循环展示。", "On a tablet welcome display in a boutique hotel lobby, soft bokeh disks drift behind the greeting and visitors can tap to freeze the motion for a looping front desk display."),
      copy("音乐节现场触摸屏点歌机的待机背景，半透明光斑在歌曲列表后方缓慢漂移，点按画面可定格，前景文字保持清晰。", "Behind the song list on a festival touchscreen jukebox, translucent bokeh disks drift slowly and a tap freezes them while the foreground text stays readable."),
      copy("桌面端冥想应用的计时页背景，八枚半透明光斑沿不同轨迹缓慢移动，鼠标点按可定格画面，计时文字保持清晰对比。", "Behind the timer in a desktop meditation app, eight translucent disks drift along separate paths, and a click freezes the scene while the timer text keeps clear contrast."),
    ],
    limit: copy("光斑始终裁切在背景范围内，不遮挡暂停控件。", "Clip the disks inside the backdrop and keep the pause control clear."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("用不同相位的正弦和余弦驱动八个半透明光斑。", "Move eight translucent disks with sine and cosine at different phases."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("animated-contours", "多条等高线连续起伏，点按可停住画面。", "Contour lines undulate together and stop on tap."),
      link("starfield-warp", "星轨从中心向外加速，点按暂停或继续。", "Star trails accelerate outward until you tap to pause or resume."),
    ],
  },
  "animated-contours": {
    scenarios: [
      copy("桌面端地图服务或户外装备品牌的专题封面，流动等高线表达地形与路线，叠加两组正弦波后逐行错开相位，适合登山与探索主题。", "On a desktop map service or outdoor gear brand feature cover, animate contour lines with two sine waves offset per row to suggest terrain and routes for exploration themes."),
      copy("移动端 H5 地理科普或能源数据报告的背景页，等高线在标题后方缓慢流动，适合把抽象数据与地形、海拔等概念联系起来。", "Use it as a mobile H5 geography explainer or energy report backdrop, letting flowing contours connect abstract data with terrain and elevation ideas."),
      copy("滑雪场触摸屏的雪道导览背景，等高线在海拔图例后方起伏流动，游客点按画面可停住动画细看路线，适合雪场大厅里的路线查询。", "On a ski resort touchscreen trail guide, contour lines ripple behind the elevation legend and visitors can tap to stop the motion while reading the routes in the lodge."),
      copy("平板端地理课堂应用的板块构造课件背景，流动等高线铺在标题后方，老师点按屏幕可停住画面讲解，适合课堂演示。", "Behind the title of a tablet geography lesson on plate tectonics, flowing contour lines run across the backdrop and the teacher can tap to stop them while explaining."),
      copy("嵌入式页面里的海洋观测数据周报，波动的等高线铺在页头背景，点按可停住动画，适合外部网站引用的数据专题。", "In an embedded ocean monitoring data brief, undulating contour lines fill the header backdrop and a tap stops the motion for a data feature hosted on partner sites."),
    ],
    limit: copy("曲线覆盖整个宽度，周期接缝处位置连续。", "Span the width and keep the lines continuous across cycles."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("等距采样横坐标，叠加两组正弦波并逐行偏移相位。", "Sample evenly across the width and combine two sine waves with a phase shift per row."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("floating-bokeh", "光斑沿不同轨迹漂移，点按可定格。", "Soft lights drift along distinct paths and freeze on tap."),
      link("scroll-path-drawing", "滚动时沿曲线描线，回滚时逐段擦除。", "Scroll to trace the curve and reverse to erase it."),
    ],
  },
  "particle-vortex": {
    scenarios: [
      copy("桌面端天文科普网站或太空主题品牌官网的首屏背景，粒子组成三条旋臂随指针轻微转动，适合星系模型和沉浸式产品发布会页面。", "Use it as the hero backdrop of a desktop astronomy education site or space-themed brand page, where three particle arms rotate subtly with the pointer for a galaxy or launch presentation."),
      copy("展厅大屏或桌面端数据可视化页面的环境背景，粒子漩涡可以提示可交互区域，适合科技馆、能源企业展示和实时监控大屏。", "Use it as an ambient backdrop on an exhibition display or desktop data visualization dashboard, suggesting an interactive region in science museums, energy company exhibits, or monitoring walls."),
      copy("桌面端网页游戏的关卡选择背景，鼠标移动时三条旋涡粒子臂轻微转动，点按后暂停旋转，帮助玩家在选关界面辨认可交互区域。", "As the level select backdrop of a desktop web game, three spiral particle arms turn slightly with pointer movement and pause on tap, giving players a clear interactive cue."),
      copy("桌面端电子音乐制作软件的可视化窗口，鼠标移动时粒子旋涡跟随转向，点按画面可以暂停旋转，适合在混音时查看动态背景。", "In a desktop electronic music production app, the particle vortex follows pointer movement and pauses on tap, giving producers a controllable visual backdrop while mixing."),
      copy("科技馆黑洞展项的触控互动屏，观众拖动手指引导三条旋涡粒子臂旋转，点按屏幕暂停旋转，观察粒子在旋臂中的分布。", "On a science museum black hole touchscreen, visitors drag a finger to steer three spiral particle arms and tap to pause, watching particles spread along the arms."),
    ],
    limit: copy("指针离开时中心复位，粒子数量保持固定。", "Recenter on pointer exit and keep the particle count fixed."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("粒子分成三条旋臂，半径越大相位越滞后。", "Arrange particles in three spiral arms with more phase lag at larger radii."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("starfield-warp", "星轨从中心向外加速，点按暂停或继续。", "Star trails accelerate outward until you tap to pause or resume."),
      link("bubble-collisions", "拖动中央气泡，周围气泡被挤开后再归位。", "Drag the center bubble to push nearby bubbles aside before they return."),
    ],
  },
  "collapsible-sidebar": {
    scenarios: [
      copy("桌面端 SaaS 文档站的目录侧栏，在完整宽栏和 44px 图标栏之间收起展开，右侧正文占满剩余宽度，适合需要专注阅读长文时使用。", "On a desktop SaaS documentation site, collapse the table-of-contents sidebar between its full width and a 44px icon rail so the article fills the remaining space for focused reading."),
      copy("桌面端项目管理或笔记应用的工作区导航，收起侧栏后为看板或编辑器腾出空间，再次展开仍保留当前选中条目，适合在导航与内容间反复切换。", "Use it for workspace navigation in a desktop project or notes app, reclaiming space for the board or editor while keeping the selected item visible when reopened."),
      copy("桌面端管理后台的导航侧栏，编辑在完整菜单和 44px 图标栏之间收起展开，右侧文章列表随之占满剩余宽度，方便专注处理文章。", "In a desktop admin console, an editor collapses the navigation sidebar between the full menu and a 44px icon rail while the article list fills the remaining width for focused work."),
      copy("平板端邮件应用的文件夹侧栏，点按收起按钮后只留图标，读信区变宽，再次展开仍保留当前文件夹高亮，适合平板分屏处理邮件。", "In a tablet mail app, tapping the sidebar control leaves only icons, widens the reading pane, and keeps the current folder highlighted when the labels return for split-screen mail work."),
      copy("桌面端代码编辑器的资源管理器侧栏，开发者收起后为代码区腾出空间，展开后项目树的选中项保持可见，方便在导航和编辑间切换。", "In a desktop code editor, developers collapse the explorer rail to give the code area more room and keep the selected file visible in the tree when it reopens."),
    ],
    limit: copy("收起时保留可访问名称，主栏始终可见。", "Retain accessible names when collapsed and keep the main pane visible."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("侧栏在 44px 与 width 之间过渡，右侧内容占满剩余空间。", "Transition the rail between 44px and width and let the content fill the remainder."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("raised-tab-bar", "点按底部导航，选中的图标抬起并带动底色移动。", "Select a tab to lift its icon and move the highlight underneath."),
      link("floating-toolbar", "点按选中图片，悬浮工具栏从下方升起。", "Select the picture to bring up a floating toolbar."),
    ],
  },
  "raised-tab-bar": {
    scenarios: [
      copy("移动端 H5 工具应用或内容社区的底部导航，首页、发现、我的三个等宽入口共用一个圆形高亮，点按后高亮移动一整格，适合单手切换主要分区。", "On a mobile H5 utility app or community, use three equal bottom tabs for home, discover, and profile with one round highlight that moves a full slot on tap for one-handed switching."),
      copy("移动端 H5 图片编辑器或记账 App 的底部工具栏，在三组工具间点按切换时，凸起的圆形底色强调当前组，适合窄屏下的高频操作。", "Use it for switching among three tool groups in a mobile H5 photo editor or bookkeeping app, with a raised circular highlight marking the active group for frequent narrow-screen use."),
      copy("微信小程序健康打卡应用的底部导航，首页、记录、我的三个入口共用一个圆形高亮，点按后图标抬起且高亮移动一整格，适合单手切换打卡分区。", "In a WeChat mini program health tracker, the bottom tabs for home, log, and profile share one round highlight that lifts the tapped icon and moves a full slot for one-handed switching."),
      copy("餐饮门店自助点餐触摸屏的底部导航，菜单、购物车、订单三个等宽入口共用一个圆形底色，顾客点按后高亮整格移动，适合点餐高峰时快速切换。", "On a restaurant self-order touchscreen, the menu, cart, and orders tabs share one circular base that shifts a full slot when a diner taps another section for fast switching during busy hours."),
      copy("平板端阅读应用的底部工具栏，书架、阅读、设置三个入口等宽排布，点按切换时凸起的圆形底色强调当前分区，适合横屏阅读时切换工具。", "On a tablet reading app, the shelf, reading, and settings tabs sit in equal slots at the bottom, and the raised round base marks the active section after a tap for landscape reading."),
    ],
    limit: copy("只抬起当前图标，切换时点击区域不移动。", "Raise only the active icon and keep hit areas fixed."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("三个等宽入口共用一个圆形底色，按序号移动整格。", "Use a single round highlight across three equal slots and move it one slot per index."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("collapsible-sidebar", "点按侧栏开关，文字收起后只保留图标。", "Press the sidebar control to hide labels and leave the icons in place."),
      link("icon-morph", "点按菜单图标，三条横线合成关闭符号。", "Tap the menu icon to fold three lines into a close symbol."),
    ],
  },
  "floating-toolbar": {
    scenarios: [
      copy("桌面端图片编辑器或在线设计工具的浮动操作栏，选中元素后从下方 20px 处淡入，工具之间保持可调间距，适合画布上方的快捷操作。", "Use it as the floating action bar in a desktop photo editor or online design tool, fading in from 20px below a selected element with adjustable gaps between tools."),
      copy("平板端 H5 白板或手绘笔记应用的画布工具栏，点按笔迹后出现，工具图标清楚分开，适合触屏绘制时随时切换颜色与笔刷。", "On a tablet H5 whiteboard or sketching app, show the toolbar after tapping a stroke so color and brush tools stay easy to reach during touch drawing."),
      copy("桌面端文档编辑器的图片排版，选中图片后浮动工具栏从下方 20px 处淡入，各工具图标之间保持设定间距，方便临时调整图片。", "In a desktop document editor, selecting an image fades in a floating toolbar from 20px below it, with the configured gap between tool icons for quick image adjustments."),
      copy("嵌入式页面里的图片标注组件，点按选中插图后工具栏浮到图片下方，工具之间留出间距，适合嵌在在线作业平台里批注插图。", "In an embedded image annotation widget for an online homework platform, tapping an illustration brings up a floating toolbar below it with even spacing between tools."),
      copy("商场触摸屏的拍照打印一体机编辑页，顾客点按照片后从下方升起浮动工具栏，工具图标间距清楚，方便手指点按。", "On a mall touchscreen photo print station, customers tap their picture to raise a floating toolbar from below with clear spacing between icons for touch input."),
    ],
    limit: copy("取消选择后隐藏工具栏，隐藏的工具不能获得焦点。", "Hide the tools on deselection and remove them from keyboard navigation."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("工具栏从下方 20px 处淡入，工具之间留出 gap 像素。", "Fade the bar in from 20px below and leave gap pixels between tools."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("bulk-action-bar", "选中条目后操作栏升起，清空选择后落下。", "Select rows to raise an action bar and clear the selection to lower it."),
      link("hover-zoom", "移入图片放大整幅画面，焦点跟随指针。", "Hover to enlarge the full picture around the pointer."),
    ],
  },
  "number-stepper": {
    scenarios: [
      copy("移动端 H5 餐厅订座或酒店预订页的用餐人数、房间数选择，每次按设定步长增减，数量限制在 0 到 99，减少输入错误。", "In a mobile H5 restaurant or hotel booking page, step the party size or room count by a set amount clamped between 0 and 99 to reduce typing mistakes."),
      copy("桌面端 SaaS 数据表格或电商后台的页码与批量数量调整，通过加减按钮逐步改值，从 5 开始，适合表单中的小范围数字。", "Use it for page numbers or small batch counts in a desktop SaaS table or e-commerce admin, starting from five and changing by step within a clear range."),
      copy("平板端展会登记台的随行人数选择，点加号数字按方向滚入，到 99 后加号自动禁用，现场工作人员不用反复输入。", "On a tablet at a trade show booth, adjust the number of booth guests with plus and minus buttons so digits roll in by direction and disable plus at 99."),
      copy("园区访客自助登记机的随行人数栏，用大号加减按钮调整人数，到 0 后减号禁用，触屏点按不易出错。", "On a visitor registration kiosk in an office park, set the number of accompanying guests with large plus and minus buttons and disable minus at zero."),
      copy("桌面端印刷排版应用的印数选择框，点加减按钮按步长改值并滚入数字，到 99 时加号置灰。", "In a desktop print layout app, choose copies per page with a stepper that rolls digits in by direction and disables plus at 99."),
    ],
    limit: copy("到达上下限后禁用对应按键，连续操作不漏计。", "Disable the matching button at each bound and count rapid presses once each."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("从 5 开始，每次增减 step，结果限制在 0 到 99。", "Start at five, change by step, and clamp results between zero and 99."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("star-rating", "滑动预览半星分数，松手确认。", "Slide to preview half-star ratings and release to confirm."),
      link("raised-tab-bar", "点按底部导航，选中的图标抬起并带动底色移动。", "Select a tab to lift its icon and move the highlight underneath."),
    ],
  },
  "password-visibility": {
    scenarios: [
      copy("移动端 H5 登录或注册表单的密码显示切换，点按眼睛图标后旋转并切换为明文，便于用户在手机上核对长密码。", "Use it on a mobile H5 sign-in or registration form, where tapping the eye rotates the icon and reveals the password so people can check long entries on a phone."),
      copy("桌面端 SaaS 后台、网银或密码管理器网页的登录框，点击眼睛图标在等宽字符间交叉淡化，适合需要预览口令的桌面场景。", "Use it in a desktop SaaS login, online banking page, or password manager, where a click crossfades between masked and plain monospaced characters for passphrase preview."),
      copy("桌面端数据库管理工具的连接设置里，点击密码框旁的眼睛图标后旋转并交叉淡化显示等宽字符，方便核对长口令是否输入正确。", "In a desktop database tool connection dialog, clicking the eye beside the password field rotates it and crossfades to plain monospaced characters so users can verify a long passphrase."),
      copy("平板端 H5 在线考试系统的登录页，考生点按眼睛图标查看已输入的密码，图标旋转并在遮蔽点号与明文之间切换。", "On a tablet H5 online exam login page, candidates tap the eye to check their password while the icon rotates and crossfades between dots and plain monospaced characters."),
      copy("社保服务小程序的登录表单，用户在窄屏上点按眼睛图标显示密码，便于核对身份证号尾数和登录口令。", "In a social security mini program login form, users tap the eye to reveal the password and verify their entry on a narrow screen."),
    ],
    limit: copy("仅使用固定示例，隐藏时读屏不朗读明文。", "Use a fixed sample and keep the hidden value out of the accessible name."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("仅用 Lake4826 作示例。斜线旋转 angle 度，字符按 stagger 间隔升起 rise 像素，timeout 秒后反向遮住。失焦或按 Escape 重新隐藏，隐藏时读屏只读状态。", "Use only the sample Lake4826. Rotate the slash by angle and raise each character by rise pixels at stagger intervals. Mask in reverse after timeout seconds. Hide on blur or Escape and announce only the status when masked."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("icon-morph", "点按菜单图标，三条横线合成关闭符号。", "Tap the menu icon to fold three lines into a close symbol."),
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
    ],
  },
  "star-rating": {
    scenarios: [
      copy("外卖订单完成后，顾客横滑预览半星和整星分数，松手提交服务评价。", "After a delivery, customers slide across half-star and full-star ratings and release to confirm."),
      copy("课程评价表单中，学员悬停预览分数，点击时选中的星星弹起。", "Students preview a course rating on hover and see the selected star bounce on click."),
      copy("餐厅桌边平板结账时，顾客轻点星星左半边或右半边，给出半星或整星评价。", "On a restaurant checkout tablet, tap the left or right half of a star to give a half or full point."),
      copy("机场触屏满意度调查中，旅客松手后能核对刚提交的分数。", "Travelers can check the score they just selected on an airport feedback screen."),
      copy("线上研讨会结束后，参会者用左右键以半星为单位调整评分。", "After a webinar, attendees can adjust their score in half-star steps with the arrow keys."),
    ],
    limit: copy("移出时恢复已确认分数，五颗星都能用键盘选择。", "Restore the committed rating on exit and allow all five choices by keyboard."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("滑动时按半星预览，松手时只让选中的星星弹起。", "Preview half-star steps and pop just the chosen star on release."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("number-stepper", "点按加减号，数字按增减方向滚入。", "Press plus or minus to roll the next number in from the matching direction."),
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
    ],
  },
  "image-blinds": {
    scenarios: [
      copy("桌面端酒店或旅行社官网的封面轮换，主图被等分成多条百叶窗叶片，每条延后 35ms 绕纵轴翻转，适合展示客房、景点与套餐。", "On a desktop hotel or travel agency cover rotator, divide the hero into blinds strips that flip around their vertical axes 35ms apart to reveal rooms, destinations, or packages."),
      copy("移动端 H5 艺术展图集或音乐专辑封面切换，点按下一张时百叶窗逐条翻面，适合在窄屏中呈现一组相关作品。", "Use it in a mobile H5 art gallery or album cover switch, flipping blinds one after another to reveal the next image in a related set."),
      copy("平板端厨具品牌的锅具图集，用户点按主图时百叶窗竖条依次翻到下一种配色，方便逐张比较产品。", "On a tablet cookware brand gallery, users tap the main image as vertical blinds flip in sequence to the next color option for comparing products one at a time."),
      copy("汽车展厅触摸屏的车型图册，顾客点按图片后百叶窗逐条翻面，展示不同车身颜色和内饰场景，方便比较不同配色。", "On an auto showroom touchscreen catalog, customers tap the photo as the blinds flip strip by strip to reveal different paint colors and interior scenes for comparing paint and cabin options."),
      copy("嵌入式页面里的民宿房型展示，访客点按封面图切换客厅与卧室场景，竖条依次翻转露出下一张照片，适合在窄页面里展示室内照片。", "In an embedded homestay room showcase, visitors tap the cover to switch between living room and bedroom views while vertical strips flip in sequence to the next photo in a compact page."),
    ],
    limit: copy("背面图片方向正确，翻转结束后拼出完整画面。", "Keep the reverse image upright and align every strip at rest."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("把画面等分成 count 条，每条延后 35ms 绕纵轴翻转。", "Divide the scene into count strips and stagger their vertical-axis flips by 35ms."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("pixel-dissolve", "点按图片让像素块散开，再点一次拼回原图。", "Tap to scatter the image into tiles and tap again to rebuild it."),
      link("page-slide", "点按进入下一页，当前页缩小滑出，返回时反向播放。", "Tap to slide in a new page as the old one shrinks and reverse on return."),
    ],
  },
  "vinyl-player": {
    scenarios: [
      copy("桌面端音乐厂牌或在线音乐平台的专辑播放器，点按播放后唱臂绕顶端转到唱片上方，唱片在半秒内平滑加速旋转，暂停时逐渐减速，适合展示专辑封面。", "On a desktop record label or music platform album player, pivot the tonearm over the record on play and ramp rotation over half a second, slowing down on pause."),
      copy("移动端 H5 黑胶收藏或播客节目页的播放控件，手指点按唱片开始或暂停，唱臂和转速同步变化，适合边看封面边听样曲。", "Use it in a mobile H5 vinyl collection or podcast page, where tapping the record plays or pauses while the arm and rotation speed respond together."),
      copy("唱片店触摸屏试听台的专辑封面，顾客点按唱片后唱臂转到唱片上方，唱片在半秒内加速旋转，再点一次停转，适合展示正在播放的专辑。", "On a record shop touchscreen listening station, customers tap the record so the tonearm pivots over it and the disc spins up over half a second, with a second tap stopping it to show the active album."),
      copy("平板端咖啡馆的背景音乐点播页，店员点按唱片播放或暂停，唱臂与转速同步变化，适合吧台展示当前曲目。", "On a tablet cafe background music page, staff tap the record to play or pause while the arm and spin speed respond together so the counter shows the current track."),
      copy("嵌入式页面里的乐队新专辑宣传页，访客点按唱片开始或暂停播放，唱臂落下且唱片在半秒内加速旋转，适合新专辑上线时的互动宣传。", "In an embedded band album promo page, visitors tap the record to start or pause playback as the arm lowers and the disc spins up over half a second for an interactive release feature."),
    ],
    limit: copy("只模拟播放状态，不请求音频，停转时保留角度。", "Simulate playback without audio requests and preserve the angle at rest."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("唱臂绕顶端旋转 angle 度，唱片在半秒内逐渐改变转速。", "Pivot the arm by angle and ramp the rotation speed over half a second."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("text-on-path", "文字沿圆周旋转，点按可暂停或继续。", "Letters rotate around a circle until you tap to pause or resume."),
      link("notification-bell", "开启提醒时铃铛左右摇动，关闭后提示点消失。", "Turn alerts on to ring the bell and off to remove the dot."),
    ],
  },
  "hover-zoom": {
    scenarios: [
      copy("桌面端服装、家具或珠宝电商的商品详情图，鼠标移到面料、木纹或镶嵌处时以指针为中心放大到设定比例，方便查看细节。", "On a desktop fashion, furniture, or jewelry product page, zoom toward the pointer over fabric, wood grain, or settings so shoppers can inspect details before buying."),
      copy("桌面端博物馆藏品数据库或摄影图库的图片预览，鼠标经过局部时按百分比放大，适合观察画作笔触、文物纹理和历史照片。", "Use it for image previews in a desktop museum collection database or photo archive, letting visitors zoom around a brushstroke, artifact texture, or historical photo detail."),
      copy("桌面端电子元器件分销商的芯片详情页，鼠标移到丝印型号处时图片以指针为中心放大，工程师能看清批次字符再下单。", "On a desktop electronic component distributor's chip page, hovering over the marking zooms the image around the pointer so engineers can read batch characters before ordering."),
      copy("桌面端邮票收藏管理应用的藏品预览，鼠标移到齿孔或邮戳处时按设定比例局部放大，帮助收藏者检查品相。", "In a desktop stamp collection app, hovering over perforations or a postmark zooms the preview around the pointer so collectors can inspect condition."),
      copy("平板连接鼠标查看植物图库的叶片识别资料页，光标经过叶脉局部时以指针为中心放大，方便园林专业学生对照图谱辨认病害。", "On a tablet with a mouse viewing a botanical photo library, hovering over leaf veins zooms the image around the pointer so horticulture students can compare signs of disease."),
    ],
    limit: copy("图片不越过裁切边界，键盘可从中心放大。", "Clip the image to the frame and support centered keyboard zoom."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("把指针位置换成百分比作为缩放原点，放大到 zoom 百分比。", "Convert the pointer position to a percentage origin and scale to zoom percent."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("shared-element-transition", "点按缩略图，同一张图移动并放大为封面。", "Tap a thumbnail to move and enlarge it into the cover."),
      link("floating-toolbar", "点按选中图片，悬浮工具栏从下方升起。", "Select the picture to bring up a floating toolbar."),
    ],
  },
  "scroll-story": {
    scenarios: [
      copy("桌面端旅行杂志或项目复盘的时间线专题，滚动到四分之一和四分之三处时三幅场景交叉淡化，适合把出发、途中和结果串成一条叙事线。", "On a desktop travel magazine or project recap timeline, crossfade three scenes at the quarter and three-quarter points to connect departure, journey, and outcome."),
      copy("移动端 H5 品牌历史或室内设计改造案例的图文故事，滚动时三张阶段照片依次切换，适合在手机上看装修前后或产品迭代过程。", "Use it in a mobile H5 brand history or interior renovation story, crossfading three stage photos while scrolling to show a before-and-after or product evolution."),
      copy("微信小程序咖啡豆品牌的产地故事页，顾客滑动阅读时三张产地照片依次交叉淡化，串起采摘、烘焙和发货。", "In a coffee brand's origin story on WeChat mini program, three source photos crossfade in turn as customers scroll, linking picking, roasting, and shipping."),
      copy("平板端口腔诊所的矫正案例页，患者滑动查看初诊、佩戴和完成三个阶段的照片，画面随滚动交叉淡化。", "On an orthodontic clinic's case page viewed on a tablet, photos from the first visit, treatment, and completion crossfade as patients scroll through the three stages."),
      copy("桌面客户端健身软件内嵌的会员故事页，用户滚动阅读时三张训练阶段照片依次切换，章节名随之更新。", "In a member story embedded in a desktop fitness app, three training stage photos crossfade as users scroll and the chapter name updates with them."),
    ],
    limit: copy("同一时刻只有一个章节名称供读屏朗读。", "Expose only one chapter name to screen readers at a time."),
    param: "distance",
    tip: copy("缩短滚动行程，相同的滚动距离就能推进更多内容。", "Shorten the range to cover more of the scene with each scroll."),
    notes: [
      copy("在四分之一与四分之三处，以 fade 为区间宽度交叉淡化三幅图。", "Crossfade three scenes at 25% and 75% using fade as the window width."),
      copy("使用单独的可聚焦滚动区，保留滚轮和方向键操作。", "Use a focusable region with native wheel and arrow key scrolling."),
    ],
    related: [
      link("horizontal-scroll-gallery", "纵向滚动时，三张风景图依次从右侧移入。", "Scroll down to pull three landscapes into view from the right."),
      link("scroll-focus", "滚动时中间的画面变清晰，远处的画面逐渐模糊。", "Scroll to focus the center image while distant images blur."),
    ],
  },
  "page-slide": {
    scenarios: [
      copy("桌面端 SaaS 新手指引或产品预览的三屏介绍，当前页与下一页相隔一个容器宽度，非当前页缩小到设定比例，点按下一步时整页横向推入，适合功能导览。", "Use it for a three-screen desktop SaaS onboarding or product preview, keeping pages one frame apart, shrinking the inactive one, and sliding the next in on each step."),
      copy("移动端 H5 银行或保险应用的引导步骤，点按下一步后当前页滑出、下一页进入，上一页缩在后方，适合在手机上讲清三步操作。", "Use it for mobile H5 bank or insurance onboarding steps, pushing the next page in and sliding the current one away while the previous page recedes in scale."),
      copy("平板端健身器材的安装引导，三屏分别讲开箱、组装和校准，用户点按下一步时整页横向推入，上一页缩小退到后方，适合到货后自助安装。", "On a tablet fitness equipment setup guide, three screens cover unboxing, assembly, and calibration as tapping next slides a page in and recedes the previous one for self-service setup."),
      copy("医院触摸屏自助挂号机的操作指引，点按下一步后当前页滑出、下一页进入，三屏讲清建档到取号流程，适合挂号机前快速看懂的流程说明。", "On a hospital touchscreen self-registration kiosk, tapping next slides the current page away and brings in the next one across three screens from record creation to ticket pickup."),
      copy("微信小程序新用户权益介绍，三屏展示首单优惠、配送范围和会员积分，手指点按时非当前页缩小，页面横向切换，适合新用户快速了解权益。", "In a WeChat mini program new-user guide, three screens show first-order discounts, delivery range, and member points while tapping slides pages sideways and shrinks the inactive one for a quick overview."),
    ],
    limit: copy("切换时容器宽度固定，隐藏页不接受输入。", "Keep frame width fixed and prevent input on the hidden page."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("两页相隔一个容器宽度，非当前页缩小到 scale 百分比。", "Keep pages one frame apart and shrink the inactive one to scale percent."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("page-wipe", "点按换页，色块遮住画面后向另一侧退场。", "Tap to switch pages behind a color panel that exits on the opposite side."),
      link("image-blinds", "点按图片，竖条依次翻到下一张风景。", "Tap the image to flip vertical strips to the next scene."),
    ],
  },
  "scroll-focus": {
    scenarios: [
      copy("桌面端摄影作品集或电影节海报档案的长廊，画面靠近视口中心时保持清晰，离中心越远模糊越强，帮助观众把注意力集中在当前作品。", "On a desktop photo portfolio or film festival poster archive, keep the centered work sharp and increase blur with distance up to the limit so attention stays on the current image."),
      copy("移动端 H5 美术馆线上展厅或旅行照片墙，手指滑过时当前海报最清晰，前后图片逐渐虚化，适合在窄屏里浏览连续影像。", "Use it for a mobile H5 museum gallery or travel photo wall, where the closest poster stays sharp and neighbors blur gradually as fingers scroll through the sequence."),
      copy("微信小程序花店的节日花束图鉴，顾客滑动时屏幕中央的花束保持清晰，前后花束逐渐虚化。", "In a florist's holiday bouquet catalog on WeChat mini program, the bouquet at the center stays sharp as customers scroll while the ones before and after blur gradually."),
      copy("平板端话剧院的演出剧照墙，观众滚动时最靠近中心的剧照清晰，两侧剧照随距离虚化。", "On a theater company's production photo wall viewed on a tablet, the photo closest to center stays sharp as audiences scroll while those farther away blur with distance."),
      copy("服装门店触屏的当季系列墙，顾客上下滑动时中央模特照清晰，两侧逐渐虚化，注意力落在当前款式。", "On a clothing store touchscreen's seasonal series wall, the centered model photo stays sharp as customers scroll while side images blur to keep attention on the current style."),
    ],
    limit: copy("首尾两张图均能到达中心并完全清晰。", "Bring both end images into sharp focus at the center."),
    param: "distance",
    tip: copy("缩短滚动行程，相同的滚动距离就能推进更多内容。", "Shorten the range to cover more of the scene with each scroll."),
    notes: [
      copy("模糊半径与离中心的距离成正比，最多为 blur 像素。", "Increase blur with distance from center and cap it at blur pixels."),
      copy("使用单独的可聚焦滚动区，保留滚轮和方向键操作。", "Use a focusable region with native wheel and arrow key scrolling."),
    ],
    related: [
      link("scroll-story", "滚动到下一段时，配图和章节名称同步更换。", "Scroll to change the landscape and chapter title together."),
      link("hover-zoom", "移入图片放大整幅画面，焦点跟随指针。", "Hover to enlarge the full picture around the pointer."),
    ],
  },
  "collapsing-header": {
    scenarios: [
      copy("移动端 H5 收件箱或新闻文章列表，页面滚动前半程把大标题从设定字号缩到 16px，之后固定在顶部，为列表内容腾出更多阅读空间。", "In a mobile H5 inbox or news article list, shrink the large heading from its starting size to 16px during the first half of scroll and hold it there to make room for content."),
      copy("桌面端 SaaS 帮助中心或项目列表页的顶部标题栏，向下浏览时逐步缩小字号但保留标题文字，适合内容较多且需要持续识别当前页面的后台。", "Use it in a desktop SaaS help center or project list header, reducing the title size while scrolling but keeping the text visible so users stay oriented in content-heavy admin pages."),
      copy("微信小程序社区图书馆的借阅记录页，读者向下翻阅时大标题在滚动前半程缩到 16px，之后固定在顶部。", "In a community library's borrowing history on WeChat mini program, the large heading shrinks to 16px during the first half of scroll and holds at the top."),
      copy("平板端连锁超市的电子价签管理页，店员滚动查看上百条商品记录时，顶部标题逐步缩小但始终可辨认。", "On a supermarket chain's electronic shelf label console on a tablet, the title shrinks as staff scroll through hundreds of product rows yet stays readable throughout."),
      copy("桌面客户端发票管理工具的项目列表页，财务人员向下滚动时项目标题缩小并停在列表上方。", "In the project list of a desktop invoice tool, the project title shrinks on downward scroll and stays pinned above the rows for finance staff."),
    ],
    limit: copy("列表从标题下方经过，不能盖住顶栏。", "Keep the header above the passing rows."),
    param: "distance",
    tip: copy("缩短滚动行程，相同的滚动距离就能推进更多内容。", "Shorten the range to cover more of the scene with each scroll."),
    notes: [
      copy("前半程把字号从 size 缩到 16px，后半程保持固定。", "Reduce the heading from size to 16px over the first half and hold it there."),
      copy("使用单独的可聚焦滚动区，保留滚轮和方向键操作。", "Use a focusable region with native wheel and arrow key scrolling."),
    ],
    related: [
      link("reading-progress-ring", "滚动时圆环逐渐闭合，中心显示阅读百分比。", "Scroll to fill a ring around the reading percentage."),
      link("collapsible-sidebar", "点按侧栏开关，文字收起后只保留图标。", "Press the sidebar control to hide labels and leave the icons in place."),
    ],
  },
  "reading-progress-ring": {
    scenarios: [
      copy("移动端 H5 在线课程或教程页的悬浮进度环，从正上方顺时针绘制，随着滚动显示已经读到的比例，方便学习者在长教程中掌握剩余内容。", "On a mobile H5 course or tutorial page, float a progress ring that draws clockwise from the top and reflects how much has been read, helping learners gauge what remains."),
      copy("桌面端技术文档或杂志长文的阅读位置指示环，圆环留在标题旁或侧栏，滚到文末时完整走满一圈，适合需要分步阅读的教程。", "Use it as a reading position indicator in desktop technical docs or a long magazine article, placed beside the heading or sidebar and completing a full circle at the end."),
      copy("微信小程序园艺品牌的植物养护长页，养花人滚动查看浇水与换盆步骤时，悬浮圆环显示已读比例，方便判断还剩多少内容。", "In a gardening brand's long plant care page on WeChat mini program, a floating progress ring shows how much has been read as plant owners scroll through watering and repotting steps."),
      copy("平板端医院的患者须知长页，家属滑动阅读术后护理说明时，侧栏圆环从顶部顺时针填满，走到文末正好一圈。", "On a hospital's long patient instructions page viewed on a tablet, the sidebar ring fills clockwise from the top as family members scroll through aftercare notes and completes a full circle at the end."),
      copy("政务大厅触屏的办事流程长页，市民滑动查看所需材料时，圆环显示当前读到的位置，回滚时同步减少。", "On a government service kiosk's long process page, the ring shows how far citizens have read as they scroll through required documents and decreases on reverse scroll."),
    ],
    limit: copy("顶部显示 0%，底部显示 100%，回滚时同步递减。", "Show 0% at the top and 100% at the bottom and decrease on reverse."),
    param: "distance",
    tip: copy("缩短滚动行程，相同的滚动距离就能推进更多内容。", "Shorten the range to cover more of the scene with each scroll."),
    notes: [
      copy("从正上方顺时针绘制，圆周长乘以剩余比例得到描边偏移。", "Draw clockwise from noon and multiply circumference by the remaining fraction for the dash offset."),
      copy("使用单独的可聚焦滚动区，保留滚轮和方向键操作。", "Use a focusable region with native wheel and arrow key scrolling."),
    ],
    related: [
      link("scroll-path-drawing", "滚动时沿曲线描线，回滚时逐段擦除。", "Scroll to trace the curve and reverse to erase it."),
      link("collapsing-header", "向下滚动时，大标题缩进顶栏，回滚时展开。", "Scroll down to shrink a large heading into the top bar and back up to expand it."),
    ],
  },
  "skeleton-to-content": {
    scenarios: [
      copy("桌面端 SaaS 个人资料页或搜索结果页加载，先为头像和两行文字预留固定空间，数据到达后按 stagger 延迟逐项揭示，减少内容从空白突然出现。", "On a desktop SaaS profile or search results page, reserve space for a portrait and two text lines, then reveal each item after a stagger delay when data arrives."),
      copy("移动端 H5 团队成员目录或电商搜索结果首次加载，头像与标题先显示骨架再切换为真实内容，每一项错峰出现，适合网络较慢的场景。", "Use it on first load for a mobile H5 team directory or shop search results, swapping avatars and titles from skeleton to real content with staggered reveals on slower networks."),
      copy("平板端新闻应用的作者主页，头像与两行简介先以骨架占位，点按加载后按设定间隔依次浮现真实内容，减少空白跳到内容的突兀感。", "On a tablet news app author page, a portrait and two intro lines hold skeleton placeholders, then tap to load and reveal the real content in staggered order to soften the jump from blank to filled."),
      copy("小程序会员卡的权益页首次加载，头像和两行说明先占好位置，数据到达后逐项从骨架切换为真实文字，适合弱网下打开权益页。", "On the first load of a mini program member card page, the avatar and two text lines reserve their space before swapping from skeleton to real content in sequence for weak connections."),
      copy("嵌入式页面里的会议嘉宾名单，头像与职位先显示骨架，点按加载完成后错峰出现，避免布局突然跳动。", "In an embedded conference speaker list, avatars and titles start as skeletons and appear with staggered timing after tapping to load, so the layout never jumps."),
    ],
    limit: copy("切换前后卡片高度一致，占位块不参与朗读。", "Preserve card height and hide placeholders from screen readers."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("为头像和两行文字预留固定空间，每一项延后 stagger 毫秒。", "Reserve space for a portrait and two lines and offset each reveal by stagger milliseconds."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("shared-element-transition", "点按缩略图，同一张图移动并放大为封面。", "Tap a thumbnail to move and enlarge it into the cover."),
      link("undo-delete", "删除时条目滑出收起，点按撤销后在原位恢复。", "Delete to slide out a row and collapse it, then undo to restore it in place."),
    ],
  },
  "undo-delete": {
    scenarios: [
      copy("桌面端笔记应用或文件管理器的草稿删除，条目向左滑出并收起行高，同时保留原索引与内容，用户点撤销就能放回原位置，适合误删恢复。", "In a desktop notes app or file manager, delete a draft by sliding the row left and collapsing its height while retaining index and content so undo can restore it in place."),
      copy("移动端 H5 待办清单或记账条目移除，点按删除后项目滑出并收起，随后可在撤销提示中恢复，适合手指操作时避免误删重要事项。", "Use it in a mobile H5 to-do list or expense log, sliding and collapsing a removed entry with an undo option so accidental deletions can be restored after a tap."),
      copy("桌面端管理后台的收件箱列表，管理员删除一条通知后该行向左滑出并收起行高，点按撤销可在原位置恢复，适合误删通知后的恢复。", "In a desktop admin console inbox, an administrator deletes a notice so the row slides left and collapses, and an undo click restores it in its original spot for safe clean-up."),
      copy("平板端阅读应用的收藏清单，读者点按删除一条书签后条目收起，随后点按撤销就能放回原位置，适合整理收藏时纠正误删。", "On a tablet reading app's saved list, a reader deletes a bookmark so the entry collapses, and tapping undo returns it to the same place to correct mistakes while organizing."),
      copy("微信小程序购物车的商品清单，用户点按删除某件商品后条目滑出并收起，点按撤销可恢复且保留原顺序，避免误删后重新查找。", "In a WeChat mini program shopping cart, deleting an item slides the row out and collapses it, and tapping undo restores the item in its original order so no one has to search for it again."),
    ],
    limit: copy("仅修改演示列表，撤销不会插入重复条目。", "Change only the demo list and never duplicate the restored row."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("条目向左滑出 travel 像素并收起行高，保留原索引和内容。", "Slide left by travel pixels and collapse the row while retaining its index and content."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("bulk-action-bar", "选中条目后操作栏升起，清空选择后落下。", "Select rows to raise an action bar and clear the selection to lower it."),
      link("kanban-drag-drop", "拖动任务跨过中线，松手后任务落入另一列。", "Drag a task past the midpoint and release to move it to the other column."),
    ],
  },
  "bulk-action-bar": {
    scenarios: [
      copy("桌面端云盘或数字资产管理器的文件多选，选中数量从零变正时底部批量操作栏上移出现，显示已选数量并提供移动、下载、删除等动作，取消选择后收回。", "In a desktop cloud drive or digital asset manager, rise the bulk action bar when selected files first become positive, showing the count plus move, download, and delete actions until selection clears."),
      copy("移动端 H5 相册整理或邮件列表的多选模式，手指勾选多张照片或多封邮件后，底部批量栏上移显示数量和分享、归档按钮，适合一次清理多条内容。", "Use it in a mobile H5 album organizer or mail list, raising a bottom bulk bar with the selected count and share or archive actions when several photos or messages are checked."),
      copy("平板端仓储收货应用里，收货员勾选多箱到货批次，底部批量栏上移并显示已选箱数，方便一次打印标签或标记已签收。", "On a tablet warehouse receiving app, a receiver checks several arriving cartons and the bottom bulk bar rises with the selected count so labels can be printed or receipts marked in one pass."),
      copy("桌面网页版课程管理后台的作业批改页，助教勾选多份待批作业，批量栏上移显示数量和导出、退回操作，清空勾选后收回，适合集中处理整班提交。", "In a desktop web course admin console, a teaching assistant selects several pending assignments and the bulk bar rises with the count plus export and return actions, then drops away when the selection clears."),
      copy("商场自助冲印机的触摸屏选片页，顾客点选多张照片后底部操作栏升起，显示张数并提供打印和删除按钮，退选后收回，适合一次冲印整组旅行照。", "On a mall self-service photo printing kiosk touchscreen, a customer selects several photos and a bottom bar rises with the count and print or delete buttons, ready for one batch order."),
    ],
    limit: copy("同一项只计一次，清空后焦点回到列表。", "Count each row once and return focus to the list after clearing."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("从选中项集合计算数量，数量从零变正时上移 lift 像素。", "Derive the count from selected IDs and rise by lift pixels when it first becomes positive."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("floating-toolbar", "点按选中图片，悬浮工具栏从下方升起。", "Select the picture to bring up a floating toolbar."),
      link("undo-delete", "删除时条目滑出收起，点按撤销后在原位恢复。", "Delete to slide out a row and collapse it, then undo to restore it in place."),
    ],
  },
  "magnetic-button": {
    scenarios: [
      copy("桌面端 SaaS 官网或软件发布页的首屏注册按钮，周围留出足够空白，鼠标靠近时的轻微位移能把视线引向唯一的主行动。", "Use a single signup button on a desktop SaaS landing or software release page, with enough space for the pointer-driven pull to draw attention without crowding the page."),
      copy("桌面端设计工具或游戏下载站的下载按钮，在版本说明上方留出回弹距离，离开后平稳归位；手机端改用按压反馈，不依赖悬停。", "Place a download button on a desktop creative tool or game site with room above the release notes for the spring back; on phones, switch to press feedback because there is no hover."),
      copy("桌面端网页的在线课程平台价格页，把“开始免费试听”按钮放在方案卡片下方并留出空白，鼠标靠近时按钮轻轻偏向指针，把注意力收拢到试听入口。", "On the desktop web pricing page of an online course platform, place the Start Free Trial button below the plan card with open space around it so the button leans toward the cursor and draws attention to the trial."),
      copy("桌面端网页的演唱会票务详情页，鼠标移向“选座购票”主按钮时按钮向指针偏移，点击后回弹归位，帮助观众在信息密集的演出页锁定购票入口。", "On a desktop web concert ticketing page, let the Pick Seats button lean toward the pointer and spring back after the click so the purchase entry stands out on a dense event page."),
      copy("平板连接键盘触控板的场景下，婚礼摄影工作室官网的“预约咨询”按钮随光标靠近轻微位移，帮助访客在作品集末尾顺势发起咨询。", "On a tablet with a keyboard trackpad, the Book a Consultation button on a wedding photography studio site shifts slightly as the cursor approaches, guiding visitors from the gallery to an inquiry."),
    ],
    limit: copy("密集表格里的行操作要方便连续点击，建议固定位置。", "Keep row actions still in dense tables so repeated clicks land reliably."),
    param: "pull",
    tip: copy("保持半径不变，调小这个值，比较同一位置下按钮偏移了多少。", "Keep the radius fixed and lower this value to reduce travel at the same pointer position."),
    notes: [
      copy("用静止的外层测量中心和距离，只移动内层按钮，避免边缘抖动。", "Measure distance from the center of a stationary wrapper. Move only the inner button to avoid jitter at the edge."),
      copy("把原有点击回调留在按钮上，保留焦点环和 Enter、空格键操作。", "Keep the click handler on the button, along with its focus ring and Enter and Space support."),
      copy("触屏只给按压反馈。开启减少动态效果时，关闭吸附和缩放。", "On touchscreens, use press feedback only. Disable pull and scaling for reduced motion."),
    ],
    related: [
      link("spotlight-card", "只想让高光跟随指针时，把 tilt 调为 0、scale 调为 1，卡片就会保持原位。", "For a moving highlight on a stationary card, set tilt to 0 and scale to 1."),
      link("liquid-glass-button", "需要在按下和松开时反馈，可以试试玻璃按钮的回弹。", "Try a springy release when the press itself matters more than hover."),
      link("tilt-card", "希望封面产生纵深感时，让前景和背景随指针分层转动。", "Give a cover more depth by tilting its foreground and background at different depths."),
    ],
  },
  "digit-roller": {
    scenarios: [
      copy("桌面端体育比分或电竞赛事网页的记分牌，比分更新时每一位数字沿滚轴依次落定，观众能看清哪几位发生了变化。", "On a desktop sports scoreboard or esports match page, roll each digit into place so viewers can tell which places in the score changed."),
      copy("移动端 H5 秒杀活动或 App 报名进度页的库存与人数看板，数字换值时逐位滚到新值，格子宽度保持固定，不挤动旁边的按钮。", "Use it for stock or registration counters in a mobile H5 flash sale or app signup page, keeping digit cells fixed while each place rolls to the new value."),
      copy("门店平板叫号屏的当前取餐号，叫号前进一位时逐位滚到新号码，数字格宽度保持固定，排队顾客能马上看出排到了哪一号。", "On a tablet pickup display in a tea shop, roll each digit of the current order number when it advances so waiting customers spot the new number without the tile width changing."),
      copy("桌面端网页版艺术品拍卖直播页的当前出价，新报价出现时逐位滚到新价格，固定宽度不挤动旁边的出价按钮。", "On a desktop web auction page, roll each place of the current bid when a new offer arrives so bidders can see which digits changed while the bid button stays put."),
      copy("桌面端物流管理后台的当日签收单量卡片，汇总刷新时数字逐位沿滚轴落定，一排指标卡保持对齐，调度员能看清单量变化。", "In a desktop logistics admin console, roll the daily delivered order count digit by digit when the card refreshes so a row of metric cards keeps its alignment."),
    ],
    limit: copy("仪表盘频繁刷新时，整列滚动很难追读。需要精确读数时直接显示结果。", "Full spins are hard to follow on a fast dashboard. Show the result directly for precise readings."),
    param: "duration",
    tip: copy("调长总时长，观察最后一位何时停稳。", "Increase the duration and watch how much later the last reel stops."),
    notes: [
      copy("传入目标值，固定每格宽度。默认整列滚动，进位模式只适用于非负整数，记得试一次 999 到 1,000。", "Supply the target and fix each digit’s width. All reels spin by default. Carry mode requires nonnegative integers. Test 999 to 1,000."),
      copy("途中换目标时从当前行的小数位置继续，避免跳回上一个整数。", "Retarget from the current fractional row, even halfway between digits."),
      copy("向读屏软件提供一份完整数值，隐藏滚轴轨道。减少动态效果时直接落位。", "Expose one complete value to screen readers and hide the reels. Skip the spin for reduced motion."),
    ],
    related: [
      link("animated-number", "仪表盘只需平滑更新数值时，用连续补间更容易跟上变化。", "For smooth dashboard updates, interpolate the number as a whole so changes are easier to track."),
      link("text-scramble", "若要揭晓的是字母和数字混排的代号，可以让随机字符逐个还原。", "Reveal an alphanumeric code by resolving random characters one at a time."),
    ],
  },
  "scroll-text-reveal": {
    scenarios: [
      copy("桌面端杂志专题或 SaaS 产品故事的长文引言，读者向下滚动时逐词点亮短句，未读部分保持暗色，向下阅读和回滚复看的节奏由读者掌握。", "Use a short opening quote in a desktop magazine feature or SaaS product story, lighting words as readers scroll while unread words stay dim so readers set the pace and can rewind."),
      copy("移动端 H5 品牌故事或新品发布页的分段转场文案，滚动到章节时点亮当前句子，倒滚时会退回未读状态，窄屏换行后仍能完整显示整句。", "On a mobile H5 brand story or product launch page, light up a transition sentence as its section enters view and dim it when scrolling back, with wrapped lines staying fully readable."),
      copy("平板端精品酒店官网的环保承诺页，住客滚动阅读一段节水说明时，已读词句逐一点亮，尚未读到的部分保持暗色。", "On the sustainability pledge page of a boutique hotel's tablet site, guests scroll through a water-saving statement while read words light up and the remaining text stays dim."),
      copy("微信小程序独立书店的店史页，顾客在排队间隙滑动阅读创始人的一段话，文字随滚动点亮，往回滑时重新变暗。", "In the store history page of an independent bookstore's WeChat mini program, customers scroll through a short quote from the founder while words light up on scroll and dim again when they scroll back."),
      copy("科技馆触屏导览机上的航天任务引文，观众用手指向上滑动阅读，词句逐词点亮，未读内容保持暗色。", "On a touchscreen kiosk in a science museum, visitors swipe up through a quote about a space mission while words light up in sequence and unread text stays dim."),
    ],
    limit: copy("组件接收纯文本。段落里有链接时，保留原有富文本，另选一句引言来演示。", "The input is plain text. Keep linked paragraphs intact and pick a separate sentence for the reveal."),
    param: "opacity",
    tip: copy("调高这个值，未读文字更清楚，和已读部分的反差也更小。", "Raise this value to make upcoming words clearer and reduce contrast with highlighted words."),
    notes: [
      copy("为短文案留出可聚焦的滚动区，给它一个可读名称，检查窄屏换行后能否显示全文。", "Give the short passage a named, focusable scroll region. Check that all lines fit on narrow screens."),
      copy("保留原生滚动，到达两端时让页面继续滚动，不拦截滚轮或触摸事件。", "Keep native scrolling so the page can continue at either boundary. Leave wheel and touch events alone."),
      copy("为读屏保留整句。减少动态效果时直接显示清晰全文，去掉额外滚动距离。", "Keep the sentence intact for screen readers. With reduced motion, show the full text clearly without extra scroll distance."),
    ],
    related: [
      link("staggered-text", "标题需要自己播完时，逐字入场无需用户持续滚动。", "Let a headline finish appearing on its own without continuous scrolling."),
      link("scroll-parallax", "想用插画交代阅读进度时，可以让远近图层随滚动错开。", "Use layers moving at different speeds to show progress through an illustration."),
    ],
  },
  "spotlight-card": {
    scenarios: [
      copy("桌面端设计机构官网的作品集索引页，鼠标扫过案例封面时用跟随光斑和亮边指出当前卡片，卡片仍由外层链接负责跳转。", "On a desktop design agency portfolio index, let a following spotlight and lit edge mark the case study under the pointer while the outer link handles navigation."),
      copy("桌面端摄影器材电商的分类页或平板外接鼠标浏览的硬件产品卡片，用轻微倾斜和分层内容展示产品图与标题的深度。", "Use it for camera gear category cards on desktop e-commerce or tablet pages with a mouse, adding slight tilt and layered depth between the product photo and title."),
      copy("桌面端网页的云服务器定价页，鼠标移动到方案卡片上时用跟随光斑和亮边标出当前方案，卡片轻微倾斜，帮助用户在四个套餐之间比较配置。", "On a desktop web cloud hosting pricing page, a pointer-driven spotlight and lit edge mark the plan card under the cursor while a slight tilt helps visitors compare four tiers."),
      copy("桌面端应用的项目协作看板里，鼠标扫过迭代卡片时卡面亮起柔光并随指针倾斜，让团队成员在密集的卡片中看清当前指到的是哪一项。", "Inside a desktop project collaboration app, let a soft spotlight follow the pointer across sprint cards so team members can tell which item they are pointing at in a dense board."),
      copy("桌面端网页的播客平台节目列表，鼠标经过单集卡片时边缘亮起并带出封面与标题的层次，帮助听众在推荐流里挑选下一期节目。", "On a desktop web podcast directory, light up the episode card under the pointer and give the cover and title a little depth so listeners can pick their next show from the feed."),
    ],
    limit: copy("正文卡片需要稳定的阅读对比度，建议关掉倾斜和缩放。", "Keep text-heavy cards easy to read by turning off tilt and zoom."),
    param: "intensity",
    tip: copy("调低亮度，在深浅两种背景上检查标题是否清楚。", "Dim the spot and check title contrast on both light and dark backgrounds."),
    notes: [
      copy("由外层链接处理跳转，装饰光层忽略指针事件，键盘聚焦时仍要有轮廓。", "Let the outer link handle navigation. Keep the highlight transparent to pointer events and retain a visible focus ring."),
      copy("用当前卡片边界换算指针坐标，调整窗口后再试四角。触摸结束时让卡片归位。", "Calculate pointer coordinates from the current bounds. Retest the corners after resizing and reset on touch release."),
    ],
    related: [
      link("tilt-card", "希望突出前景和底图的距离时，试试分层倾斜。", "Tilt separate layers to bring a subject forward from its background."),
      link("magnetic-button", "单一入口可以直接让按钮靠近指针，缩小反馈范围。", "Draw a single button toward the pointer for a smaller interaction area."),
    ],
  },
  "staggered-text": {
    scenarios: [
      copy("桌面端 SaaS 或 AI 产品官网的首屏标题，短句按字或单词依次从模糊中浮现，让访客先顺着标题读完主张，再看到下方的注册按钮。", "On a desktop SaaS or AI product hero, reveal the headline word by word or character by character so visitors read the promise in order before reaching the signup button."),
      copy("移动端 H5 新品发布或活动开幕页的短标题，按 45ms 的间隔依次入场，减少动态效果时直接显示整句，方便手机端快速看清主题。", "Use it on a mobile H5 product launch or event opening page, revealing a short title 45ms apart and showing the whole line at once for reduced motion."),
      copy("平板端博物馆导览 App 的展厅入口页，打开新展区时标题逐字从模糊中浮现，观众点按可暂停文字波浪，减少动态效果时直接显示整句。", "In a tablet museum guide app, reveal the exhibition title from blur unit by unit when a gallery opens, let visitors tap to pause the wave, and show the whole line at once for reduced motion."),
      copy("桌面端视频剪辑应用的欢迎页，工程载入完成后标题按 45ms 间隔逐字浮现，整段文字只占一次布局，不会推挤下方的最近项目列表。", "In a desktop video editing app, stagger the welcome heading in at 45ms intervals after a project loads so the reveal takes one layout pass and never shifts the recent projects list below."),
      copy("商场触控查询机的楼层导览首页，主题句逐字浮现吸引路过的顾客停留，点按可暂停文字波浪，减少动态效果时直接显示整句。", "On a mall touchscreen kiosk, introduce each floor guide with a blurred-to-clear headline so passersby notice the directory, with a tap to pause the wave and the full line shown at once for reduced motion."),
    ],
    limit: copy("表单报错需要立即读到，别让用户等到句末。", "Show form errors immediately so the fix is visible from the start."),
    param: "stagger",
    tip: copy("缩短间隔，比较首字与末字开始出现的时间差。", "Shorten the gap to bring the last letter in sooner."),
    notes: [
      copy("传入标题原文，读屏只读完整标题。按字形分割，测试中文、英文单词和组合表情。", "Supply the original heading and expose it once to screen readers. Test grapheme boundaries with Chinese text, English words, and joined emoji."),
      copy("只在内容更新或用户要求时重播。减少动态效果时直接显示整句。", "Replay on a content change or explicit request. Show the whole line immediately for reduced motion."),
    ],
    related: [
      link("stagger-list", "每一项都有图标和说明时，让整行一起出现。", "Bring in whole rows when each item includes an icon and a caption."),
      link("text-scramble", "需要字符原地变化时，让临时字符还原成标题。", "Resolve temporary characters in place instead of moving the headline."),
      link("scroll-text-reveal", "想让读者控制节奏时，把文字亮度交给滚动进度。", "Tie brightness to scrolling to let readers control the pace."),
    ],
  },
  "liquid-glass-button": {
    scenarios: [
      copy("深色主题的桌面端 AI 产品官网或桌面应用内嵌网页，把消息按钮放在极光渐变背景上，悬停光泽和松手回弹分别回应鼠标与点击。", "On a dark desktop AI product site or embedded web page in a desktop app, place the message button over an aurora gradient so sheen follows hover and the spring confirms a click."),
      copy("移动端摄影社区或旅行 App 的 H5 详情页，把消息入口叠在大图或地图上，毛玻璃透出底图，按下后的回弹让触屏用户确认点按生效。", "In a mobile H5 detail page for a photo community or travel app, float the message shortcut over a photo or map so the frosted glass reveals the image and the rebound confirms a tap."),
      copy("博物馆售票处的触控一体机上，把“开始购票”按钮叠在展厅大图上，毛玻璃透出底图纹理，手指按下后的回弹确认购票操作已被接收。", "On a touchscreen kiosk at a museum ticket counter, place the Start Purchase button over an exhibit photo so the frosted glass shows the image and the press rebound confirms the tap."),
      copy("咖啡品牌小程序的会员页把“立即兑换”按钮放在饮品海报上，点按后按钮回弹，磨砂玻璃质感让兑换入口与背景图片自然分层。", "On a coffee brand mini program member page, float the Redeem Now button over a drink poster so the tap rebound confirms the action and the frosted glass separates the button from the photo."),
      copy("桌面端应用的音乐播放器在歌单页使用“播放全部”按钮，按钮叠在专辑渐变色上，鼠标悬停时玻璃边缘出现光泽，点击播放后轻微回弹。", "In a desktop music app, place the Play All button from a playlist page over the album gradient so sheen follows hover and the button snaps back after the click."),
    ],
    limit: copy("底图明暗变化太大时，改用实色按钮保证文字可读。", "Use a solid fill if contrast changes too much across the image."),
    param: "bounce",
    tip: copy("调高回弹，比较松手后按钮超过原尺寸的幅度。", "Increase bounce to see how far the button overshoots on release."),
    notes: [
      copy("传入标题、副标题和点击回调。键盘松开或失焦时也要结束按压状态。", "Supply a title, subtitle, and click handler. End the pressed state on key release or blur."),
      copy("在真实背景上检查模糊和高光。浏览器不支持背景模糊时，给底色足够的不透明度。", "Check blur and highlights against the actual background. Use a more opaque fill when backdrop blur is unavailable."),
    ],
    related: [
      link("magnetic-button", "想在点击前就提示入口位置，可以让按钮跟随鼠标。", "Signal the target before a click by pulling the button toward the pointer."),
      link("jelly-toggle", "按钮代表持续开关状态时，滑块位置能显示当前选择。", "Use a switch when the control needs to show a persistent on or off state."),
    ],
  },
  "submit-button": {
    scenarios: [
      copy("桌面端 SaaS 后台的偏好设置保存按钮，提交请求时在原位显示环形进度，成功画勾、失败变叉并允许重试，用户不用把视线移出表单。", "On a desktop SaaS settings page, keep the save button in place while it shows a progress ring, then a check or a cross so people can retry without looking away from the form."),
      copy("移动端 H5 活动报名表或 App 内嵌网页的报名提交按钮，在窄屏上依次呈现加载、成功对勾和失败提示，成功后短暂停留再恢复可点击。", "Use it as the submit button on a mobile H5 event registration form or embedded app page, stepping through loading, a success check, or a failure cue before returning to idle."),
      copy("医院自助报到机的触控屏上，“确认报到”按钮点击后原位转出进度环，成功后画勾并提示前往诊室，失败时变叉并允许再试一次。", "On a hospital self check-in kiosk touchscreen, the Confirm Check-In button shows a progress ring in place, then a check with a room direction or a cross that lets the patient retry."),
      copy("小区物业小程序的报修表单里，点按“提交报修”后按钮依次显示加载环、成功对勾或失败叉号，住户不用离开当前页面就能知道是否报修成功。", "In a residential property mini program repair form, pressing Submit Request steps the button through a loading ring, a success check, or a failure cross without leaving the form."),
      copy("桌面端教务管理后台的成绩发布页，点按“发布成绩”后按钮在原地显示环形进度，成功后变为对勾，失败时提示重试，避免重复提交。", "On the grade publishing page of a desktop school admin console, the Publish Grades button shows a progress ring in place, then a check or a retry cue so teachers do not submit twice."),
    ],
    limit: copy("长时间上传需要明确进度和取消入口，别只让圆环一直转。", "For a long upload, show progress and a cancel action alongside the spinner."),
    param: "shrinkMs",
    tip: copy("缩短时长，观察文字更快收起、加载环更早出现。", "Shorten the duration to clear the label and reveal the spinner sooner."),
    notes: [
      copy("演示用计时器模拟结果。接入时等待真实请求，成功才画对勾，失败时保留输入并允许重试。", "The demo simulates a response with a timer. Wait for the real request before showing success. Preserve input and allow a retry on failure."),
      copy("提交期间拦住重复请求，锁定当轮时长。卸载时清理计时器，忽略迟到的响应。", "Block duplicate requests and keep timings fixed for the current run. Clear timers and ignore late responses on unmount."),
    ],
    related: [
      link("toast-exit", "结果需要多说一句时，把说明放进短通知。", "Use a brief notification when the result needs an explanation."),
      link("skeleton-shimmer", "提交后要加载整段结果时，先给内容占位。", "Reserve space when a submission loads a full results panel."),
    ],
  },
  "jelly-toggle": {
    scenarios: [
      copy("移动端 iOS 或 Android App 内嵌设置页的通知开关，用户按住滑块左右拖动时能看到拉伸程度，松手后按位置和速度决定落在哪一侧。", "In a mobile iOS or Android app settings page, let people drag the notification switch and see it stretch; release decides the side from position and velocity."),
      copy("桌面端内容平台或音乐网站的播放偏好开关，鼠标拖动和键盘 Space、Enter 都能切换，回弹形状帮助确认自动播放等选项已经生效。", "On a desktop content or music site, use it for playback preferences where mouse drag, Space, and Enter all toggle the setting and the settling thumb confirms the change."),
      copy("平板端智能家居应用的客厅设置页，用户拖动“观影模式”开关时滑块像橡胶一样拉伸，松手后按拖动力度弹到对应一侧，明确模式是否开启。", "In a tablet smart home app living room settings page, the Movie Mode switch stretches like rubber while dragged and springs to the chosen side on release so the state is clear."),
      copy("健身小程序的课程预约页上，“开课提醒”开关在手指拖动时拉伸，松手后吸附到开启或关闭位置，帮助学员确认提醒是否生效。", "In a fitness mini program class booking page, let members drag the Class Reminder switch, watch it stretch, and see it settle on or off so they know alerts are set."),
      copy("桌面端即时通讯应用的偏好设置里，“免打扰”开关支持鼠标拖动以及 Space、Enter 键切换，回弹形状确认设置已经保存。", "In the preferences of a desktop messaging app, the Do Not Disturb switch supports mouse drag plus Space and Enter, and its settling shape confirms the setting took effect."),
    ],
    limit: copy("三个以上选项很难用两端表达，改用明确的分档控件。", "Use a labeled multilevel control when two positions cannot express the choice."),
    param: "maxStretch",
    tip: copy("调高上限，再拖过相同距离，比较滑块能拉多长。", "Raise the limit and repeat a long drag to compare thumb width."),
    notes: [
      copy("传入开关名称和受控值，用 onChange 更新设置。短按切换，拖动松手按位置和速度决定。", "Provide a switch name and controlled state. Update it through onChange. Taps toggle, while drag releases use position and velocity."),
      copy("取消拖动时回到原值。保留 switch 语义、aria-checked 和空格键操作。", "Restore the prior state on cancellation. Keep switch semantics, aria-checked, and Space support."),
    ],
    related: [
      link("elastic-slider", "需要连续调节音量时，用滑轨显示比例。", "Show a continuous volume level along a track."),
      link("magnetic-knob", "有多个固定档位时，旋钮能吸附到最近的一档。", "Snap a dial to the nearest level for several discrete settings."),
      link("theme-reveal", "切换深浅主题时，可以让新配色从开关位置展开。", "Reveal a new color scheme from the theme switch."),
    ],
  },
  "hold-to-delete": {
    scenarios: [
      copy("移动端笔记或云盘 App 的 H5 回收站页面，移除重要草稿前必须长按至进度环走满，中途松手或手指移出按钮就会取消，减少误删。", "In the H5 trash view of a mobile notes or cloud storage app, require a full hold before removing an important draft; releasing early or sliding off cancels the deletion."),
      copy("桌面端项目管理或财务后台删除项目、清空下载队列等高风险操作，用长按确认替代普通点击，同时保留键盘聚焦和 Escape 取消。", "Guard high-risk actions in desktop project management or finance dashboards, such as deleting a project or clearing a download queue, with a held press plus keyboard focus and Escape cancellation."),
      copy("商场自助照片打印机的触控屏上，离店前清空本机照片要长按“删除全部”直到进度环走满，中途松手或手指滑出按钮就会取消，保护顾客隐私。", "On a mall photo printing kiosk touchscreen, clearing local photos before leaving requires a full hold on Delete All, while releasing early or sliding off cancels so customer photos stay safe."),
      copy("家庭相册小程序的相册管理页，删除整本旅行相册前需要长按按钮并等进度环走满，避免家长整理照片时误删孩子的成长记录。", "In a family album mini program, deleting a whole trip album requires holding the button until the ring fills, preventing parents from wiping a child's photo history by accident."),
      copy("桌面端客户关系管理后台里，彻底删除客户档案的操作使用长按确认，进度环走满才执行，同时保留键盘聚焦和 Escape 取消。", "In a desktop CRM admin console, permanently deleting a customer record uses a held press until the ring fills, with keyboard focus and Escape still able to cancel."),
    ],
    limit: copy("不可恢复的账号删除还要明确列出后果，并提供可访问的确认步骤。", "For permanent account deletion, explain the consequences and provide an accessible confirmation step."),
    param: "ringWidth",
    tip: copy("加粗进度环，在相同确认时长下比较剩余进度是否更清楚。", "Thicken the ring to make remaining progress easier to see without changing the hold time."),
    notes: [
      copy("只在计时完成后调用一次 onConfirm。提前松手、移出、失焦或按 Esc 都应取消。", "Call onConfirm once after the hold completes. Cancel on early release, pointer exit, blur, or Escape."),
      copy("保留空格键和 Enter 长按。减少动态效果也不缩短确认时间。", "Support holding Space or Enter. Keep the full confirmation time even with reduced motion."),
      copy("演示里的撤销只重置画面。只有业务能恢复数据时才提供撤销。", "Undo resets the demo locally. Offer it in production only if the data can be restored."),
    ],
    related: [
      link("modal-entrance", "确认前需要先读清后果时，用对话框列出影响。", "Show consequences in a dialog when users need to review them first."),
      link("toast-exit", "已经支持恢复时，用短通知告知移除结果和撤销入口。", "For reversible actions, announce the result and point to Undo in a notification."),
    ],
  },
  "animated-number": {
    scenarios: [
      copy("桌面端 SaaS 数据看板的营收、活跃用户等指标卡，切换时间范围后数字从旧值补间到新值，帮助分析师观察指标变化的方向。", "On a desktop SaaS dashboard, tween revenue and active user metrics from the old value to the new one after changing the date range so analysts can follow the direction of change."),
      copy("移动端记账 App 或 H5 电商结账页的订单合计，增减数量后总价连续变化，实际结算仍按真实金额计算，避免动画数字影响下单结果。", "In a mobile bookkeeping app or H5 checkout, animate the order total as quantities change while checkout always uses the real amount, keeping display motion separate from the charge."),
      copy("平板端健身应用的训练报告页，做完一组动作后消耗热量从旧数平滑补间到新数，学员能看清这次训练累计了多少。", "On a tablet fitness app's workout report, tween the burned calories from the previous total to the new one after a set so trainees can watch the session add up."),
      copy("桌面端能耗监测应用的实时功率看板，遥测刷新时数值从旧读数补间到新读数，运行人员能顺着变化方向判断负载。", "In a desktop energy monitoring app, count the live power reading from its old value to the new one when telemetry refreshes so operators can follow the direction of load changes."),
      copy("微信小程序公益筹款页的筹款总额，收到一笔捐赠后从旧金额补间到新金额，让捐赠人看到目标向前推进。", "In a WeChat mini program for a charity fundraiser, tween the total from the old amount to the new one after a donation arrives so supporters see progress toward the goal."),
    ],
    limit: copy("核对发票时需要立刻看到准确金额，直接显示最终值更合适。", "Show final amounts immediately when people are reconciling invoices."),
    param: "duration",
    tip: copy("缩短时长，让读数在下一次刷新前更快追上目标。", "Shorten the tween so the display catches up before the next refresh."),
    notes: [
      copy("传入目标数值，按产品要求设置小数位、分隔符和货币单位。计算始终使用真实金额。", "Supply the target and choose precision, separators, and currency for your product. Use the actual amount for calculations."),
      copy("途中更新从当前显示值继续。只播报最终结果，卸载时取消动画帧。", "Retarget from the displayed value. Announce only the result and cancel pending frames on unmount."),
    ],
    related: [
      link("digit-roller", "记分牌需要看到每一位转动时，可以换成独立滚轴。", "Use separate reels to show each scoreboard digit turning."),
      link("drag-stepper", "想让用户直接改数量时，把读数换成可拖动的加减控件。", "Let users drag the number to change a quantity."),
    ],
  },
  "skeleton-shimmer": {
    scenarios: [
      copy("桌面端 SaaS 后台的订单列表或数据表格首屏加载，先用与真实行同尺寸的占位块撑住布局，高光带扫过时用户能预期内容即将出现，数据返回后原位替换。", "On a desktop SaaS order list or data table, reserve each row with exact-size placeholder blocks while data loads and let a sheen sweep across to signal content is coming before swapping in the real rows."),
      copy("移动端 H5 新闻资讯或电商订单页的首次加载，头像、标题和价格各自用同尺寸骨架占位，减少内容突然跳出造成的跳动，浅色和深色界面分别匹配对应透明度。", "Use it for first loads in a mobile H5 news feed or e-commerce order page, outlining the avatar, title, and price with matching skeleton boxes to reduce layout shifts in both light and dark themes."),
      copy("桌面端管理后台的跨境电商商品审核列表首次加载，用与缩略图和标题同尺寸的骨架块占住每一行，开启整卡扫光后一道高光连续掠过所有占位，审核员能看出页面仍在加载。", "In a desktop admin console, a cross-border e-commerce product review list holds each row with thumbnail- and title-sized skeleton blocks on first load, and the continuous sweep carries one highlight across all placeholders so reviewers can tell the page is still loading."),
      copy("平板端 H5 在线图书馆的借阅记录页首次打开，封面和书名用深色主题的占位块撑住列表，逐块延迟让高光依次扫过，读者不会在等待时看到内容突然跳动。", "On a tablet H5 library borrowing history page, cover and title skeletons match the final row sizes in the dark theme while a staggered shimmer moves from block to block, keeping the page steady while records load."),
      copy("桌面端 RSS 阅读器应用刷新订阅源时，右侧文章列表在请求期间显示与最终排版同尺寸的骨架，数据返回后整体卸载骨架并换成文章，减少切换订阅源时的闪烁。", "In a desktop RSS reader app, refreshing a feed shows skeletons that match the final article layout while the request runs, then removes them all at once when the articles arrive to reduce flicker when switching feeds."),
    ],
    limit: copy("请求失败时展示错误和重试入口，持续扫光会让人误以为仍在加载。", "Offer an error and retry action on failure. An endless shimmer suggests loading is still in progress."),
    param: "duration",
    tip: copy("拉长周期，观察高光扫过同一占位块的速度变慢。", "Increase the duration to slow the highlight across a placeholder."),
    notes: [
      copy("按真实内容设置占位尺寸，让宿主用加载状态控制挂载，数据到达就替换骨架。", "Match the final dimensions. Mount placeholders during loading and replace them when data arrives."),
      copy("向读屏提供一个加载状态，隐藏装饰块。减少动态效果时只保留静态占位。", "Expose one loading status to screen readers and hide decorative blocks. Keep placeholders still for reduced motion."),
    ],
    related: [
      link("stagger-list", "数据就绪后，按行展示刚加载的内容。", "Introduce newly loaded content one row at a time."),
      link("submit-button", "只需反馈一次保存进度时，把状态放在提交按钮上。", "Keep progress on the button for a single save request."),
    ],
  },
  "stagger-list": {
    scenarios: [
      copy("桌面端 SaaS 项目管理或 CRM 的搜索结果列表，首次出现时每行向上浮现，相邻两行相隔 30ms，第八项之后不再继续增加延迟，长列表也能很快读完。", "On a desktop SaaS project management or CRM search result list, fade rows upward 30ms apart on first appearance and cap the delay after the eighth item so long lists stay quick to scan."),
      copy("移动端 H5 社交动态或团队消息列表追加新内容时，只让新加入的行按顺序错落入场，旧消息保持原位不重播，帮助用户保留当前阅读位置。", "When new posts or team messages append to a mobile H5 feed, animate only the newly added rows in order and leave existing ones still so readers keep their place."),
      copy("平板端 H5 餐厅后厨的备餐任务板首次载入当日订单，每张订单卡片按顺序向上浮现并在固定条数后停止增加延迟，厨师打开页面就能快速扫到队列开头。", "On a tablet H5 restaurant kitchen prep board, today's order cards rise into view in sequence at load, with the entrance delay capped after a fixed number of rows so cooks can scan the queue quickly."),
      copy("桌面端下载管理器应用的已完成列表，新完成的两条任务依次入场，已经在列表里的旧任务保持不动，用户核对刚下载的文件时不会被整页重播打断。", "In a desktop download manager app, newly finished items enter the completed list in order while older entries stay still, so checking recent downloads does not trigger a full-list replay."),
      copy("触屏一体机商场会员积分查询终端的积分明细首次展示，最近五笔记录错落出现且延迟封顶，排队顾客能马上看到最新的积分变化。", "On a touchscreen kiosk for a shopping mall loyalty program, the latest five points records appear one after another with the delay capped, so waiting shoppers can see the newest activity right away."),
    ],
    limit: copy("长列表逐行等待会拖慢浏览，限制最大延迟或直接显示后续行。", "Cap delays or reveal later rows immediately in long lists."),
    param: "stagger",
    tip: copy("拉大间隔，比较第一行和最后一行的启动时间。", "Increase the gap to separate the first and last entrances."),
    notes: [
      copy("给每行稳定的 ID。追加时只给新 ID 排序，改标题或重排不要重播旧行。", "Give rows stable IDs. Assign entrance order only to new IDs so edits and reordering leave old rows still."),
      copy("每行结束或取消时清除动画和延迟。减少动态效果时立即显示所有行。", "Clear each row’s animation and delay on completion or cancellation. Show all rows immediately for reduced motion."),
    ],
    related: [
      link("staggered-text", "只有一行标题时，可以按字或词安排节奏。", "Pace a single heading by letter or word."),
      link("skeleton-shimmer", "仍在等待结果时，先占住列表空间以免跳动。", "Hold the list’s space while the results are still loading."),
    ],
  },
  "toast-exit": {
    scenarios: [
      copy("桌面端在线文档或 SaaS 编辑器保存成功后，右下角弹出短提示并自动退场，用户把鼠标停在提示上阅读时会暂停倒计时，移开后继续。", "After a save succeeds in a desktop online editor or SaaS tool, show a short-lived notice in the lower-right corner that pauses its timer while hovered and resumes when the pointer leaves."),
      copy("移动端 H5 结账页或表单提交后，用右下角浮层确认结果并最多同时堆叠三条固定槽位，用户点按关闭后立即退出，不挤动页面上的其他控件。", "Use bottom-right notices in a mobile H5 checkout or form to confirm results, stacking up to three in fixed slots and dismissing immediately on tap without pushing other controls around."),
      copy("桌面端笔记应用的导出任务完成后，右下角滑出短通知，鼠标悬停或键盘聚焦时暂停倒计时，用户读完再让它自动退场，适合批量导出时确认结果。", "In a desktop notes app, a completed export slides a short notice into the lower-right corner and pauses its countdown on pointer hover or keyboard focus, letting users read the result before it exits."),
      copy("桌面端管理后台的财务对账页，连续三次批量确认分别提示已保存、已跳过和已取消，三条通知占据固定槽位并可逐条点击关闭，不会遮住对账表格的关键列。", "In a desktop admin console for finance reconciliation, three consecutive batch confirmations report Saved, Skipped, and Canceled in fixed slots, and each notice can be closed so key table columns stay visible."),
      copy("平板端 H5 健身工作室的课程预约页，提交约课后右下角浮出确认通知，手指点按关闭按钮立即退出，新的提示不会把底部按钮顶开。", "On a tablet H5 fitness studio booking page, a confirmation notice slides into the lower-right corner after a class is reserved, and tapping its close button dismisses it without shifting the buttons beneath."),
    ],
    limit: copy("必须处理的错误应留在对应字段旁，避免随通知消失。", "Keep errors that require action beside the affected field."),
    param: "travel",
    tip: copy("调小位移，比较通知进出时占用的横向空间。", "Reduce travel to keep the notice closer to its resting position."),
    notes: [
      copy("传入消息和结果类型，自动到期与手动关闭共用退场逻辑，避免重复移除。", "Supply the message and outcome. Route timeout and manual dismissal through the same exit to avoid removing a notice twice."),
      copy("悬停或焦点进入时暂停计时，离开后继续。退场结束再移除节点并清理定时器。", "Pause the timer on hover or focus and resume with the remaining time. Remove the node and clear timers after exit."),
    ],
    related: [
      link("submit-button", "操作还在执行时，用按钮显示加载和结果。", "Show progress and the final outcome on the initiating button."),
      link("modal-entrance", "需要用户回应时，用对话框保留操作选项。", "Keep choices available in a dialog when a response is required."),
    ],
  },
  "nav-indicator": {
    scenarios: [
      copy("桌面端 SaaS 数据分析或财务后台的周视图、月视图切换标签，选中后滑动短线停在当前面板上方；开启墨滴后还能横向拖动预览落点再松手切换。", "In a desktop SaaS analytics or finance dashboard, slide the indicator under the active week or month tab; with ink drops enabled, drag across tabs to preview a view before releasing."),
      copy("移动端 H5 内容社区的文章、视频与短动态分类栏，点按切换时指示条跟随标签宽度，连续切换会从当前位置拉长再收拢，适合窄屏分区导航。", "Use it for article, video, and short post categories in a mobile H5 community, with the bar tracking tab width and stretching between quick switches before settling."),
      copy("桌面端播客应用的单集、节目与主播分段标签，用方向键切换时指示条滑到当前项，键盘用户也能看清焦点落在哪一栏，适合整理收听列表。", "In a desktop podcast app, the Episodes, Shows, and Hosts segmented tabs slide the indicator to the active item when switched with arrow keys, so keyboard users can track their place while organizing a listening list."),
      copy("平板端 H5 在线课程应用的目录、笔记与问答标签，手指点按切换时指示条按标签实际宽度对齐，横竖屏旋转后会重新测量，不会错位到相邻栏目。", "On a tablet H5 course app, the Outline, Notes, and Q&A tabs align the indicator to each tab's measured width on tap and remeasure after rotation so it never drifts under a neighboring tab."),
      copy("触屏一体机银行网点的产品介绍屏，存款、理财与贷款分类标签用点按切换，指示条跟随标签宽度平滑移到新位置，方便顾客逐项查看产品说明。", "On a touchscreen kiosk in a bank branch, the Savings, Wealth, and Loans tabs move a width-matched indicator to the tapped category, helping visitors review each product sheet one at a time."),
    ],
    limit: copy("多行标签之间的横向滑动容易指错位置，换行时改用静态选中样式。", "Use a static selection style when tabs wrap across rows."),
    param: "duration",
    tip: copy("拉长时长再连续切换，观察指示条如何转向新目标。", "Increase the duration and switch quickly to see the indicator redirect."),
    notes: [
      copy("传入稳定的标签 ID 和名称，选中回调同步面板。保留方向键导航和焦点样式。", "Supply stable tab IDs and names. Update the panel on selection and keep arrow navigation and visible focus."),
      copy("字体加载或容器变宽后重新测量标签位置和宽度。连续切换以最后一项为准。", "Remeasure positions and widths after fonts load or the container resizes. Follow the latest selection."),
    ],
    related: [
      link("dock-magnification", "工具栏以图标为主时，可以放大指针附近的几个入口。", "Enlarge nearby targets in an icon toolbar."),
      link("auto-hide-nav", "阅读页需要腾出空间时，可以让整条导航随滚动收起。", "Reclaim reading space by hiding the entire bar on scroll."),
    ],
  },
  "modal-entrance": {
    scenarios: [
      copy("桌面端 SaaS 设置页编辑昵称或确认订单的弹窗，打开时遮罩淡入、面板略微上移，焦点立即进入并可 Tab 循环，按 Esc 或点遮罩关闭后回到触发按钮。", "On a desktop SaaS settings or order confirmation dialog, fade in the scrim, lift the panel into place, trap focus immediately, and return focus to the trigger on Escape or scrim click."),
      copy("移动端 H5 电商结算前的地址核对或优惠说明弹窗，关闭动画比打开更短，减少打断感，弹层只在当前页面区域覆盖并由宿主提供标题与关闭回调。", "Use it for a mobile H5 checkout address check or offer details dialog, keeping close faster than open to reduce interruption while the host supplies the title and close handler."),
      copy("桌面端密码管理器应用的删除保险库确认框，打开时遮罩淡入、面板上移，焦点立刻进入并限制在取消和删除两个按钮之间，按 Esc 关闭后回到原按钮。", "In a desktop password manager app, the delete-vault confirmation fades in the scrim and lifts the panel, traps focus between Cancel and Delete, and returns focus to the original button on Escape."),
      copy("平板端 H5 远程问诊页的取消预约弹窗，点按后遮罩淡入、面板轻微上移，用户可点关闭按钮或遮罩退出，关闭后焦点回到预约卡片，避免误触直接取消。", "On a tablet H5 telehealth page, a cancel-appointment dialog fades in its scrim and lifts the panel. The user can dismiss it with the close button or scrim, and focus returns to the booking card."),
      copy("小程序会员储值页的充值协议说明弹窗，点按协议链接打开后遮罩渐显、内容面板轻抬，页面提供标题和关闭回调，用户读完后关闭即可回到充值选项。", "In a mini program membership top-up page, tapping the agreement link opens a dialog whose scrim fades in and panel lifts. The page supplies the title and close callback, and closing returns users to the top-up choices."),
    ],
    limit: copy("复杂的多步任务放在独立页面更方便返回和保存进度。", "Use a separate page for multistep work that needs history and saved progress."),
    param: "offset",
    tip: copy("减小偏移，面板会更靠近最终位置开始淡入。", "Reduce the offset to start the fade closer to the final position."),
    notes: [
      copy("演示只覆盖预览区。实际弹层由宿主决定挂载位置，提供标题、打开状态和关闭回调。", "The demo covers only the preview. Choose the host layer and supply a title, open state, and close callback."),
      copy("打开即移入焦点，Tab 和 Shift+Tab 在弹窗内循环。按 Esc 关闭后把焦点还给触发按钮。", "Move focus inside on open and cycle Tab and Shift+Tab within the dialog. On Escape, close and restore focus to the trigger."),
      copy("快速重开时取消上次的关闭计时，避免旧事件卸载新弹窗。", "Cancel pending close timers on reopen so a late event cannot remove the new dialog."),
    ],
    related: [
      link("hold-to-delete", "只需防止误触时，长按可以给用户留出松手取消的时间。", "Use a hold to let people cancel an accidental press by releasing it."),
      link("toast-exit", "只告知结果时，用短通知就能保留当前焦点。", "Announce a result without taking focus away."),
    ],
  },
  "theme-reveal": {
    scenarios: [
      copy("桌面端设计博客或作品集网站的深浅主题切换，点击切换按钮后新配色从指针位置以圆形向外铺满页面，旧主题在圆外保持静止，变化起点清楚可见。", "On a desktop design blog or portfolio site, grow the new light or dark palette in a circle from the toggle's pointer position so the old theme stays still outside and the change has a clear origin."),
      copy("移动端 H5 阅读应用或品牌活动页的外观切换，点按太阳或月亮按钮时从指尖展开新主题；设计工具也可只在一个预览舞台内切换明暗，不写回整站。", "Use it for appearance switching in a mobile H5 reading app or campaign page, expanding the new theme from the tap point; a design tool can also toggle only one preview stage without changing the whole site."),
      copy("桌面网页端开源项目的文档站，读者点击右上角的深浅主题切换按钮，新配色从按钮位置向外圆形展开，旧主题在圆外保持清晰，切换过程有明确起点。", "On a desktop web docs site for an open-source project, clicking the light or dark toggle grows the new palette in a circle from the button while the old theme stays visible outside the circle."),
      copy("平板端 H5 数字博物馆的展签阅读页，观众点按夜间参观按钮，深色配色从指尖铺开，展品图与说明文字同步进入夜间主题，适合在展厅暗光下继续阅读。", "On a tablet H5 digital museum guide, tapping Night Visit expands the dark palette from the finger so exhibit images and captions switch together for reading in a dim gallery."),
      copy("嵌入式页面：连锁酒店嵌入品牌官网的房型报价页，访客点按月亮按钮后深色配色从按钮位置圆形铺开，报价表单与标题一起切换，旧主题在圆外保持到过渡结束。", "On an embedded hotel rate page in a brand website, tapping the moon button expands the dark palette in a circle from the button, switching the rate form and heading together while the old theme stays outside the circle."),
    ],
    limit: copy("频繁切换做颜色对比时，直接换色更便于观察细节。", "Switch instantly for frequent side-by-side color checks."),
    param: "duration",
    tip: copy("调长时长，在支持 View Transitions 的浏览器里观察圆形边缘。", "Extend the duration and follow the circular edge in a browser with View Transitions."),
    notes: [
      copy("由宿主统一写入主题状态。连续激活先跳过旧过渡，避免旧回调覆盖最新选择。", "Let the host own theme updates. Skip an earlier transition on repeated activation so late callbacks cannot override the latest choice."),
      copy("没有 View Transitions 时按设置淡入或直接换色。减少动态效果时跳过两种过渡。", "Without View Transitions, use the optional fade or switch instantly. Skip both transitions for reduced motion."),
    ],
    related: [
      link("jelly-toggle", "只需要显示深浅选项时，用开关保留明确的两种状态。", "Use a switch to show the selected theme without a page transition."),
      link("modal-entrance", "只想突出局部内容时，可以让面板和遮罩一起淡入。", "Fade in a panel and scrim to draw attention to a smaller area."),
    ],
  },
  "tilt-card": {
    scenarios: [
      copy("桌面端潮玩、游戏周边或数码产品电商的商品卡片，把名称和价格放在前景、产品图放在底层，鼠标倾斜时能看出两层之间的纵深。", "On desktop e-commerce cards for collectibles, games, or electronics, float the name and price above the product image so tilt reveals the distance between layers."),
      copy("桌面端设计作品集或平板外接鼠标浏览的房产展示页，用倾斜封面突出项目标题或户型标签，返回静止后仍保持清晰的阅读对比度。", "Use it for portfolio covers on desktop or property listings viewed on a tablet with a mouse, keeping the title or floor-plan badge legible when the card returns to rest."),
      copy("桌面端网页的精品咖啡豆商店里，商品卡片把豆种与价格放在前景，咖啡豆包装图放在底层，鼠标倾斜卡片时能看出两层之间的距离。", "On a desktop web specialty coffee shop, lift the roast name and price above the bag photo on product cards so the pointer tilt shows the distance between layers."),
      copy("桌面端卡牌收藏管理应用的卡册页，鼠标移过每张卡牌时封面与稀有度标签产生相对位移，帮助玩家在整理卡组时快速看清卡牌信息。", "In a desktop trading card collection app, move the card frame and rarity label at different depths on tilt so players can read binder entries while organizing decks."),
      copy("平板连接触控板浏览民宿预订页时，房型卡片上的价格和床型标签位于前景，室内照片位于底层，光标倾斜卡片能突出房型差异。", "On a tablet with a trackpad viewing a bed and breakfast booking page, put the price and bed type above the room photo so tilt separates the room details from the image."),
    ],
    limit: copy("阅读长段文字时透视会影响辨认，保持卡面平直更稳妥。", "Keep longer passages flat so perspective does not distort the text."),
    param: "depth",
    tip: copy("提高前景深度，比较同一倾角下两层的相对位移。", "Increase depth and compare the layers at the same angle."),
    notes: [
      copy("在外层设置透视，分开背景和前景。把链接放在可聚焦的交互层，装饰层忽略点击。", "Set perspective on the wrapper and separate the background and foreground. Keep links focusable and let clicks pass through decoration."),
      copy("触屏允许纵向滚动，取消触摸、指针离开或失焦后恢复正面。", "Allow vertical scrolling on touch and reset on cancellation, pointer exit, or blur."),
    ],
    related: [
      link("spotlight-card", "希望保留平面布局时，可以只让光斑移动。", "Move just a highlight to keep the layout flat."),
      link("scroll-parallax", "想在没有鼠标时展示纵深，可以用滚动驱动多层位移。", "Show depth without a mouse by moving layers on scroll."),
    ],
  },
  "dock-magnification": {
    scenarios: [
      copy("桌面端在线绘图工具或设计软件的底部工具栏，放大指针附近的画笔和形状图标，帮助用户在一排相似工具中快速定位目标。", "In the bottom toolbar of a desktop drawing tool or design app, magnify nearby brush and shape icons so people can pick the right tool from a row of similar choices."),
      copy("桌面端效率应用的图标启动栏或浏览器新标签页快捷入口，图标越多越依赖邻近放大来扫视，底部对齐并预留向上放大的空间。", "Use it for an app launcher in a desktop productivity tool or a browser start page with many shortcuts, anchored to the bottom with room above for icons to grow."),
      copy("桌面端网页版电子表格应用的底部格式工具栏，鼠标移过对齐、边框和填充图标时邻近图标依次放大并向两侧让位，帮助用户在一排相似按钮中找准格式工具。", "In the bottom formatting toolbar of a desktop web spreadsheet, magnify alignment, border, and fill icons as the pointer passes so users can pick the right format control among similar buttons."),
      copy("桌面端三维建模应用的视图工具栏，鼠标滑过一排视角切换图标时它们从底部放大并推开邻近按钮，方便设计师快速切到前视图或等轴测视图。", "In a desktop 3D modeling app view toolbar, icons grow from their bottom edge and nudge neighbors aside as the pointer sweeps across, helping designers switch to front or isometric views."),
      copy("桌面端网页视频剪辑器的底部工具栏，轨道、剪刀和预览图标随指针经过放大，剪辑师不用停下手中的鼠标就能定位下一项操作。", "In the bottom toolbar of a desktop web video editor, track, cut, and preview icons magnify as the pointer passes so editors can find the next tool without stopping."),
    ],
    limit: copy("窄屏放不下最大图标时，改用固定大小并留足点按空间。", "Use fixed sizes and ample tap targets if the largest icons do not fit a narrow screen."),
    param: "radius",
    tip: copy("扩大半径，观察中心图标两侧有多少邻居跟着放大。", "Increase the radius to bring more neighbors into the effect."),
    notes: [
      copy("为每个图标提供可读名称和选择回调。固定底边，给上方预留放大的空间。", "Give each icon an accessible name and a selection handler. Anchor the bottom edge and reserve room above."),
      copy("保留独立按钮和键盘焦点，检查放大后相邻按钮仍能点击。", "Keep individual buttons keyboard accessible and test that neighboring buttons remain clickable at full size."),
    ],
    related: [
      link("nav-indicator", "文字导航需要标明当前页签时，试试滑动短线。", "Mark the active text tab with a sliding underline."),
      link("magnetic-button", "突出一个主要操作时，只让这个按钮靠近指针。", "Pull one primary action toward the pointer without moving its neighbors."),
    ],
  },
  "text-scramble": {
    scenarios: [
      copy("桌面端网络安全、开发者工具或新功能发布页的片头短标题，先用临时符号闪烁，再还原出产品名，适合科技感的开场。", "On a desktop cybersecurity, developer tool, or feature launch page, flicker through temporary symbols before resolving the product name for a technical opener."),
      copy("移动端 H5 游戏活动或互动展馆页的章节标题，进入时解码出主题词，屏幕阅读器只读最终原文，避免读出临时字符。", "Use it for chapter titles in a mobile H5 game event or interactive exhibition, decoding the theme word on entry while screen readers receive only the final copy."),
      copy("桌面端音频制作应用的启动画面，载入音色库时用跳动字符解码出软件版本名，临时符号不会撑宽标题。", "In a desktop audio production app, decode the version name from flickering characters during splash loading so the temporary symbols never widen the title."),
      copy("科技馆触摸屏查询机的展项入口，访客点按标题即可重播乱码还原过程，展项名称从左向右逐渐清晰。", "On a science museum touchscreen kiosk, let visitors tap the exhibit title to replay the scramble and watch the exhibit name resolve from left to right."),
      copy("平板端网络安全培训课件的章节封面，讲师点按重播后标题由乱码还原成原文，屏幕阅读器只读最终文字。", "In a tablet security training course, replay the chapter title as random characters on the presenter's tap while screen readers receive only the final line."),
    ],
    limit: copy("验证码和报错信息需要准确抄读，直接展示原文。", "Show verification codes and errors in full so they can be copied accurately."),
    param: "density",
    tip: copy("调低占比，观察还原前有多少原字符已经可读。", "Lower the density to leave more original characters readable from the start."),
    notes: [
      copy("传入原文，按完整字形处理组合字符。读屏只获取原文，隐藏临时字符。", "Supply the original string and keep combined graphemes together. Hide substitutions from screen readers and expose the original once."),
      copy("重播前和卸载时取消旧动画帧。减少动态效果时立即显示原文。", "Cancel old frames on replay and unmount. Show the original immediately for reduced motion."),
    ],
    related: [
      link("staggered-text", "不希望出现临时乱码时，可以按顺序淡入原字。", "Fade in the original letters in order without substitutions."),
      link("digit-roller", "内容主要是数字时，用滚轴展示每一位的变化。", "Use reels to show individual changes in a numeric readout."),
    ],
  },
  "like-burst": {
    scenarios: [
      copy("移动端摄影社区或生活方式 App 的 H5 信息流，用户点按点赞时爱心与粒子在图标周围散开，计数同时更新，视线不必离开当前帖子。", "In a mobile H5 feed for a photo community or lifestyle app, react to a tap with a heart and particle burst around the icon while the count updates without pulling attention away."),
      copy("桌面端插画作品集或内容社区的收藏按钮，鼠标点击后播放一次短促爆发作为确认，失败时由宿主恢复原来的收藏状态和数量。", "On a desktop illustration gallery or content community, play one short burst after a mouse click confirms a save, with the host restoring state and count if the request fails."),
      copy("平板端博物馆导览应用的展品详情页，观众点按爱心时会有一圈粒子散开并同时更新点赞数，方便为喜欢的展品留下反馈。", "In a tablet museum guide app, tapping the heart on an exhibit page sends particles outward while the count updates, letting visitors leave quick feedback on works they enjoy."),
      copy("美食推荐小程序的菜品卡片上，用户点按点赞后爱心收缩再弹起，长短粒子沿图标周围散开，计数同步变化，点击第二次则取消点赞。", "On a dish card in a food recommendation mini program, a tap contracts and releases the heart with particles fanning out and the count changing in sync, and a second tap removes the like."),
      copy("桌面端播客客户端的单集播放页，点击“喜欢”会播放一次短促的粒子爆发并更新计数，听众不用离开当前播放界面就能收藏这期节目。", "In a desktop podcast client, clicking Like on an episode plays one short particle burst and updates the count so listeners can save the show without leaving now playing."),
    ],
    limit: copy("需要连续快速操作的管理列表里，保留静态选中标记更清楚。", "Use a static selection mark for rapid bulk actions in management lists."),
    param: "count",
    tip: copy("增加粒子数，观察同一半径下轨迹之间的间隔。", "Add particles to narrow the gaps between paths at the same radius."),
    notes: [
      copy("由宿主保存点赞状态并处理请求，失败时回滚选中状态和计数。", "Let the host store the like and handle the request. Restore the state and count on failure."),
      copy("只在点赞时播放一次，取消时清理粒子。保留按钮的 aria-pressed，减少动态效果时只更新状态。", "Burst once on like and clear particles on unlike. Keep aria-pressed accurate and update state alone for reduced motion."),
    ],
    related: [
      link("jelly-toggle", "长期偏好需要随时看清状态时，用开关显示选择。", "Show a lasting preference with a switch."),
      link("animated-number", "重点是累计点赞数时，让数字平滑更新。", "Animate the total when the changing like count matters most."),
    ],
  },
  "swipe-stack": {
    scenarios: [
      copy("移动端 H5 招聘候选人推荐或交友应用的卡片流，手指拖动时卡片跟手旋转，拖过距离阈值或快速甩动才翻到下一张，松手不够则平稳归位。", "In a mobile H5 recruiting or dating card stack, rotate each card with the finger and advance only after the distance threshold or a quick flick, otherwise settling it back into place."),
      copy("平板端相册预览或桌面端创意作品集，拖动当前卡片查看下一张的边缘与叠放关系，适合逐张筛选照片或作品，不把下一张完全遮住。", "Use it in a tablet album preview or desktop creative portfolio, exposing the next card's edge as you drag so people can browse photos or projects one at a time without hiding what follows."),
      copy("触屏一体机汽车展厅的车型推荐屏，参观者左右拖动卡片比较不同配置，拖过阈值或快速甩动才切到下一款，松手不够则回到原位，适合展台排队时快速浏览。", "On a touchscreen kiosk at a car showroom, visitors drag recommendation cards left and right to compare trims, and a card advances only past the drag threshold or a quick flick before settling back otherwise."),
      copy("平板端 H5 在线题库的错题复习卡，学生拖动当前题目卡片查看下一题，也可点按上一题和下一题按钮，不方便拖动时仍能完成复习。", "On a tablet H5 review deck for wrong answers, students drag a card to move to the next question or tap the Previous and Next buttons when dragging is not convenient."),
      copy("桌面端背单词应用的单词复习卡片堆，学习者用鼠标拖动当前卡片翻到下一词，方向键也能切换，按 Esc 可取消当前拖动并留在原词。", "In a desktop vocabulary app, learners drag the top review card to move to the next word, switch with arrow keys, and press Escape to cancel an active drag and stay on the current word."),
    ],
    limit: copy("需要并排比较时，网格比互相遮盖的卡片更方便。", "Use a grid to compare several items side by side."),
    param: "angle",
    tip: copy("增加角度，横拖同样距离时卡面转得更多。", "Increase the angle for more rotation over the same horizontal drag."),
    notes: [
      copy("提供卡片内容并在切换回调中同步索引。拖够距离或同向快速甩动才换卡，否则归位。", "Supply cards and sync the index on change. Advance on a long drag or fast flick in the drag direction. Otherwise, snap back."),
      copy("保留纵向滚动、左右方向键和 Esc 取消。为无法拖动的用户提供切换按钮。", "Keep vertical scrolling, arrow keys, and Escape cancellation. Provide buttons for people who cannot drag."),
    ],
    related: [
      link("scroll-card-stack", "想让读者按顺序往下看时，用滚动逐张叠放。", "Stack cards as readers scroll through an ordered sequence."),
      link("tilt-card", "只想查看一张卡片的层次时，可以倾斜卡面而不换卡。", "Tilt one card to explore its depth without changing the selection."),
    ],
  },
  "scroll-card-stack": {
    scenarios: [
      copy("桌面端在线课程或 SaaS 产品上新页的分步功能讲解，每张卡片展示一个步骤，下一张滚动上来时盖住上一张，同时露出上沿提示还有前文。", "On a desktop course or SaaS product launch page, stack one feature card per step so the next card covers the previous one while a sliver of the top edge hints at earlier steps."),
      copy("移动端 H5 设计作品集或活动议程页的案例卡片，按阅读顺序逐张层叠，上一张的上沿保留一条可见边，方便访客回滚复看。", "Use it for case studies in a mobile H5 design portfolio or event agenda, stacking cards in reading order and leaving the previous card's top edge visible for scrolling back."),
      copy("平板端少儿编程机构的课程体系页，家长逐张滑动查看入门、进阶和竞赛三个阶段的卡片，下一张盖住上一张时仍能看到上沿。", "On the course page of a kids' coding school viewed on a tablet, parents scroll through cards for the beginner, intermediate, and competition stages while each new card covers the last and leaves its top edge showing."),
      copy("家居卖场的触屏服务屏，顾客按顺序滑动查看上门测量、送货和安装三张流程卡片，后一张叠上来时前一张露出上沿。", "On a touchscreen service kiosk in a furniture store, customers scroll through three cards for measuring, delivery, and installation while each new card stacks over the previous one and leaves its top edge visible."),
      copy("桌面客户端设计软件的版本更新页，用户往下查看三项新功能卡片时，后一张依次盖住前一张并保留上沿作为进度提示。", "In the release notes page of a desktop design app, users scroll through three new feature cards while each card stacks over the previous one and keeps its top edge as a progress cue."),
    ],
    limit: copy("卡片正文太长会被遮住，需要完整阅读时改为普通列表。", "Use a regular list for long descriptions that would be obscured by overlapping cards."),
    param: "gap",
    tip: copy("加大间距，观察后层露出的上沿和前层剩余高度。", "Increase the gap to expose more of each top edge and check the height left for content."),
    notes: [
      copy("按阅读顺序传入卡片，检查滚动区扣掉所有间距后仍能容纳最高的内容。", "Supply cards in reading order. Allow enough height for the tallest card after subtracting all gaps."),
      copy("反向滚动要逐层还原。减少动态效果时改用可滚动的有序列表。", "Unstack in reverse when scrolling back. Use a scrollable ordered list for reduced motion."),
    ],
    related: [
      link("swipe-stack", "需要主动挑选下一张时，改用横向滑卡。", "Let people choose when to advance with a horizontal swipe."),
      link("scroll-image-zoom", "只展示一张主图时，用缩放引导视线靠近主体。", "Zoom into a single hero image to focus on its subject."),
    ],
  },
  "scroll-parallax": {
    scenarios: [
      copy("桌面端文旅活动官网或游戏场景介绍页的分层风景插画，近景比远山移动得更快，滚动停止后由延迟调节让画面平稳停下。", "On a desktop tourism campaign or game world tour, move foreground layers faster than distant scenery and let the delayed settle bring the illustration to rest after scrolling stops."),
      copy("移动端 H5 智能硬件或消费电子新品页的产品首屏，把设备轮廓和背景分开移动，形成层次感，同时为底部留出画面避免露出空白。", "Use it on a mobile H5 smart hardware or electronics launch hero, separating the device from its backdrop for depth while leaving enough room at the bottom to avoid exposing blank space."),
      copy("平板端海洋馆的鲸鱼洄游科普页，游客下滑时前景鱼群比深海背景移动得更快，停止滑动后各层平稳收住。", "On an aquarium's whale migration explainer viewed on a tablet, the fish school in front moves faster than the deep-sea backdrop as visitors scroll, and all layers settle smoothly when scrolling stops."),
      copy("汽车展厅触屏导览机的品牌历史页，观众滑动查看经典车型时，老爷车和赛道背景按不同速度移动，形成前后层次。", "On a touchscreen history display in a car showroom, visitors scroll past classic models while the cars and racetrack background move at different speeds for depth."),
      copy("微信小程序户外帐篷品牌的新品页，露营者上滑查看产品细节时，帐篷前景与山谷背景分层错开移动。", "In the new product page of an outdoor tent brand's WeChat mini program, campers scroll up to inspect details while the tent in front and the valley backdrop move at different speeds."),
    ],
    limit: copy("图层带有必须对齐的标注时，保持同步移动，避免标错位置。", "Keep layers together when annotations must stay aligned."),
    param: "ratio",
    tip: copy("把速度比调到 1，观察各层同步移动，再逐步拉开差距。", "Set the ratio to 1 for matching speeds, then raise it to separate the layers."),
    notes: [
      copy("按从远到近的顺序传入图层，为上移预留画面，滚到底部检查有没有露白。", "Order layers from back to front. Extend the artwork below the frame and check for gaps at the end."),
      copy("停止滚动后观察跟随时间。卸载时取消动画帧，减少动态效果时保留静态构图。", "Check how long layers follow after scrolling stops. Cancel frames on unmount and keep the composition still for reduced motion."),
    ],
    related: [
      link("scroll-image-zoom", "没有分层素材时，单张图片也能随滚动放大。", "Zoom one image when separate layers are unavailable."),
      link("tilt-card", "希望鼠标直接控制视角时，用指针驱动卡面倾斜。", "Let the pointer control the viewing angle on a card."),
    ],
  },
  "scroll-image-zoom": {
    scenarios: [
      copy("桌面端摄影作品集或博物馆线上影展的图文长页，照片从小幅画面随滚动放大到全幅，起始比例和圆角决定展开的节奏。", "On a desktop photography portfolio or museum online exhibition, grow each photo from a small frame to full width as it scrolls, using the starting scale and corner radius to shape the reveal."),
      copy("移动端 H5 家居品牌或服装电商的新品画册，留白中的案例封面滚动后铺满容器，裁切焦点始终落在家具或服装主体上。", "Use it in a mobile H5 furniture or fashion lookbook, expanding a cover from a margin into a full-width image while keeping the cropping focal point on the product."),
      copy("平板端美食杂志的食谱长页，读者滚动时成品照从圆角小图放大到整幅，步骤文字留在图片外保持可读。", "On a tablet food magazine's recipe page, the finished dish grows from a small rounded photo to full width as readers scroll, with the steps kept outside the image for legibility."),
      copy("房地产展厅触屏的户型画册，访客滑动时样板间照片从小窗铺满整幅屏幕，裁切焦点始终落在客厅中央。", "On a touchscreen floor plan gallery in a real estate showroom, visitors scroll and the model home photo expands from a small window to full width while the crop stays centered on the living room."),
      copy("微信小程序文创商店的新品画册，消费者上滑时徽章细节照由小图展开为整幅，裁切焦点对准徽章纹样。", "In a museum gift shop's new arrivals lookbook on WeChat mini program, shoppers scroll up and a close-up badge photo grows from a small frame to full width with the crop centered on its pattern."),
    ],
    limit: copy("图片里有小字时，初始缩放会影响阅读，说明文字应放在图外。", "Small labels shrink with the image. Keep captions outside the zoom."),
    param: "start",
    tip: copy("调低起始比例，相同滚动距离内的放大幅度会更大。", "Lower the starting scale to zoom farther over the same scroll distance."),
    notes: [
      copy("先给图片预留尺寸和替代文本。按主体位置选择裁切焦点，检查起点和终点都看得到主体。", "Reserve image space and supply alt text. Set the crop around the subject and check both endpoints."),
      copy("反向滚动时同步还原圆角和大小。减少动态效果时直接显示最终尺寸。", "Restore size and corners on reverse scroll. Show the final size immediately for reduced motion."),
    ],
    related: [
      link("scroll-parallax", "画面能拆成远近景时，可以让各层按不同速度移动。", "Move foreground and background at different speeds when layers are available."),
      link("scroll-card-stack", "连续介绍多个案例时，用层叠卡片保留前后顺序。", "Stack multiple case studies to keep their sequence visible."),
    ],
  },
  "auto-hide-nav": {
    scenarios: [
      copy("桌面端 SaaS 文档或新闻长文阅读页，向下滚动时收起顶部导航腾出正文空间，向上滚动后重新显示，适合连续阅读多个章节。", "On a desktop SaaS docs site or long news article, hide the top navigation while scrolling down to free space for the text and bring it back on an upward scroll."),
      copy("移动端 H5 电商商品列表或旅行攻略页，向下浏览时收起筛选栏，向上回滚时重新显示筛选入口，方便随时修改条件。", "Use it on a mobile H5 shop listing or travel guide, hiding filter controls while scrolling down and bringing them back on an upward scroll so conditions are easy to revise."),
      copy("微信小程序户外俱乐部的装备百科页，会员向下翻阅时顶部分类栏收起，向上回滑时重新出现，方便随时切换类别。", "In the gear encyclopedia of an outdoor club's WeChat mini program, the category bar at the top hides as members scroll down and returns on an upward scroll so switching categories stays easy."),
      copy("平板端博物馆的藏品图录页，讲解员向下滑动查看长段说明时顶部筛选栏收起，回滑后重新显示。", "On a museum's collection catalog on a tablet, the filter bar at the top hides as docents scroll down through long descriptions and comes back on an upward scroll."),
      copy("桌面客户端阅读器内嵌的长文页，读者向下滚动时顶部导航收起腾出正文空间，向上滚动后导航重新出现。", "In the long-form reader embedded in a desktop reading app, the top navigation hides on downward scroll to free space for the text and returns when readers scroll up."),
    ],
    limit: copy("始终要看见保存按钮的编辑页更适合固定工具栏。", "Keep the toolbar visible in editors where Save must always be available."),
    param: "hideMs",
    tip: copy("延长收起时间，比较触发后顶栏离开视野的速度。", "Increase hide time to slow the bar’s exit after the threshold."),
    notes: [
      copy("传入导航和正文，监听实际滚动容器。反向滚动从转折点累计距离，触顶立即显示。", "Supply navigation and content. Track the real scroll container, measure from each direction change, and show the bar at the top."),
      copy("焦点进入导航时保持可见。开启减少动态效果时让导航常驻。", "Keep the bar visible while it contains focus and whenever reduced motion is enabled."),
    ],
    related: [
      link("nav-indicator", "只需突出当前页签时，让指示条移动，保留整条导航。", "Move the selection indicator while keeping every tab visible."),
      link("pull-to-refresh", "希望在列表顶部更新内容时，试试下拉松手刷新。", "Add a pull and release gesture to reload content at the top."),
    ],
  },
  "drag-stepper": {
    scenarios: [
      copy("移动端 H5 餐厅订座或酒店预订页的用餐人数、房间数选择，左右拖动一格预览松手后的数量，拖回中间就能放弃本次修改。", "In a mobile H5 restaurant or hotel booking page, drag one step to preview the party size or room count and slide back to the middle to keep the original value."),
      copy("桌面端或平板电商购物车与活动门票选购页的数量调整，鼠标或触屏短距离拖动即可加减，放在商品行旁能节省一排加减按钮。", "Use it beside an item row in a desktop or tablet cart or ticket picker, where a short mouse or touch drag adjusts quantity without taking space for separate plus and minus buttons."),
      copy("桌面端咖啡店收银应用的加料数量栏，用鼠标左右拖动数字预览杯数，松手最多提交一次，拖回中间则保留原数。", "In a desktop coffee shop POS app, drag the add-on count left or right with a mouse to preview the new quantity and commit it once on release, or slide back to the center to keep the original count."),
      copy("平板端健身房前台的团课名额调整，触屏横向拖动预订人数并回中可取消，纵向滑动仍能滚动名单。", "On a tablet gym front desk app, drag the party count for a group class to preview the new spots, slide back to cancel the change, and keep vertical swipes scrolling the roster."),
      copy("餐厅自助点餐机的套餐数量选择，触屏左右拖动预览增减，达到触发距离后松手生效，旁边的加减按钮仍可用于精确点按。", "On a restaurant self-order kiosk, drag the set meal count at checkout to preview one change and release at the tick to add it, with plus and minus buttons still available for precise taps."),
    ],
    limit: copy("大批量输入需要反复拖动，保留直接输入数量的入口。", "Offer numeric entry for large orders to avoid repeated drags."),
    param: "returnMs",
    tip: copy("延长回中时间，松手后观察手柄多久回到中央。", "Increase the return time to keep the handle moving longer after release."),
    notes: [
      copy("传入当前数量和变更回调。拖动只预览，达到触发距离后松手最多提交一次，结果限制在 0 到 99。", "Supply the quantity and change handler. Preview during drag and commit once on release past the threshold. Clamp the result to 0 through 99."),
      copy("保留加减按钮、方向键和上下限。Esc、失焦或指针取消时丢弃预览。", "Keep the buttons, arrow controls, and bounds. Discard the preview on Escape, blur, or pointer cancellation."),
    ],
    related: [
      link("animated-number", "数量由其他操作更新时，平滑显示新值即可。", "Tween the readout when another control supplies the quantity."),
      link("range-slider", "筛选需要同时指定上下限时，改用两个手柄。", "Choose two handles for filters with lower and upper bounds."),
    ],
  },
  "elastic-slider": {
    scenarios: [
      copy("移动端音乐或播客 App 的 H5 播放器音量条，手指拖到最大时轨道继续轻微伸长提示已经到顶，松手后读数仍限制在 0% 到 100%。", "In a mobile H5 player for music or podcasts, let the volume track stretch slightly past the end as a tactile signal while the committed value stays between 0% and 100%."),
      copy("桌面端视频播放器或照片编辑网页的亮度调节，鼠标拖到两端能通过回弹感知边界，也保留键盘操作适合长时间精细调整。", "Use it for brightness in a desktop video player or photo editor, where the pull and rebound signal the ends of the range and keyboard control helps with careful adjustment."),
      copy("平板端智能窗帘控制 H5 页面的开合比例滑块，手指拖到 100% 后轨道继续轻微伸长作为到顶提示，松手回弹，读数仍停在 100%。", "In a tablet H5 smart curtain control page, dragging the open ratio to 100% lets the track stretch slightly as an end signal, then spring back while the value stays at 100%."),
      copy("商场自助拍照机的触控屏上，屏幕亮度滑块拖过两端时轨道被拉长，松手后回落，顾客可以通过回弹确认已经调到最亮或最暗。", "On a mall photo booth touchscreen, the screen brightness slider stretches past either end and springs back on release, giving customers a clear signal at the brightest or dimmest setting."),
      copy("桌面端 3D 打印切片应用的风扇转速滑块，拖到上限会出现橡皮筋式伸展，松手恢复，数值保持在 0% 到 100% 之间。", "In a desktop 3D printing slicer app, the fan speed slider stretches like a rubber band when pulled past the top, then returns while the value stays between 0% and 100%."),
    ],
    limit: copy("需要准确输入小数时，百分比滑块不够精细，建议增加数值输入框。", "Add a numeric field when whole percentages lack precision."),
    param: "stretch",
    tip: copy("提高拉伸上限，把手柄拖过端点，比较轨道多伸出多少。", "Raise the stretch limit and drag past an endpoint to compare overhang."),
    notes: [
      copy("传入百分比和变更回调。越界只拉长轨道，松手提交值始终在 0% 到 100% 之间。", "Supply a percentage and change handler. Stretch only the track beyond the ends and commit a value between 0% and 100% on release."),
      copy("保留原生滑块、方向键和 Home、End。触摸时允许纵向滚动，取消时恢复原值。", "Keep the native range input, arrows, Home, and End. Allow vertical touch scrolling and restore the prior value on cancellation."),
    ],
    related: [
      link("range-slider", "需要选一个区间时，两个手柄能分别控制起点和终点。", "Set the start and end independently with two handles."),
      link("magnetic-knob", "音量按固定档位变化时，用刻度显示当前档。", "Show discrete volume settings with a marked dial."),
    ],
  },
  "pull-to-refresh": {
    scenarios: [
      copy("移动端 H5 收件箱、社交动态或新闻 App 的内嵌网页，列表在顶部时下拉查看新消息，未到阈值就松手则推回并取消这次刷新。", "In a mobile H5 inbox, social feed, or embedded news page, pull down at the top to check for new items; releasing before the threshold cancels and pushes the list back."),
      copy("平板端或移动端 H5 协作任务列表、股票自选观察页的顶部刷新入口，松手后只发起一次更新，完成时箭头变成对勾确认内容已更新。", "Use it at the top of a tablet or mobile H5 task list or stock watchlist, starting one refresh on release and showing a check mark when the new data is ready."),
      copy("微信小程序社区生鲜店的订单列表，顾客在顶部下拉查看最新配送状态，拉过阈值松手后才刷新一次，未到阈值松手则弹回。", "In the order list of a neighborhood grocery's WeChat mini program, customers pull down at the top to check the latest delivery status. Releasing past the threshold refreshes once, while an early release snaps back."),
      copy("商场触屏导览机的优惠券列表，顾客在顶部下拉获取刚发布的优惠，松手后只发起一次更新，完成后显示对勾。", "On a mall touchscreen kiosk's coupon list, shoppers pull down at the top to load newly published offers. Release starts a single refresh, and a check mark confirms the update."),
      copy("桌面端客服工作台内嵌的工单列表，客服在顶部用鼠标按住向下拖动刷新新工单，未达到距离松手会取消这次刷新。", "In the ticket list embedded in a desktop support console, agents press and drag downward at the top to refresh new tickets, and releasing before the threshold cancels the refresh."),
    ],
    limit: copy("页面已经有系统下拉刷新时，避免两个手势同时触发，保留刷新按钮即可。", "Use a refresh button when the browser already handles the same gesture."),
    param: "returnMs",
    tip: copy("调长复位时间，轻拉后松手，观察列表回到原位的速度。", "Increase return time and release a short pull to see the list settle more slowly."),
    notes: [
      copy("列表到顶才接管下拉，达到阈值后松手刷新。提前松手或取消时不发请求。", "Handle pulls only at the top. Refresh on release at the threshold or beyond. Skip the request on a short pull or cancellation."),
      copy("让 onRefresh 返回 Promise 并接收取消信号。刷新期间阻止重复请求，保留键盘可用的刷新按钮。", "Return a promise from onRefresh and honor its abort signal. Prevent concurrent requests and keep a keyboard-accessible refresh button."),
    ],
    related: [
      link("auto-hide-nav", "希望浏览时多显示几行内容，可以让顶栏随滚动收起。", "Hide the header during scrolling to make room for more rows."),
      link("skeleton-shimmer", "首次加载还没有内容时，用骨架块预留空间。", "Reserve space with placeholders on the first load."),
    ],
  },
  "magnetic-knob": {
    scenarios: [
      copy("桌面端音频插件网页界面或硬件设备的增益配置页，旋钮拖动时指针跟手并预览最近档位，松手吸附后消除停在两档之间的不确定。", "In a desktop audio plug-in page or hardware gain configurator, let the dial follow the pointer while previewing the nearest step, then snap on release so the chosen level is unambiguous."),
      copy("移动端或平板智能家居 H5 控制面板的风速与亮度档位旋钮，触屏拖动后用吸附确认档位，数字预览让用户看到离最高档还有多远。", "Use it for fan speed or brightness steps in a mobile or tablet smart home H5 panel, where touch drag previews a level and release snaps to a clear value."),
      copy("桌面端吉他效果器软件的失真度旋钮，拖动时指针跟随并预览最近档位，松手后吸附到该档，帮助乐手快速复现满意的音色。", "In a desktop guitar amp simulation app, the distortion dial follows the pointer while previewing the nearest step, then snaps on release so guitarists can recall a tone reliably."),
      copy("工厂车间触控终端的传送带速度旋钮，操作员拖动后松手吸附到整数档位，数字预览显示当前速度，减少停在两档之间的情况。", "On a factory floor touchscreen terminal, the conveyor speed dial previews the nearest tick during a drag and snaps on release so operators land on a whole speed step."),
      copy("平板端智能热水器的温度档位旋钮，手指拖动查看预览数值，松手吸附到选定档位，家里老人也能清楚知道当前设定。", "In a tablet smart water heater panel, drag the temperature dial to preview a level and release to snap it, so every household member can see the exact setting."),
    ],
    limit: copy("角度不便精确操作时，提供方向键或明确列出的档位。", "Offer arrow keys or a labeled list when precise rotation is difficult."),
    param: "snapMs",
    tip: copy("延长吸附时间，在相邻刻度之间松手，观察指针落到最近一档。", "Increase snap time and release between ticks to watch the pointer settle."),
    notes: [
      copy("传入 0 到 12 的整数档位。转动只预览，松手把最近一档交给变更回调。", "Supply an integer from 0 through 12. Preview while turning and send the nearest level to the change handler on release."),
      copy("检查底部两侧不会跨越上下限。方向键逐档调整，Home 和 End 到两端，取消时恢复原档。", "Check that the dial never wraps across the bottom. Step with arrows, jump with Home and End, and restore the prior level on cancellation."),
    ],
    related: [
      link("elastic-slider", "需要连续调整百分比时，直线滑轨更容易定位。", "Use a straight track to position a percentage along a continuous range."),
      link("drag-stepper", "只想加减一档时，短拖或按钮点击就能完成。", "Step once with a short drag or a button press."),
    ],
  },
  "range-slider": {
    scenarios: [
      copy("桌面端电商网站的商品筛选或酒店预订页的价格区间，用两个独立手柄同时调整最低价与最高价，方便比较预算跨度。", "On a desktop e-commerce filter or hotel booking page, adjust the minimum and maximum nightly rate with two separate handles to compare the budget range at a glance."),
      copy("移动端租房或二手车 App 的 H5 筛选面板，手指分别拖动上下限，两个手柄保持最小间距，窄屏里也能一眼看清所选范围。", "In a mobile H5 filter for rentals or used cars, drag the lower and upper bounds independently while the handles keep a minimum gap so the selected range stays clear on a narrow screen."),
      copy("桌面端招聘网站的职位搜索页，求职者拖动两个手柄设定月薪下限与上限，手柄保留最小间距，便于快速收窄职位范围。", "On a desktop job board search page, candidates drag two handles to set a monthly salary floor and ceiling while a minimum gap keeps the chosen range readable."),
      copy("平板端艺术品拍卖应用的筛选面板，藏家分别拖动估价区间的上下限，两个手柄不会相互越过，方便按预算查看拍品。", "In a tablet art auction app filter panel, collectors drag the low and high estimate handles independently without crossing so they can browse lots by budget."),
      copy("桌面端电商管理后台的订单列表页，运营人员用双头滑块筛选订单金额区间，两个手柄分别聚焦和用键盘调整，核对大额订单更省事。", "In a desktop e-commerce admin console order list, operations staff use a two-handle slider with separate keyboard focus to filter order totals and review large orders."),
    ],
    limit: copy("价格必须精确到分时，增加金额输入框，避免受刻度限制。", "Offer amount fields for exact cents that fall between ticks."),
    param: "step",
    tip: copy("调大步长，按一次方向键，观察价格一次改变多少。", "Increase the step and press an arrow key once to compare the price change."),
    notes: [
      copy("传入价格对和变更回调。最小间距向上取整到步长的整数倍，两个手柄不能越过彼此。", "Supply a price pair and change handler. Round the minimum gap up to a whole number of steps and prevent the thumbs from crossing."),
      copy("上下限分别命名并允许单独聚焦。拖动只预览，松手再提交筛选，按 Esc 或失焦则取消。", "Name and focus each limit independently. Preview on drag, apply the filter on release, and cancel on Escape or blur."),
    ],
    related: [
      link("elastic-slider", "只需要一个上限时，单滑块可以用回弹提示边界。", "Use a single slider with elastic feedback for one upper limit."),
      link("drag-stepper", "按固定数量增减时，单次拖动就能准确改一档。", "Move exactly one step per drag for fixed quantity changes."),
    ],
  },
  "cart-updates": {
    scenarios: [
      copy("移动端 H5 咖啡店点单或餐饮外带页面，商品减到零后折叠成加号，顾客想再加回来时不用重新搜索，合计金额同步更新。", "On a mobile H5 coffee shop or takeout ordering page, collapse a removed item to a plus button so customers can add it back without searching again while the total stays in sync."),
      copy("平板端门店点单或桌面端咖啡品牌预订页的加购清单，把饮品与加料分成两行计价，数量增减后每行小计和订单合计一起更新。", "Use it for tablet in-store ordering or a desktop coffee brand reservation page, pricing drinks and add-ons as separate rows that update both line totals and the order total."),
      copy("微信小程序社区团购的购物车页，顾客点减号把水果减到零后该行只剩加号，订单合计同步更新，想补回时点一下即可加回。", "In a WeChat mini program for group grocery orders, collapse a fruit line to a plus button when its count reaches zero so shoppers can add it back with one tap while the total stays in sync."),
      copy("桌面端网页的烘焙店下午茶预订表单，点加号增加司康和红茶，两行小计与订单合计一起更新，减少数量后合计随之回落。", "On a desktop web bakery reservation page, add scones and tea one tap at a time so both row subtotals and the order total update together when quantities go up or down."),
      copy("影院大堂触控点单机的零食加购区，点加号增加爆米花，减到零时折叠成加号，临时改单时不用翻回上一页。", "On a touchscreen snack ordering kiosk in a cinema lobby, tap plus to add popcorn and collapse the line to a plus button at zero so customers can revise the order before paying."),
    ],
    limit: copy("库存和结算金额仍需服务端确认。", "Confirm inventory and payment totals on the server."),
    param: "width",
    tip: copy("加宽胶囊，比较连点时两个按钮的间距。", "Widen the capsule to spread the controls apart for repeated taps."),
    notes: [
      copy("两行单价分别为 12 和 8，各限 0–9 件。合计为数量与单价乘积之和，胶囊在 40px 和 width 间切换。", "Price two rows at 12 and 8, with 0–9 units each. Sum price times count and switch each capsule between 40px and width."),
      copy("归零前把焦点移到同一行加号，保留行和单价。", "Move focus to the same plus before hiding minus. Keep the row and unit price."),
    ],
    related: [
      link("drag-stepper", "横拖直接调整数量。", "Drag to change one quantity."),
      link("digit-roller", "让合计数字逐位滚动。", "Roll the digits of a total."),
    ],
  },
  "color-fan": {
    scenarios: [
      copy("桌面端品牌设计系统或主题编辑器的配色区，点按展开五张品牌色卡并比较实际颜色，选中色卡沿自身轴向上抬起，适合快速确定主色与辅助色。", "In a desktop design system or theme editor, fan out five brand swatches to compare real colors and lift the selected one along its axis for choosing primary and accent colors quickly."),
      copy("平板端或桌面端棋牌游戏的扑克牌手牌区，开启纸牌模式后围绕同一底部支点展开五张牌，点按选牌并保留展开顺序，适合轻量休闲对局。", "Use the card mode for a poker hand in a tablet or desktop casual game, fanning five cards around the same bottom pivot and lifting the chosen card while preserving the hand order."),
      copy("平板端 H5 家装选材应用的五款木饰面色卡，业主点按展开扇形并选中一款，色卡沿自身轴上抬并显示对应色号，方便和设计师确认柜门颜色。", "On a tablet H5 interior materials app, a homeowner opens five wood-veneer swatches, taps one to lift it along its axis, and reads the hex code to confirm a cabinet finish with the designer."),
      copy("触屏一体机化妆品专柜的试用色卡，五款当季色围绕底部支点展开，顾客点按试色后色卡上移并置顶，重复点按同一张不会继续漂移。", "On a cosmetics counter touchscreen kiosk, five seasonal shades fan out from a bottom pivot, and tapping one lifts and brings it forward while a second tap on the same shade does not add more displacement."),
      copy("桌面端像素画编辑器的五色调色板，画师点开色卡扇面挑颜色，选中色卡更新层级并显示色号，方便给角色细节统一配色。", "In a desktop pixel-art editor, an artist opens a five-color palette fan to pick a shade, and the selected swatch moves to the front while its hex code is shown for keeping character details consistent."),
    ],
    limit: copy("色卡固定为五张，更多颜色适合网格。", "The fan holds five colors. Use a grid for larger sets."),
    param: "spread",
    tip: copy("增大角度，让最外侧两张更容易点到。", "Increase the angle to expose the two outer swatches."),
    notes: [
      copy("五个色块共用底部支点，第 i 张从 0 开始旋转 (i − 2) × spread / 4 度，选中后沿自身轴上移 16px。", "Pivot five swatches at the base. Rotate zero-based card i by (i − 2) × spread / 4 degrees and lift the selection 16px along its own axis."),
      copy("切换时同步更新色号和层级，重复选中同一色卡不叠加位移。", "Update the hex code and stacking order together. Repeated selection never adds displacement."),
    ],
    related: [
      link("hue-wheel", "沿圆环拖动，中心色块和角度一起变化。", "Drag around the ring to change the center color and angle."),
      link("rgb-mixer", "拖动三条滑轨，色块和十六进制色号同步更新。", "Move three sliders to mix a color and update its hex code."),
    ],
  },
  "hue-wheel": {
    scenarios: [
      copy("桌面端在线插画工具或品牌设计编辑器的取色面板，沿圆环拖动可以连续跨过红色，中心色块实时显示当前色相。", "In the color picker of a desktop illustration tool or brand editor, drag around the wheel to sweep continuously through red while the center swatch previews the hue."),
      copy("移动端或平板智能灯 App 的 H5 调色页，手指沿圆环选择灯光颜色，中心色块和角度同步变化，适合客厅氛围灯或节日灯带。", "In a mobile or tablet H5 control page for smart bulbs, let fingers choose a lamp color around the ring while the center swatch and angle update, such as for ambient or holiday lighting."),
      copy("桌面端像素画编辑器的调色面板，画师沿圆环拖动选择墨水色相，中心色块实时显示当前颜色，跨过红色区域时过渡连续。", "In a desktop pixel art editor, the artist drags around the hue ring to pick an ink color while the center swatch updates and the sweep across red stays continuous."),
      copy("涂料门店的触控调色机，顾客沿色相圆环选择墙漆颜色，中心色块与角度同步变化，店员据此快速调配小样。", "On a touchscreen paint mixing kiosk at a paint store, customers drag around the hue ring to choose a wall paint color while the center swatch and angle update for mixing a sample."),
      copy("美甲预约小程序的甲油选色页，用户沿圆环挑选甲油色相，中心色块显示当前颜色，便于把心仪色号加入预约备注。", "In a nail salon mini program, clients drag around the hue ring to choose a polish shade while the center swatch previews the color before adding it to the booking note."),
    ],
    limit: copy("这里只调整色相，饱和度和亮度保持固定。", "Only hue changes. Saturation and lightness stay fixed."),
    param: "thickness",
    tip: copy("加宽色环，检查手柄是否仍对准色带中线。", "Widen the ring and check that the handle follows its midpoint."),
    notes: [
      copy("以正上方为零，顺时针取 atan2(dx, −dy) 的整度数并对 360 取正余数。环宽为 thickness，饱和度 82%，亮度 52%。显示可复制的十六进制色号和相差 30° 的两个邻色按钮。", "Measure clockwise from the top with atan2(dx, −dy) in whole degrees modulo 360. Use thickness for ring width, 82% saturation, and 52% lightness. Show a copyable hex value with adjacent hues 30° away on either side."),
      copy("距中心不足 4px 时保留原角度，松手才提交，Escape 撤销预览。", "Keep the original angle within 4px of center. Commit on release and cancel the preview with Escape."),
    ],
    related: [
      link("rgb-mixer", "拖动三条滑轨，色块和十六进制色号同步更新。", "Move three sliders to mix a color and update its hex code."),
      link("magnetic-knob", "用有限角度选档。", "Pick a detent within a limited arc."),
    ],
  },
  "rgb-mixer": {
    scenarios: [
      copy("桌面端设计系统或品牌官网的配色工具，设计师逐条拖动红绿蓝滑轨微调主题色，十六进制色号与色块同步更新，便于复制到样式表。", "In a desktop design system or brand site color tool, tune red, green, and blue one slider at a time while the hex value and swatch update for copying into stylesheets."),
      copy("桌面端数据可视化或 LED 灯效配置网页，逐通道校准图表系列色或灯带颜色，拖动后立即看到色块和色号，减少来回切换取色器。", "Use it in a desktop data visualization or LED lighting configurator to calibrate chart series or strip colors channel by channel, checking the swatch and hex value as you drag."),
      copy("桌面端直播灯光控制应用里，主播逐条拖动红绿蓝滑轨给背景灯染色，十六进制色号与色块同步更新，方便保存常用配色。", "In a desktop live streaming light control app, streamers tune red, green, and blue sliders to color the backdrop while the hex code and swatch update for saving presets."),
      copy("平板端 H5 小学科学课的混光实验页，学生逐条调整红绿蓝滑轨，观察中心色块和色号变化，理解三原色叠加的结果。", "On a tablet H5 elementary science lesson, students adjust the red, green, and blue sliders one at a time and watch the center swatch and hex value change as colors add up."),
      copy("电竞馆包厢的触控控制终端上，店员拖动红绿蓝三条滑轨设定包厢灯带颜色，色块和色号同步显示，方便按客人要求调色。", "On the touchscreen control terminal of an esports lounge, staff mix red, green, and blue sliders to set booth lighting while the swatch and hex value update for custom requests."),
    ],
    limit: copy("这里只混合不透明颜色，不能调透明度。", "This mixer handles opaque colors only."),
    param: "step",
    tip: copy("把步长设为 1，用方向键逐级比较相邻色值。", "Set the step to 1 to compare adjacent levels with the arrow keys."),
    notes: [
      copy("三个原生滑杆各控制 0 到 255 的一个通道。中央色块和可复制的十六进制色号立即更新，左右两侧按 25% 和 50% 混入白色和黑色。拖动时关闭色阶过渡。", "Use native sliders for the three channels from 0 to 255. Immediately update the center swatch and copyable hex code. Mix in white and black at 25% and 50% on either side. Disable shade transitions while dragging."),
      copy("拖动精确到 1，键盘越界时截断，其他两个通道保持原值。", "Drag in units of one. Clamp keyboard input and preserve the other channels."),
    ],
    related: [
      link("hue-wheel", "沿圆环拖动，中心色块和角度一起变化。", "Drag around the ring to change the center color and angle."),
      link("color-fan", "点一张色卡，纸扇绕底部展开，选中的颜色抬起。", "Pick a swatch to lift it above a fan of colors."),
    ],
  },
  "image-magnifier": {
    scenarios: [
      copy("桌面端设计系统或营销网站的配色取色区，拖动圆形放大镜查看渐变背景的局部像素并读取镜片中心色号，适合确认按钮与标签使用的颜色。", "In a desktop design system or marketing site color picker, drag a round magnifier over a gradient to inspect pixels and read the center hex value for buttons and labels."),
      copy("桌面端或平板海报设计工具的局部取色场景，放大镜保留完整海报在背景中，只放大镜片覆盖的区域，方便在不离开整体构图的情况下核对印刷色调。", "Use it in a desktop or tablet poster design tool, keeping the whole poster visible while the lens enlarges only its own area so print colors can be checked without losing the composition."),
      copy("桌面网页端纺织品印花校对工具，质检员拖动圆形放大镜查看布料样张的局部像素和中心色号，不用离开整块画面就能核对批次色差。", "On a desktop web textile print proofing tool, a quality inspector drags the round magnifier across a fabric sample to read local pixels and the center hex value while keeping the whole pattern in view."),
      copy("平板端 H5 刺绣图纸应用里，手指按住放大镜滑过图案并读取中心色号，松手后保留当前取色位置，方便挑选接近的绣线。", "On a tablet H5 embroidery pattern app, a finger drags the magnifier over stitches to read the center hex value, and releasing keeps the chosen position for matching thread colors."),
      copy("触屏一体机涂料门店的调色服务屏，顾客拖动放大镜查看色板照片的局部颜色并读取中心色号，松手后保留取色位置供店员记录。", "On a paint store touchscreen kiosk, a customer drags the magnifier over a color board photo to read the center hex value, and releasing leaves the sampled spot for staff to record."),
    ],
    limit: copy("示例按渐变公式取色，换成照片后要读取原图像素。", "The demo samples a computed gradient. For photos, read the original pixels."),
    param: "zoom",
    tip: copy("放大倍率越高，镜片里覆盖的原图范围越小。", "Higher magnification shows a smaller region in the lens."),
    notes: [
      copy("从同一份 501 × 301 纹理采样和绘制镜片。横纵整数百分比分别乘 5、3 得到像素坐标。以取色点为原点放大 zoom 倍。卡片和详情的镜片半径分别为 38px 和 54px。靠边时镜框留在图内，镜心仍对准取色点。", "Draw both views from the same 501 × 301 texture. Multiply the integer x and y percentages by 5 and 3 to get the pixel coordinates. Magnify by zoom around that sample. Use a 38px radius in cards and 54px in details. Keep the lens inside the frame and center it on the sampled pixel."),
      copy("中心点取整到百分比，松手提交，Escape 或指针取消时还原取色位置。", "Round coordinates to whole percentages. Commit on release and restore the sample on Escape or pointer cancellation."),
    ],
    related: [
      link("image-comparison", "拖动分界线，在彩色原图和黑白版本之间滑动对比。", "Drag the divider to compare a color image with its grayscale version."),
      link("hue-wheel", "沿圆环拖动，中心色块和角度一起变化。", "Drag around the ring to change the center color and angle."),
    ],
  },
  "mood-slider": {
    scenarios: [
      copy("移动端网约车、外卖或酒店 App 的服务评价页，用五级表情滑块收集满意度，用户拖动时表情从皱眉逐渐变为微笑。", "In a mobile ride-hailing, food delivery, or hotel app review page, collect a five-point satisfaction score with a slider whose face shifts from a frown to a smile."),
      copy("移动端日记或心理健康 App 的每日心情记录，睡前拖动滑块标记当天状态，颜色和表情一起变化，适合轻量的个人记录。", "Use it for a daily mood entry in a mobile journal or mental health app, where a bedtime drag records the day and changes both color and expression."),
      copy("机场服务评价终端的触控屏上，旅客拖动五级表情滑块给出满意度，表情从皱眉逐渐变成微笑，帮助机场收集候机楼服务反馈。", "On a touchscreen at an airport service feedback kiosk, travelers drag a five-point slider whose face shifts from a frown to a smile, giving the terminal clear service feedback."),
      copy("口腔诊所小程序在就诊结束后弹出满意度评价，患者拖动滑块时表情和颜色一起变化，给前台和医生留下直观评分。", "In a dental clinic mini program, a post-visit survey lets patients drag a slider whose face and color change together, leaving the front desk and dentist a direct rating."),
      copy("桌面端 SaaS 客服工单关闭后的评价卡片，客户拖动表情滑块提交满意度，五级刻度清晰可见，方便客服团队回访低分工单。", "In a desktop SaaS support ticket survey, customers drag a five-point face slider to rate the resolution, giving the support team a clear signal for follow-up on low scores."),
    ],
    limit: copy("保留数字，避免仅靠表情区分评分。", "Keep the numeric score visible alongside the face."),
    param: "curve",
    tip: copy("调大弧度，比较 1 分和 5 分时嘴角变化。", "Increase the depth and compare the expressions at 1 and 5."),
    notes: [
      copy("把 1–5 分映射到五种底色。SVG 嘴角固定在 y=53，二次曲线控制点高度为 53 + (评分 − 3) × curve。", "Map scores 1–5 to five fills. Anchor the SVG mouth at y=53 and set the quadratic control point to 53 + (score − 3) × curve."),
      copy("用原生范围输入提供名称和数值，切换时同步更新分数和表情。", "Expose the label and value through a native range. Keep score and expression in sync."),
    ],
    related: [
      link("elastic-slider", "试试越过端点的弹性反馈。", "Try stretching past an endpoint."),
      link("spring-checkbox", "勾选任务时方框收缩回弹，对勾随笔画出现。", "Check a task to bounce the box and draw the checkmark."),
    ],
  },
  "month-picker": {
    scenarios: [
      copy("移动端 H5 酒店预订或诊所预约页的日历，先点箭头翻到下个月的空档，再返回时保留之前选中的日期并重新高亮，方便比较不同月份的预约。", "In a mobile H5 hotel booking or clinic appointment calendar, page to next month to check availability and return with the previously chosen date still highlighted for comparison."),
      copy("桌面端日记应用或内容团队排期后台的月份选择器，翻月时保留上次选中的日记或发布日，适合回顾旧记录和安排下月内容。", "Use it in a desktop journal app or content team scheduling dashboard, keeping the last chosen diary or publishing date highlighted while browsing months for review and planning."),
      copy("小程序宠物疫苗提醒页的日期选择，主人翻到下个月挑接种日，再返回时之前选中的日期仍然高亮，方便对照疫苗本安排时间。", "In a mini program pet vaccine reminder, an owner pages to next month to pick a booster date and sees the earlier selection stay highlighted when paging back."),
      copy("桌面端个人记账应用的账单日期选择器，翻月查看历史消费日并保留已选日期，从十二月翻到次年一月时年份自动递进，适合汇总年度报销。", "In a desktop personal finance app, a bill-date picker keeps the selected date while paging through months and rolls from December into January of the next year for organizing annual reimbursements."),
      copy("触屏一体机社区图书馆的到馆日期选择，读者点按箭头翻月并保留已选日期，空白日期格不会被选中，老年读者也不容易误点到相邻月份。", "On a community library touchscreen kiosk, a visitor pages months with the arrow buttons and keeps the chosen visit date, while blank calendar cells cannot be selected by mistake."),
    ],
    limit: copy("日历不含时区换算和预约库存。", "The calendar omits time zone conversion and availability checks."),
    param: "travel",
    tip: copy("缩短位移，连续翻月时更容易看清日期。", "Reduce travel to keep dates readable during rapid paging."),
    notes: [
      copy("用 UTC 年月和月初星期排出 7 列 6 行。翻页时新月份沿对应方向移动 travel 像素，选中日期单独保存为 ISO 日期。", "Use UTC month boundaries and the first weekday for a 7-by-6 grid. Slide the incoming month by travel pixels in the paging direction. Store the selected ISO date separately."),
      copy("12 月前进到次年 1 月，空白格不可聚焦，翻月不改选中日期。", "Advance from December to January of the next year. Skip empty cells and preserve the selection when paging."),
    ],
    related: [
      link("ring-timer", "转动外圈设定时长，按中央按钮开始或暂停。", "Turn the dial to set a timer and press the center to start or pause."),
      link("trend-inspector", "沿折线横拖，标记吸附到最近一天并显示读数。", "Drag across the line to inspect the nearest daily value."),
    ],
  },
  "spring-checkbox": {
    scenarios: [
      copy("桌面端 SaaS 发布清单或项目任务列表，勾选任务时方框收缩后回弹并描出对勾，完成数量实时更新，适合上线前逐项核对。", "In a desktop SaaS release checklist or project task list, let each checked task bounce its box and draw the checkmark while the completion count updates for pre-launch checks."),
      copy("移动端 H5 旅行打包清单或购物待办，点按每一行独立记录是否完成，方框弹性收缩让打勾反馈明确，适合手指逐项勾选。", "Use it for a mobile H5 packing list or shopping checklist, storing each row independently and giving a clear springy confirmation when a finger checks off an item."),
      copy("平板端 H5 餐厅的开档检查表，店长逐项点按设备检查项，方框回弹并画出对勾，顶部完成数量随勾选实时更新，开档前能快速核对遗漏。", "On a tablet H5 restaurant opening checklist, a manager taps each equipment check, the box bounces and draws its checkmark, and the completed count updates with every tap."),
      copy("桌面端管理后台的财务批量操作列表，会计勾选多张待核销发票后底部计数立即变化，方框的收缩回弹让每次选择都有明确反馈。", "In a desktop admin console for finance, an accountant checks multiple invoices and the selected count recalculates immediately, with each box's springy bounce confirming the row was selected."),
      copy("小程序家庭药箱清理清单，家人点按每行药品标记是否已检查，点按后独立记录该行状态，完成数量随已选行重新计算，适合全家分工整理。", "In a mini program family medicine cabinet checklist, family members tap rows to mark them checked, and the completed count recalculates from the independently stored rows during a shared cleanup."),
    ],
    limit: copy("动态排序时应按任务 ID 保存状态。", "Use stable task IDs when rows can move."),
    param: "shrink",
    tip: copy("调大收缩幅度，观察方框回弹时文字是否保持原位。", "Increase compression and check that text stays still during the bounce."),
    notes: [
      copy("每行独立存储选中状态，勾选时缩放到 1 − shrink/100，再到 1.08 后复位。SVG 对勾路径从 0 绘到 1。", "Track rows independently. Scale to 1 − shrink/100, then 1.08, then 1. Draw the SVG check from path length 0 to 1."),
      copy("取消勾选后移除划线，完成数按已选行数重新计算。", "Remove the line on uncheck and recompute the count from checked rows."),
    ],
    related: [
      link("expandable-status-pill", "点开未读胶囊，逐条查看消息，已读后数量递减。", "Expand the pill to read messages and lower the unread count."),
      link("jelly-toggle", "用单个开关表示两种状态。", "Switch between two states."),
    ],
  },
  "ring-timer": {
    scenarios: [
      copy("桌面端专注工作网站或番茄钟应用的倒计时，拖动外圈到需要的分钟数并按中央按钮开始或暂停，圆环按剩余时间逐步收回，适合深度工作。", "On a desktop focus timer or Pomodoro web app, rotate the outer dial to set minutes and press the center to start or pause while the ring recedes with the remaining time."),
      copy("移动端 H5 冥想或课堂练习页的短时计时，手指转动表盘设定 60 分钟内的时长，适合考试模拟、呼吸练习和限时创作。", "Use it for timed meditation, classroom practice, or mock exams in a mobile H5 page, turning the dial to set a duration within an hour and controlling the countdown from the center."),
      copy("平板端 H5 烘焙课堂的计时器，学员用手指转动外圈设定八分钟揉面并由中央按钮开始或暂停，圆环随剩余时间收回，讲师演示时一眼能看到进度。", "On a tablet H5 baking class timer, students turn the outer dial to set eight minutes of kneading and press the center button to start or pause while the ring recedes with the time left."),
      copy("触屏一体机图书馆自习室门口的使用计时牌，管理员转动外圈设定单次自习时长，学生用中央按钮开始或暂停，圆环按剩余时间逐步收回。", "On a library study-room touchscreen kiosk, staff turn the dial to set the session length and students press the center button to start or pause while the ring shows the remaining time."),
      copy("桌面端考试备考应用的限时练习面板，考生拖动外圈设定单科练习时长并按中央按钮开始，圆环随剩余时间收回，适合模拟考场节奏。", "In a desktop exam prep app, a student drags the outer dial to set a timed practice block and presses the center button to begin, watching the ring recede during the section."),
    ],
    limit: copy("关闭页面后不提供到时提醒。", "There is no alert after the page closes."),
    param: "step",
    tip: copy("设为 1 分钟可以更细地安排练习。", "Choose a one-minute step for finer control."),
    notes: [
      copy("以顶部为 60 分钟，顺时针将一圈映射到 60 分钟并按 step 取整。圆弧长度按剩余秒数除以 3600 计算。", "Map a clockwise turn to 60 minutes with 60 at the top. Round to step minutes. Divide remaining seconds by 3600 for the arc fraction."),
      copy("松手重新设定并暂停，Escape 取消。用截止时间校正读数，离屏停更，卸载时清除定时器。", "Release to set and pause or press Escape to cancel. Track a deadline, suspend offscreen updates, and clear timers on teardown."),
    ],
    related: [
      link("magnetic-knob", "用有限角度选档。", "Pick a detent within a limited arc."),
      link("month-picker", "点箭头翻月，选中的日期在返回时重新亮起。", "Page through months and return to the highlighted date."),
    ],
  },
  "pull-cord-switch": {
    scenarios: [
      copy("移动端智能家居 App 的 H5 床头灯控制页，手指向下拉灯绳并越过阈值后松手切换灯光，模拟真实拉线开关的手感。", "In a mobile H5 control page for a smart bedside lamp, pull the cord down and release past the threshold to toggle the light, echoing a physical pull switch."),
      copy("桌面端灯具品牌官网或家居场景演示页，用鼠标或触屏拉下灯绳预览开关状态，适合展示床头灯、台灯等需要交互说明的产品。", "On a desktop lighting brand site or home scene demo, let visitors pull the cord with a mouse or touchscreen to preview the lamp state and understand the product interaction."),
      copy("桌面端智能家居控制中心里，用户向下拖动书房落地灯的灯绳，越过阈值后松手开灯或关灯，预览状态与实际灯具保持同步。", "In a desktop smart home control center, pull the floor lamp cord down in the study and release past the threshold to switch it on or off while the preview stays in sync."),
      copy("酒店客房的平板控制页把床头阅读灯做成拉线开关，住客向下拉灯绳后松手即可开灯或关灯，不用在黑暗中寻找实体开关。", "On a tablet control page in a hotel room, the bedside reading lamp uses a pull cord that toggles the light when released past the threshold, easy to find in the dark."),
      copy("灯具品牌小程序的壁灯商品页，顾客用手指下拉灯绳预览开关效果，松手后灯罩与背景同步变亮或变暗，了解产品的使用方式。", "In a lighting brand mini program product page, shoppers pull the wall lamp cord down and release to preview the on and off states before adding the fixture to their cart."),
    ],
    limit: copy("只在拉绳把手上接管纵向触摸。", "Capture vertical touches only on the handle."),
    param: "threshold",
    tip: copy("增大触发距离，同样下拉 36px 时对比亮灭。", "Raise the threshold and compare the result of the same 36px pull."),
    notes: [
      copy("按下时记录起点，绳长增加 clamp(clientY − startY, 0, 70) 像素。松手时位移大于等于 threshold 才翻转灯光。", "Record the press origin. Extend by clamp(clientY − startY, 0, 70) pixels. Toggle only when the final displacement reaches threshold."),
      copy("拖回阈值内、失焦或 Escape 时收绳，不切换。忽略松手后的合成点击。", "Retract without toggling on retreat, blur, or Escape. Ignore the pointer click after release."),
    ],
    related: [
      link("jelly-toggle", "用单个开关表示两种状态。", "Switch between two states."),
      link("pull-to-refresh", "在列表顶部用下拉距离判断刷新。", "Apply a pull threshold to list refreshes."),
    ],
  },
  "verification-code-input": {
    scenarios: [
      copy("移动端 H5 短信登录或注册页，用户从短信里一次粘贴六位验证码，填入后焦点逐格前移，填满时数字依次上跳提示完成。", "On a mobile H5 SMS login or signup page, paste all six digits from a message, advance the focus cell by cell, and lift the digits together when the code is complete."),
      copy("桌面端 SaaS 账号安全验证或智能电视设备配对网页，输入六位配对码时高亮当前格，并明确提示还差几位需要补齐。", "Use it on a desktop SaaS security check or smart TV pairing page, highlighting the active cell and showing how many digits are still missing."),
      copy("微信小程序政务服务的短信验证页，用户从短信粘贴六位验证码后逐格填入，六格填满时数字依次上跳，验证结果仍由服务端返回。", "In a WeChat mini program for government services, paste the six-digit SMS code into the phone verification page and let the cells fill in order while the server validates it."),
      copy("平板端医院陪护登记应用的手机号验证页，输入六位验证码时当前格高亮，并提示还差几位，护士戴着手套也能看清。", "In a tablet hospital escort registration app, highlight the active cell during six-digit verification and tell nurses how many digits are still missing."),
      copy("桌面端远程桌面应用的二次验证弹窗，粘贴认证器里的六位数字后焦点逐格前移，填满时数字依次上跳提示长度已够。", "In a desktop remote desktop app, paste the six-digit two-factor code from an authenticator and let the six cells lift in sequence once the last digit lands."),
    ],
    limit: copy("填满只表示长度达标，验证结果由服务端返回。", "A full field only indicates length. Validate codes on the server."),
    param: "lift",
    tip: copy("把抬升设低，检查填满时是否还看得清数字。", "Lower the lift to keep all six digits legible during completion."),
    notes: [
      copy("用一个文本输入接收数字，过滤非 ASCII 数字后保留前六位。用六个等宽格展示，填满后按 duration/5 的间隔依次上移 lift 像素并复位。", "Use one text input. Filter to ASCII digits and keep the first six. Render six equal cells and stagger a lift-pixel bounce by duration/5 on completion."),
      copy("使用数字键盘提示和可访问名称，退格后取消完成高亮。", "Request a numeric keyboard and provide a label. Clear the completion highlight on backspace."),
    ],
    related: [
      link("character-counter", "输入文字时进度条增长，超过上限显示超出的字数。", "Type to fill a meter and see how many characters exceed the limit."),
      link("expanding-search", "点放大镜展开输入框，关闭后恢复为图标。", "Select the magnifier to expand a field and close it to restore the icon."),
    ],
  },
  "holographic-card": {
    scenarios: [
      copy("桌面端博物馆或艺术展的电子票详情页，鼠标横向移动时彩色反光扫过票面，圆章朝相反方向转动，适合购票后的收藏展示和入场凭证。", "On a desktop museum or art exhibition digital pass, sweep foil color across the ticket as the pointer moves and rotate the seal in reverse, useful as a collectible entry credential."),
      copy("移动端 H5 音乐节电子通行证或品牌会员卡，手指横移查看随角度变化的反光与等级徽章，适合在入场核验前展示会员身份。", "Use it for a mobile H5 music festival pass or brand membership card, letting a finger swipe shift the foil around the tier badge before an entry check."),
      copy("桌面端卡牌游戏的数字典藏卡详情，玩家横向移动鼠标时彩色反光扫过卡面、圆章朝反方向转动，移出卡片后自动复位，适合查看抽到的限定卡面。", "In a desktop card game app, a player moves the pointer across a collectible card to sweep foil color over the artwork while the seal rotates in reverse, and the card resets when the pointer leaves."),
      copy("平板端 H5 主题乐园周年纪念卡的电子收藏册，游客用手指横向滑动查看卡面反光和徽章角度，离园后也能继续翻看纪念卡面。", "On a tablet H5 theme park anniversary card album, a visitor slides a finger across the card to shift the foil and rotate the emblem, keeping the souvenir interactive after leaving the park."),
      copy("触屏一体机汽车品牌发布会的电子纪念票展示屏，参观者用手指横向滑动查看票面反光和圆章角度，触摸取消后自动复位，适合作为展台互动的纪念展示。", "On a touchscreen kiosk at an automaker launch event, visitors slide a finger across a commemorative digital ticket to move the foil and seal, and it resets if the touch is canceled for a purely decorative keepsake."),
    ],
    limit: copy("反光仅作装饰，不能用来鉴别票据真伪。", "Decorative foil does not authenticate tickets."),
    param: "shine",
    tip: copy("调低反光强度，检查浅色背景上的票面文字。", "Lower the glare and check the pass text on a light background."),
    notes: [
      copy("按卡面宽度将横坐标映射到 0–100%，用作双倍宽渐变的位置。反光层透明度为 shine/100，圆章转角为 −2 × (x − 50) 度。", "Map horizontal position to 0–100% across a double-width gradient. Set foil opacity to shine/100 and rotate the seal by −2 × (x − 50) degrees."),
      copy("移出、取消触摸或失焦后复位，文字层保持静止。", "Reset on exit, touch cancellation, or blur. Keep the text layer still."),
    ],
    related: [
      link("tilt-card", "转动整个卡面。", "Tilt the whole card."),
      link("spotlight-card", "让局部光斑跟随指针。", "Track the pointer with a spotlight."),
    ],
  },
  "trend-inspector": {
    scenarios: [
      copy("桌面端 SaaS 周报或运营分析后台的折线图，鼠标沿折线横向拖动时标记吸附到最近一天并显示访问量读数，方便逐日核对异常。", "In a desktop SaaS weekly report or analytics dashboard, drag across a line chart so the marker snaps to the nearest day and shows the visit count for checking spikes."),
      copy("移动端 H5 运动健康或记账应用的最近七天趋势图，手指在曲线上滑动查看每天的运动时长或支出，适合窄屏下精细读数。", "Use it for a seven-day activity or spending chart in a mobile H5 health or budgeting app, sliding along the curve to read each day's value precisely on a small screen."),
      copy("桌面端家庭能耗监测应用的七日用电曲线，用户横向拖动查看每天的电量读数，松手选中当天，按 Esc 可恢复到拖动前的日期。", "In a desktop home energy monitoring app, a user drags across a seven-day electricity curve to read daily usage, releases to select that day, and can press Escape to restore the previous day."),
      copy("平板端 H5 连锁门店的七日客流看板，店长用手指在折线上滑动查看每天进店人数，标记吸附到最近一天，窄屏上也能逐日核对周末峰值。", "On a tablet H5 seven-day foot traffic dashboard for a retail chain, a manager slides a finger along the line to read each day's visitor count while the marker snaps to the nearest day."),
      copy("嵌入式页面：农场管理后台中嵌入的温室七日温度曲线，技术员用鼠标沿曲线拖动查看每天的最高温读数，松手确认异常日期，方便安排通风。", "On an embedded page in a farm admin portal, a technician drags across the greenhouse's seven-day temperature line to read each day's high temperature, then releases on an outlier to schedule ventilation."),
    ],
    limit: copy("横轴假设每天一条数据，缺失日期要先补齐。", "The scale assumes one sample per day. Account for missing dates first."),
    param: "radius",
    tip: copy("增大标记半径，确认端点没有被图表裁掉。", "Increase the marker radius and check that both endpoints remain visible."),
    notes: [
      copy("在 240×112 的 SVG 中给两侧各留 12 单位。把横坐标映射到 0–6 后四舍五入，圆点半径取 radius，竖线与圆点同移。", "Inset a 240×112 SVG by 12 units per side. Map x to 0–6 and round to the nearest sample. Move a vertical guide with the radius-sized dot."),
      copy("越界停在首尾，松手选中，Escape 恢复按下前的日期。", "Clamp at both ends. Release to select or press Escape to restore the previous day."),
    ],
    related: [
      link("animated-number", "平滑过渡到新的读数。", "Ease into the next value."),
      link("month-picker", "点箭头翻月，选中的日期在返回时重新亮起。", "Page through months and return to the highlighted date."),
    ],
  },
  "character-counter": {
    scenarios: [
      copy("移动端 H5 社交资料简介或商品评价输入框，边写边看剩余字数，超过上限时保留全文并标出超出数量，方便删减。", "In a mobile H5 profile bio or product review field, show remaining space as people type and mark how many characters exceed the limit while keeping the full text for editing."),
      copy("桌面端 SaaS 客服工单或社区发帖编辑器的短评字段，输入时进度条增长，适合工单摘要、帖子标题等有明确长度限制的内容。", "Use it for summary or comment fields in a desktop SaaS support ticket or community composer, where a progress meter helps writers stay within a clear limit."),
      copy("微信小程序二手书交易的卖家描述框，写书况时进度条随字数增长，超过上限标出超出字数，原文一直保留方便删改。", "In a WeChat mini program for a used book market, show sellers the remaining space as they describe a book's condition and mark any overage while keeping the full text for edits."),
      copy("桌面端字幕制作应用的片头文案栏，边写边看字数进度，超出上限时显示多出的字数，方便按平台限制删减。", "In a desktop subtitle editing app, meter title-card copy as writers type so they can trim it to the platform limit and see exactly how many characters are over."),
      copy("平板端民宿前台的欢迎卡留言栏，输入时进度条增长，超过上限后标出多出字数，前台可在打印前把祝福语改短。", "On a tablet check-in app at a guesthouse, track characters in a welcome card message and flag the overage past the limit so staff can shorten it before printing."),
    ],
    limit: copy("字符数与数据库占用的字节数不同。", "A character count cannot predict database storage in bytes."),
    param: "limit",
    tip: copy("把上限降到已输入字数以下，检查超出提示。", "Lower the limit below the current count to check the warning."),
    notes: [
      copy("用 Intl.Segmenter 的 grapheme 模式计数，进度为 min(1, 字数 / limit)。超出后标记 aria-invalid，保留全文。", "Count graphemes with Intl.Segmenter and set progress to min(1, count / limit). Mark overflow with aria-invalid and preserve the full text."),
      copy("达到上限仍有效，多一个字符才提示，删回上限后清除错误。", "Allow exactly the limit. Flag one extra character and clear the warning when back at the limit."),
    ],
    related: [
      link("verification-code-input", "输入数字时焦点框前移，第六位填满后依次上跳。", "Type digits to advance the highlight and lift all six on completion."),
      link("expanding-search", "点放大镜展开输入框，关闭后恢复为图标。", "Select the magnifier to expand a field and close it to restore the icon."),
    ],
  },
  "expandable-status-pill": {
    scenarios: [
      copy("桌面端 SaaS 后台工具栏的未读通知胶囊，点开后从 148px 宽展开，逐条查看消息并在已读后让数量递减，适合需要快速处理多条提醒的运营人员。", "In a desktop SaaS toolbar, expand the unread notification pill from its compact width to review messages one by one and lower the count as each is read."),
      copy("移动端 H5 协作工具或在线设计应用的顶部通知区，点按展开查看导出完成、审阅通过等消息，逐条确认后实时减少未读数。", "Use it in a mobile H5 collaboration or online design app header to expand export and review notifications, confirming them one at a time while the unread count decreases."),
      copy("桌面端管理后台的电商客服工作台，客服点开待回复提醒胶囊逐条查看买家消息，确认一条就减少未读数，读完最后一条显示全部已读，收起后回到紧凑宽度。", "In a desktop e-commerce customer service admin console, an agent expands the pending-reply pill to review buyer messages one by one, watches the count drop with each confirmation, sees an all-read state after the last item, and collapses back to the compact width."),
      copy("桌面端客服应用的离线留言提醒，坐席在侧栏点开胶囊逐条处理留言，已读数量按消息 ID 同步，收起时内部按钮不再接受键盘聚焦，避免误触。", "In a desktop support app, an agent opens the offline message pill in the sidebar to handle messages one at a time, read state syncs by message ID, and collapsed controls leave the tab order so they cannot be triggered accidentally."),
      copy("平板端 H5 酒店前台交班提醒区，前台点按展开胶囊查看未处理的交班事项，逐条确认后计数递减，读完后显示全部已读，适合忙碌时集中处理待办。", "On a tablet H5 hotel front desk handoff panel, staff tap to expand the pill and confirm each open handoff note while the count decreases, with an all-read message after the final item."),
    ],
    limit: copy("实时收件箱需要按消息 ID 同步已读状态。", "Sync read state by message ID for a live inbox."),
    param: "width",
    tip: copy("用最长一条消息检查展开宽度，给操作按钮留出空间。", "Check the longest message at the chosen width and leave room for the action."),
    notes: [
      copy("从 148×48px 展开到 width × 142px。按消息索引展示下一条，未读数为消息总数减去已读数。", "Expand from 148×48px to width × 142px. Advance the message index and subtract it from the total for the unread count."),
      copy("读到最后显示全部已读，收起时禁用内部焦点，重复收起不改计数。", "Show an empty state after the last message. Make closed content inert and preserve the count on collapse."),
    ],
    related: [
      link("toast-exit", "让通知自动退场。", "Dismiss a notice automatically."),
      link("expandable-card", "点按封面，卡片横向展开，标题移到简介上方。", "Press the cover to widen the card and move its title above the summary."),
    ],
  },
  "image-comparison": {
    scenarios: [
      copy("桌面端摄影作品集或图片编辑网站的效果对比，拖动分界线在彩色原图与黑白版本之间滑动，检查同一处细节在滤镜前后的变化。", "On a desktop photography portfolio or image editor, drag the divider between a color original and a grayscale version to inspect the same detail before and after a filter."),
      copy("移动端 H5 家居或人像修图 App 的前后对照图，手指拖动分界线查看同一位置的修图效果，两层图像共用尺寸和位置，拖到哪里对照线就停在哪里。", "Use it in a mobile H5 home or portrait retouching app, dragging the divider over identical image coordinates to compare retouching while both layers stay aligned."),
      copy("平板端 H5 牙科诊所的治疗前后对比页，医生和患者一起拖动分界线查看同一位置的牙齿照片，两层图像预先对齐，松手后保留当前位置方便讲解。", "On a tablet H5 dental clinic page, a dentist and patient drag the divider over aligned before-and-after photos of the same teeth, and the position stays after release for explaining the treatment."),
      copy("触屏一体机汽车美容门店的镀晶前后对比屏，顾客用手指横向拖动分界线查看车漆细节，松手后保留当前对照位置，方便和店员确认效果。", "On a touchscreen kiosk at an auto detailing shop, a customer drags the divider sideways to compare coating before and after photos, and the chosen position stays for discussing the finish with staff."),
      copy("桌面网页端印刷包装校对工具，编辑拖动分界线在灰度打样与彩色设计稿之间对照同一处文字，松手后保留当前对照位置。", "On a desktop web print proofing tool, an editor drags the divider between the grayscale proof and the color artwork to inspect the same label text, and the position stays on release."),
    ],
    limit: copy("两张图片应事先对齐并使用相同裁切。", "Align and crop both source images identically first."),
    param: "size",
    tip: copy("放大手柄，对比触屏下的可见范围。", "Enlarge the handle to check its footprint on touchscreens."),
    notes: [
      copy("两幅图共用位置和尺寸，底层去色，顶层按百分比裁切。标签靠近分界线时淡出。手柄直径为 size，到达端点时手柄留在图内，分界线仍能到达边缘。", "Align the two layers and desaturate the base. Clip the top layer by percentage and fade labels near the divider. Keep the size-diameter handle inside even when the divider reaches either edge."),
      copy("横拖时允许纵向滚动，松手保留位置，Escape 和指针取消还原分界线。", "Allow vertical scrolling during horizontal drags. Release to keep the position or restore it on Escape or pointer cancellation."),
    ],
    related: [
      link("image-magnifier", "拖动圆形镜片，放大局部并读取中心色号。", "Drag a lens to magnify a detail and sample its center."),
      link("elastic-slider", "试试越过端点的弹性反馈。", "Try stretching past an endpoint."),
    ],
  },
  "radial-menu": {
    scenarios: [
      copy("桌面端在线绘图或视频剪辑编辑器的加号工具，点开后四个素材入口从圆周向外展开，插入图片、贴纸或片段后收起，给画布留出更多空间。", "In a desktop drawing or video editor, expand a plus button into four insertion shortcuts around a circle for images, stickers, or clips, then collapse them to keep the canvas clear."),
      copy("移动端 H5 手账或笔记应用的角落快捷入口，点按加号后四个创作动作沿圆周展开，适合在窄屏中集中放置插入素材、拍照和录音等低频操作。", "Use it in a mobile H5 journal or notes app, opening four creative actions around a corner plus button so insertion, photo, and audio tools stay folded until needed."),
      copy("桌面端地图制作应用的加号按钮，点击后标记、测距、区域和分享四个入口从圆周展开，选中一项后菜单收起回到原点，给地图画布留出更多视野。", "In a desktop map-making app, clicking the plus button fans out Mark, Measure, Area, and Share shortcuts around a circle, then collapses them to the origin after a choice so the map canvas stays clear."),
      copy("平板端 H5 仓储盘点应用的底部加号，仓管员点按后扫码入库、扫码出库、盘点和打印标签四个按钮依次弹出，焦点移出组外时菜单自动收起，适合单手点按常用操作。", "On a tablet H5 warehouse inventory app, tapping the bottom plus button reveals Scan In, Scan Out, Count, and Print Label around a circle, and the menu closes when focus moves outside the group."),
      copy("触屏一体机科技馆的展项控制屏，点按中央加号后四个演示模式按钮沿圆周展开，收起时选项不可聚焦，参观者点选模式后菜单回到中心，不遮挡展项画面。", "On a touchscreen kiosk controlling a science museum exhibit, tapping the center plus expands four demo-mode buttons around a circle, and the menu returns to the center after a mode is chosen so the exhibit view stays unobstructed."),
    ],
    limit: copy("长标签和更多选项适合纵向列表。", "Use a vertical list for longer labels or more choices."),
    param: "radius",
    tip: copy("缩小半径时检查相邻按钮的点击区域。", "Reduce the radius and check neighboring hit targets."),
    notes: [
      copy("从上方起顺时针放置四个按钮，间隔 90°，中心距为 radius。每项延迟前一项 duration/6，收起时回到原点。", "Place four buttons clockwise from the top at 90° intervals and distance radius. Stagger by duration/6 and collapse back to the origin."),
      copy("收起时选项不可聚焦，焦点移到组外时自动关闭。", "Make collapsed choices inert and close when focus leaves the group."),
    ],
    related: [
      link("expandable-status-pill", "点开未读胶囊，逐条查看消息，已读后数量递减。", "Expand the pill to read messages and lower the unread count."),
      link("dock-magnification", "把常用入口排成一行。", "Arrange shortcuts in a row."),
    ],
  },
  "expandable-card": {
    scenarios: [
      copy("桌面端旅行攻略或路线预订列表，点按封面后卡片从 146px 横向展开为 260px 左右，标题移到摘要上方，方便在原地看完路线简介再决定是否进入详情。", "In a desktop travel guide or route list, click a cover to widen the card in place and move its title above the summary so the route can be previewed before opening details."),
      copy("平板端 H5 设计作品集或项目相册，点按缩略图卡片横向展开显示项目说明，高度保持不变，方便浏览多个案例时逐张查看摘要。", "Use it in a tablet H5 design portfolio or project album, expanding a thumbnail card sideways to reveal its summary while height stays fixed for browsing several cases."),
      copy("桌面网页端 SaaS 应用市场的模板卡片，用户点击开店周报模板后卡片从窄卡横向展开，标题移到右侧并淡入适用场景简介，高度保持不变，方便连续浏览模板而不跳行。", "On a desktop web SaaS template marketplace, clicking the Weekly Store Report card widens it from its compact width, moves the title to the right column, and fades in a short use-case summary while the row height stays fixed."),
      copy("平板端 H5 房产平台的户型卡片，购房者点按缩略图后卡片横向展开显示面积与朝向摘要，高度保持不变，方便逐套对比房源。", "On a tablet H5 real estate listing, a buyer taps a floor-plan card to widen it sideways for an area and orientation summary while the card height stays constant for comparing homes."),
      copy("小程序读书会的书单卡片，读者点按封面展开横向卡片，标题移到右侧并显示一句话简介，收起后只保留封面与标题，方便在手机上快速挑选下一本书。", "In a mini program book club list, tapping a cover expands the card sideways, moves the title right, and shows a one-line summary that collapses back to cover and title, helping members pick the next book on a phone."),
    ],
    limit: copy("卡片本身是按钮，内部不应再放链接。", "The card is a button. Keep links outside it."),
    param: "width",
    tip: copy("按最长的简介调整宽度，确保文字不盖住封面。", "Tune the width against the longest summary to keep it clear of the cover."),
    notes: [
      copy("卡片保持 156px 高，宽度从 146px 过渡到 width。封面从 128×102px 变为 84×138px，标题移到右栏并淡入简介。", "Keep the card 156px high and widen from 146px to width. Resize the cover from 128×102px to 84×138px. Shift the title right and fade in the summary."),
      copy("复用同一封面和标题节点，收起后简介从辅助技术中隐藏。", "Reuse the cover and title nodes. Hide the collapsed description from assistive technology."),
    ],
    related: [
      link("modal-entrance", "打开独立对话框展示长内容。", "Show longer content in a dialog."),
      link("directional-reveal", "从哪一侧移入，说明层就从哪一侧滑入。", "Enter from any edge to slide the caption in from that side."),
    ],
  },
  "directional-reveal": {
    scenarios: [
      copy("桌面端摄影作品网格的作品说明，鼠标从卡片哪一侧移入，标题与说明就从那一侧滑入，适合在作品集或图库中补充拍摄地点与项目背景。", "On a desktop photography grid, slide the caption in from whichever edge the pointer enters, adding shooting location and project notes without covering the whole image."),
      copy("桌面端独立设计师商店的商品缩略图，鼠标从不同方向经过时显示材质或尺寸小注，帮助买家在进入详情页前一目了然。", "Use it on desktop independent designer shop thumbnails, revealing a short material or size note from the entry edge so shoppers get context before opening the product page."),
      copy("桌面网页端在线课程目录的课程卡片，鼠标从左侧或右侧移入时，课时数与讲师说明从对应边缘滑入，移出后收起，学员浏览课程时能先看关键信息再决定报名。", "On a desktop web course catalog, lesson count and instructor notes slide in from whichever card edge the pointer enters, then retract on exit so students can preview key facts before enrolling."),
      copy("平板端 H5 艺术展互动导览的作品卡片，观众点按卡片展开创作年份与材质说明，再点一次收起，触屏上不用悬停也能读到作品背景。", "On a tablet H5 art exhibition guide, a visitor taps an artwork card to reveal its year and materials, and taps again to collapse the caption without relying on hover."),
      copy("触屏一体机商场楼层导览的店铺卡片，顾客点按卡片查看营业时间与楼层位置，再点按收起说明，返回导览网格时不会留下常驻浮层。", "On a shopping mall floor-directory touchscreen kiosk, a shopper taps a store card to toggle its hours and floor level, then taps again to clear the caption before browsing the grid."),
    ],
    limit: copy("关键信息应常驻卡面或提供可聚焦入口。", "Keep essential information visible or reachable by keyboard."),
    param: "travel",
    tip: copy("把行程设为 100%，观察遮罩从边缘直接进入。", "Set travel to 100% so the mask starts at the edge."),
    notes: [
      copy("将指针位置归一化为 x、y，从 x、1−x、y、1−y 中找最小值确定左、右、上、下。遮罩沿对应轴移动 travel%，离开时重新计算。", "Normalize the pointer to x and y. Find the minimum of x, 1−x, y, and 1−y for left, right, top, and bottom. Move the mask by travel% and recompute the edge on exit."),
      copy("触屏点按切换，反向移动时从当前遮罩位置继续。", "Tap to toggle. Reverse an active animation from its current position."),
    ],
    related: [
      link("expandable-card", "点按封面，卡片横向展开，标题移到简介上方。", "Press the cover to widen the card and move its title above the summary."),
      link("spotlight-card", "让局部光斑跟随指针。", "Track the pointer with a spotlight."),
    ],
  },
  "expanding-search": {
    scenarios: [
      copy("桌面端 SaaS 后台或在线文档列表的紧凑工具栏，点放大镜展开搜索框，关闭后恢复图标，适合筛选按钮较多的页面。", "In a compact desktop SaaS toolbar or document list, expand the search field from a magnifier icon on click and collapse it back so filter buttons keep their space."),
      copy("移动端 H5 商城分类页或新闻 App 顶部栏的搜索入口，点按图标展开输入框并立即聚焦，节省窄屏首屏空间。", "Use it in a mobile H5 shop category page or news app header, expanding the field and focusing it immediately so the small screen keeps more room for content."),
      copy("平板端医院查房应用的病人列表页，点放大镜展开搜索框并立即聚焦，收起后恢复图标，给床位筛选按钮留出空间。", "In a tablet hospital rounding app, tap the magnifier on the patient list to expand a focused search field and close it again so bed filter buttons keep their room."),
      copy("嵌入在企业门户里的报销系统页眉，点放大镜展开搜索框，输入工单号后按 Escape 清空并收起，窄页眉不挤压审批按钮。", "On an expense reporting page embedded in a company portal, expand the header search on click and clear and collapse it with Escape so the slim header still fits approval buttons."),
      copy("桌面端数据库管理应用的窄工具栏，点放大镜展开表名搜索，关闭后恢复图标，旁边的筛选控件仍有位置。", "In a desktop database admin app, expand the table search from a magnifier icon in a narrow toolbar and close it back to an icon without crowding the filter controls."),
    ],
    limit: copy("示例只处理输入，结果列表由调用方提供。", "The demo handles input only. Supply search results in the host app."),
    param: "width",
    tip: copy("用长关键词检查展开宽度和关闭按钮位置。", "Check the open width and close button with a long query."),
    notes: [
      copy("外壳从 56px 展开到 width，最大宽度受容器限制。保持同一个搜索输入节点，打开时立即聚焦。", "Expand from 56px to width within the container. Keep a single search input mounted and focus it as soon as it opens."),
      copy("关闭按钮和 Escape 清空文本，收起后输入框退出 Tab 顺序。", "The close button and Escape clear text. Remove the collapsed field from the tab order."),
    ],
    related: [
      link("character-counter", "输入文字时进度条增长，超过上限显示超出的字数。", "Type to fill a meter and see how many characters exceed the limit."),
      link("radial-menu", "点开加号，四个素材入口沿圆周向外展开。", "Press plus to spread four media choices around a circle."),
    ],
  },
  "spring-bottom-sheet": {
    scenarios: [
      copy("移动端 H5 电商分类筛选面板，抽屉跟手上下拖动，松手后按距离和速度吸附到收起、半开或全开，内部选项列表仍可独立滚动。", "In a mobile H5 shop filter panel, let the sheet follow a finger drag and snap to closed, half, or full based on distance and velocity while the options inside stay scrollable."),
      copy("移动端或平板 H5 旅行住宿详情页的房型介绍抽屉，从底部拉出半开看价格、继续上拉看设施和规则，适合在浏览地图或照片时随时展开。", "Use it for room details in a mobile or tablet H5 lodging page, dragging up halfway for prices and further for amenities and policies without leaving the map or photos."),
      copy("平板端 H5 餐厅自助点餐的菜品详情抽屉，食客从底部拉出半开查看价格和加料选项，继续上拉看做法与过敏原说明，内部选项列表可以独立滚动。", "On a tablet H5 restaurant ordering app, diners pull the dish sheet halfway up for prices and add-ons, drag it fully open for preparation and allergen notes, and scroll the inner options independently."),
      copy("小程序政务服务大厅的办事指南抽屉，居民从底部拖出半开查看所需材料，继续上拉查看办理流程，松手后按拖动距离和速度吸附到最近档位，窄屏上不用来回跳页。", "In a mini program public service guide, residents drag the guide sheet up halfway for required documents and farther for the process, with release distance and velocity snapping it to the nearest stop."),
      copy("移动端 H5 健身应用的动作详情抽屉，学员从底部拉出后可半开查看组数和次数，继续上拉看动作要点，向上快速一甩直接到全开档位，向下拖到底收起。", "In a mobile H5 fitness app, a workout detail sheet opens from the bottom with sets and reps at the half stop and form cues at full height, and a quick upward flick snaps it straight to full view."),
    ],
    limit: copy("示例只演示三档以内的面板移动，内部列表由调用方提供。", "The demo covers panel movement with up to three stops. The host app supplies any inner list."),
    param: "snapCount",
    tip: copy("拖动吸附档数滑块，从最小值调到最大值，检查抽屉随指针移动并吸附到最近档位。", "Move the Snap stops slider from minimum to maximum and check that the sheet follows the pointer and settles on the nearest stop."),
    notes: [
      copy("抽屉高度占舞台的 78%，顶部圆角 20px，把手位于顶部正中。三档高度按 snapCount 均分，抽屉不能高于舞台。", "The sheet takes 78% of the stage height with 20px top corners and a centered handle. Divide the track into snapCount stops and never let the sheet exceed the stage."),
      copy("移动端筛选面板需要多档吸附", "a mobile filter panel needs several snap stops"),
      copy("示例只演示三档以内的面板移动，内部列表由调用方提供。", "The demo covers panel movement with up to three stops. The host app supplies any inner list."),
    ],
    related: [
      link("reorder-list", "列表拖拽排序提供另一种节奏和动手反馈，可以接着比较。", "Drag to Reorder List offers another pacing and hands-on feedback pattern to compare next."),
      link("accordion", "手风琴展开提供另一种节奏和动手反馈，可以接着比较。", "Accordion Disclosure offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "reorder-list": {
    scenarios: [
      copy("桌面端音乐播放器或播客应用的待播队列，拖动把手抬起一行并与其他曲目交换顺序，取消拖动时恢复原来的播放队列。", "In a desktop music player or podcast app queue, drag a row by its handle to swap track order and restore the original sequence if the drag is canceled."),
      copy("移动端 H5 待办清单或产品需求池，手指按住把手按优先级重排任务，经过的位置实时让位，适合整理当天计划和开发排期。", "Use it in a mobile H5 task list or product backlog, holding a handle to reorder by priority while other rows make room, for planning a day or sprint."),
      copy("桌面网页端问卷设计器的题目列表，编辑按住题目左侧把手拖动，把问题移到新位置，其他题目实时让位，松手后新顺序保留，适合调整问卷开头的引导题。", "In a desktop web survey builder, an editor drags a question by its left handle to a new spot while the other questions make room, and the new order stays after release for arranging intro questions."),
      copy("平板端 H5 仓库拣货应用的任务清单，仓管员按住把手按货架动线重排待拣货品，经过的行实时让位，方便把同一条通道的订单集中处理。", "On a tablet H5 warehouse picking app, an associate holds the handle to reorder picks along a shelf route while passing rows make room, grouping items in the same aisle together."),
      copy("桌面端管理后台的首页模块配置列表，运营拖动模块把手调整展示顺序，其他模块实时让位，松手后保留新顺序，适合在发布前整理活动入口。", "In a desktop admin console, an operations manager drags homepage module handles to change display order while other modules shift aside, and the new order stays after release before publishing campaign entry points."),
    ],
    limit: copy("示例只维护本地顺序，不负责保存到服务器。", "The demo keeps order locally and leaves persistence to the host app."),
    param: "itemCount",
    tip: copy("拖动条目数量滑块，从最小值调到最大值，检查被拖行抬起，其余行让位并在松手后保持新顺序。", "Move the Item count slider from minimum to maximum and check that the dragged row lifts, other rows make room, and the new order remains after release."),
    notes: [
      copy("列表宽度占满舞台，每行高约 40px，间距为 gap，拖拽把手固定宽 28px。", "Fill the stage width with rows about 40px tall, separated by gap, and reserve 28px for the drag handle."),
      copy("播放队列需要让用户调整曲目顺序", "a play queue lets listeners change track order"),
      copy("示例只维护本地顺序，不负责保存到服务器。", "The demo keeps order locally and leaves persistence to the host app."),
    ],
    related: [
      link("accordion", "手风琴展开提供另一种节奏和动手反馈，可以接着比较。", "Accordion Disclosure offers another pacing and hands-on feedback pattern to compare next."),
      link("spring-carousel", "弹性轮播提供另一种节奏和动手反馈，可以接着比较。", "Spring Carousel offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "accordion": {
    scenarios: [
      copy("桌面端 SaaS 定价页的常见问题或设置页的高级选项，一次只展开一项，正文高度随文字变化，收起后的答案退出键盘顺序，适合需要逐条阅读的说明。", "Use it for pricing FAQs or advanced settings in desktop SaaS, opening one item at a time with content-driven height and removing collapsed answers from the tab order."),
      copy("移动端 H5 课程目录或帮助中心的问答列表，点按标题逐条展开答案，向下翻看时不会被多项同时展开撑得很长。", "In a mobile H5 course outline or help center FAQ, tap a heading to open one answer at a time so the page does not grow unwieldy while scrolling."),
      copy("桌面端视频剪辑应用的快捷键帮助面板，点击分类标题一次只展开一组快捷键，收起后的内容退出 Tab 顺序，剪辑师查找组合键时不会被多组面板挤满。", "In a desktop video editor's keyboard shortcut panel, clicking a category title opens one group at a time and collapsed groups leave the tab order, keeping the panel compact while an editor looks up shortcuts."),
      copy("平板端 H5 博物馆导览的展区说明列表，观众点按展区标题只展开当前介绍，正文高度随文字长短变化，向下浏览时不会因为多项同时展开而找不到下一展厅。", "On a tablet H5 museum guide, a visitor taps an exhibit hall title to open one description at a time while the height follows the text, keeping the list easy to scan toward the next hall."),
      copy("嵌入式页面：银行 App 内嵌入的旅行险条款页，用户点按保障项目逐条展开条款，前一项自动收起，每次只展开一条，快速核对保障范围时页面不会越拉越长。", "On an embedded travel insurance policy page inside a banking app, tapping a coverage heading opens one clause at a time and closes the previous one, so the long terms do not push the rest of the page far down."),
    ],
    limit: copy("示例正文为固定文案，真实项目可替换成任意内容。", "The demo uses fixed answer text. Replace it with arbitrary content in production."),
    param: "itemCount",
    tip: copy("拖动条目数量滑块，从最小值调到最大值，检查该项正文展开，之前打开的项目收起且下方条目平滑移动。", "Move the Item count slider from minimum to maximum and check that that answer opens while the previous one closes and later rows shift smoothly."),
    notes: [
      copy("每个标题高 38px，正文区域用可测高度的内层容器包住，外层从 0 过渡到内容高度，间距为 gap。", "Each header is 38px tall. Wrap the answer in a measurable inner element and transition the outer height from 0 to its content height, separated by gap."),
      copy("常见问题列表需要逐条展开回答", "an FAQ list reveals one answer at a time"),
      copy("示例正文为固定文案，真实项目可替换成任意内容。", "The demo uses fixed answer text. Replace it with arbitrary content in production."),
    ],
    related: [
      link("spring-carousel", "弹性轮播提供另一种节奏和动手反馈，可以接着比较。", "Spring Carousel offers another pacing and hands-on feedback pattern to compare next."),
      link("copy-confirmation", "复制成功变形提供另一种节奏和动手反馈，可以接着比较。", "Copy Confirmation Button offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "spring-carousel": {
    scenarios: [
      copy("桌面端设计作品集或电商推荐位的图片故事，拖动时卡片跟手，快速一甩能越过几张，慢拖则停在最近锚点，左右边缘带阻力防止滑出。", "On a desktop portfolio or shop recommendation carousel, cards follow a drag, a quick flick advances several, a slow drag settles nearby, and the edges resist over-scrolling."),
      copy("移动端 H5 旅行游记或新闻专题的横向卡片流，每次露出约八成当前卡片并让下一张边缘可见，适合在窄屏逐张浏览故事与推荐。", "Use it in a mobile H5 travel story or news feature, showing most of the current card with a hint of the next so narrow screens can browse one story at a time."),
      copy("平板端 H5 餐厅电子菜单的招牌菜横滑区，食客用手指拖动卡片浏览推荐菜，快速一甩越过几张，慢拖则停在最近一张，左边缘带阻力不会滑出空白。", "On a tablet H5 restaurant menu, diners drag a row of signature dish cards sideways, a quick flick skips several cards, a slow drag settles on the nearest one, and the left edge resists overscrolling."),
      copy("桌面端健身应用的新课推荐卡片，教练用鼠标拖动比较不同课程，松手后按速度滑行并吸附到最近锚点，单排卡片不会换行，适合一次浏览几门课。", "In a desktop fitness app, a coach drags a row of new class cards with the mouse to compare options, and release velocity carries the row to the nearest anchor without wrapping to a second line."),
      copy("触屏一体机汽车展厅的车型亮点卡片流，参观者用手指横向滑动查看外观、续航与座舱图片，每次露出大部分当前卡片和下一张边缘，翻到列表末端就会停住。", "On a touchscreen kiosk at a car showroom, visitors swipe sideways through exterior, range, and cabin highlight cards. Each card shows most of its face with a hint of the next, and the row stops at the finite list end."),
    ],
    limit: copy("示例只演示单排卡片，不处理无限数据加载。", "The demo covers one row of cards and no infinite loading."),
    param: "cardCount",
    tip: copy("拖动卡片数量滑块，从最小值调到最大值，检查卡片带着速度继续移动并吸附到最近锚点。", "Move the Card count slider from minimum to maximum and check that the row glides with its release velocity and snaps to the nearest anchor."),
    notes: [
      copy("舞台宽度内每次露出约 82% 的当前卡片，卡片宽 220px，间距为 gap，超出容器部分裁切。", "Show about 82% of one card at a time inside the stage. Cards are 220px wide, separated by gap, and clipped by the container."),
      copy("图片故事需要横向浏览并自动对齐", "an image story should browse sideways and align automatically"),
      copy("示例只演示单排卡片，不处理无限数据加载。", "The demo covers one row of cards and no infinite loading."),
    ],
    related: [
      link("copy-confirmation", "复制成功变形提供另一种节奏和动手反馈，可以接着比较。", "Copy Confirmation Button offers another pacing and hands-on feedback pattern to compare next."),
      link("upload-progress", "文件上传进度提供另一种节奏和动手反馈，可以接着比较。", "Upload Progress Ring offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "copy-confirmation": {
    scenarios: [
      copy("桌面端开发者文档或代码仓库网页的代码片段复制按钮，复制成功后图标短暂变成对勾，连续点击会重新计时，失败时保留原图标。", "Use it on a desktop developer docs or code repository page for snippet copy buttons: a successful copy swaps to a check, repeated clicks reset the timer, and failures keep the original icon."),
      copy("移动端 H5 邀请活动或推荐注册页的邀请码复制按钮，点按后原位显示成功对勾，按钮宽度不跳动，让用户确认号码已经进入剪贴板。", "On a mobile H5 referral or invite campaign page, use it beside an invite code so a tap shows a check in place without shifting the button while confirming the clipboard copy."),
      copy("桌面端密码管理器应用里，用户点击“复制密码”后按钮图标短暂变成对勾，连续点击会重新计时，确认凭据已进入剪贴板。", "In a desktop password manager, clicking Copy Password swaps the icon to a check for a moment, and repeated clicks reset the timer so users know the credential reached the clipboard."),
      copy("快递取件小程序的取件码卡片上，点按“复制取件码”后原位显示成功对勾，按钮宽度不变，方便用户到驿站快速出示取件码。", "In a parcel pickup mini program, tap Copy Pickup Code beside the number so a check appears in place without resizing the button while the code lands on the clipboard."),
      copy("平板端在线教学应用的会议号区域，老师点按复制按钮后图标短暂变为对勾，随后恢复原状，课堂链接分享更顺手。", "In a tablet teaching app, the teacher taps the copy button beside the meeting code and sees a brief check before it returns to the copy icon for sharing the class link."),
    ],
    limit: copy("示例演示剪贴板成功路径，权限失败时不会显示对勾。", "The demo shows the clipboard success path and never shows a check when permission fails."),
    param: "holdMs",
    tip: copy("拖动对勾停留滑块，从最小值调到最大值，检查图标描边变成对勾，停留 holdMs 后恢复文字和复制图标。", "Move the Check hold slider from minimum to maximum and check that the icon morphs into a check, stays for holdMs, then returns to the label and copy icon."),
    notes: [
      copy("按钮为圆角胶囊，图标尺寸为 iconSize，文字与图标间距 8px，按钮高度固定不跳动。", "Use a rounded pill button with an iconSize icon, 8px between icon and label, and a fixed height."),
      copy("代码片段按钮要给一次明确的复制反馈", "a snippet button needs clear feedback after a copy"),
      copy("示例演示剪贴板成功路径，权限失败时不会显示对勾。", "The demo shows the clipboard success path and never shows a check when permission fails."),
    ],
    related: [
      link("upload-progress", "文件上传进度提供另一种节奏和动手反馈，可以接着比较。", "Upload Progress Ring offers another pacing and hands-on feedback pattern to compare next."),
      link("input-error-shake", "输入错误抖动提供另一种节奏和动手反馈，可以接着比较。", "Input Error Shake offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "upload-progress": {
    scenarios: [
      copy("桌面端 SaaS 工单、财务报销或协作平台的附件上传入口，上传时圆环显示进度并可取消，完成后短暂显示对勾再恢复可上传状态。", "On a desktop SaaS attachment button for support tickets, expenses, or collaboration, show a progress ring with cancel during upload, then a brief check before returning to idle."),
      copy("移动端 H5 招聘报名、保险理赔或医疗问诊表单的附件上传按钮，窄屏里用圆环图标区分上传中与已完成，失败或取消后允许重新选择文件。", "Use it in mobile H5 forms for job applications, insurance claims, or telehealth, where a compact ring distinguishes uploading from done and lets people retry after canceling or failing."),
      copy("桌面端邮件客户端的附件上传按钮，选择文件后圆环显示进度并允许中途取消，上传完成后短暂显示对勾再恢复可上传状态。", "In a desktop email client, the attachment upload button fills a progress ring after a file is chosen, allows canceling mid-flight, and shows a brief check before returning to idle."),
      copy("社保补贴申请小程序的材料上传入口，居民上传证明材料时圆环显示进度，可取消后重新选择文件，失败时会给出重试提示。", "In a social benefit subsidy mini program, residents upload supporting documents through a progress ring, cancel and reselect if needed, and retry after a failure cue."),
      copy("医院自助服务机触控屏上的医保卡照片上传按钮，指尖点按后圆环开始转动并显示进度，上传完成后出现对勾，失败时允许重新拍摄上传。", "On a hospital self-service kiosk touchscreen, the insurance card photo upload button spins up a progress ring on tap, shows a check when done, and lets patients retake or retry after an error."),
    ],
    limit: copy("示例用定时器模拟进度，不发出真实上传请求。", "The demo uses a timer to simulate progress and sends no real upload request."),
    param: "size",
    tip: copy("拖动圆环尺寸滑块，从最小值调到最大值，检查圆环在 progressMs 内从 0 填到 100%，随后显示对勾并在 successMs 后复原。", "Move the Ring size slider from minimum to maximum and check that the ring fills from 0 to 100% over progressMs, then shows a check and resets after successMs."),
    notes: [
      copy("圆环直径为 size，描边宽 5px。上传时照片从下往上恢复亮度，分界线、容量、百分比和圆环共用进度。完成时对勾弹出，按 Escape 或再次点按取消上传。", "Use a ring of diameter size with a 5px stroke. Reveal the photo from the bottom using the same progress as the byte count, percentage, and ring. Pop the check on completion. Escape or another press cancels an active upload."),
      copy("附件按钮需要展示上传中的进度", "an attachment button needs to show upload progress"),
      copy("示例用定时器模拟进度，不发出真实上传请求。", "The demo uses a timer to simulate progress and sends no real upload request."),
    ],
    related: [
      link("input-error-shake", "输入错误抖动提供另一种节奏和动手反馈，可以接着比较。", "Input Error Shake offers another pacing and hands-on feedback pattern to compare next."),
      link("fly-to-cart", "购物车飞入提供另一种节奏和动手反馈，可以接着比较。", "Fly to Cart offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "input-error-shake": {
    scenarios: [
      copy("移动端 H5 注册或找回密码表单的邮箱输入框，提交无效邮箱时只让输入框外壳短促抖动，下面的错误文字保持静止可读。", "In a mobile H5 signup or password recovery form, shake only the email field shell on an invalid submit while the error message underneath stays still and readable."),
      copy("桌面端 SaaS 登录或支付表单的验证码校验，再次提交错误时重新开始抖动，帮助用户快速定位需要修改的字段。", "Use it for code validation in a desktop SaaS login or payment form, restarting the short shake on another invalid submit so the field needing attention is easy to find."),
      copy("微信小程序医院挂号的手机号输入框，提交格式不对的号码时只抖动输入框外壳，下方提示保持静止，已填内容和光标位置都不丢。", "In a WeChat mini program for clinic appointments, shake only the phone number field shell when a malformed number is submitted so the hint below stays readable and the typed digits stay in place."),
      copy("酒店自助入住触摸屏的邮箱输入框，提交缺少 @ 的地址时输入框短促横向抖动，错误说明不动，赶时间的旅客能立刻改完再交。", "On a hotel self-check-in touchscreen, shake the email field when a submitted address lacks an @ sign while the error line stays steady for a traveler in a hurry."),
      copy("桌面端财务报销应用的税号输入框，再次提交无效税号时重新开始抖动，错误文字保持可读，方便会计定位要改的字段。", "In a desktop expense app, restart the short shake on the tax ID field after another invalid submit and keep the error message still so the accountant can see what to fix."),
    ],
    limit: copy("示例只校验非空和包含 @，真实规则由调用方提供。", "The demo checks only for content with an @ sign. The host app supplies production rules."),
    param: "shakes",
    tip: copy("拖动抖动次数滑块，从最小值调到最大值，检查输入框横向摆动 shakes 次并逐渐收窄，错误文字同时出现。", "Move the Shake swings slider from minimum to maximum and check that the field swings sideways shakes times with fading amplitude while the error text appears."),
    notes: [
      copy("输入框高 44px，占据舞台宽度，错误文字放在输入框下方 8px 处，抖动只应用在输入框外壳上。", "The field is 44px tall across the stage. Place the error text 8px below it and apply the shake only to the field shell."),
      copy("邮箱输入框需要短促的错误反馈", "an email field needs brief feedback on invalid submit"),
      copy("示例只校验非空和包含 @，真实规则由调用方提供。", "The demo checks only for content with an @ sign. The host app supplies production rules."),
    ],
    related: [
      link("fly-to-cart", "购物车飞入提供另一种节奏和动手反馈，可以接着比较。", "Fly to Cart offers another pacing and hands-on feedback pattern to compare next."),
      link("gooey-menu", "液态融合菜单提供另一种节奏和动手反馈，可以接着比较。", "Gooey Menu offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "fly-to-cart": {
    scenarios: [
      copy("移动端 H5 电商或外卖 App 的商品列表，点按加购后商品缩略图沿弧线飞向固定在页面角落的购物车图标，落点后计数加一。", "In a mobile H5 shop or food delivery list, tap add to cart and send a shrinking thumbnail along an arc to the cart icon in the corner, incrementing the count on arrival."),
      copy("桌面端文具、生鲜或礼品商城的产品卡片列表，购物车入口固定在页面右侧时，飞入动画能明确告诉用户商品去了哪里，适合一次加购多件商品。", "On a desktop stationery, grocery, or gift store product grid with a fixed cart entry, the flight animation shows where an item went, especially when adding several products in a row."),
      copy("平板端酒店客房点餐页上，客人点按加购后菜品缩略图沿弧线飞向右下角固定的购物车图标，落点后数量加一，方便一次点齐早餐。", "On a tablet hotel room service menu, tapping add sends a dish thumbnail along an arc into the cart icon at the lower right, incrementing the count as guests order breakfast."),
      copy("面包店预订小程序的商品列表里，顾客点按加购时面包缩略图飞向页面右下角的购物车，落点后数量更新，帮助确认选好的面包已加入。", "In a bakery preorder mini program product list, a bread thumbnail flies from the card to the cart at the lower right on tap and the count updates on arrival."),
      copy("影院自助点餐机的触控屏上，观众加购爆米花套餐时商品图沿弧线飞入右下角购物车，计数加一，让排队点单的过程更直观。", "On a cinema concession kiosk touchscreen, adding a popcorn combo sends its photo along an arc into the cart at the lower right and bumps the count so the order feels tangible."),
    ],
    limit: copy("示例只演示单个商品和本地计数，不实现结算。", "The demo covers one product and a local count without checkout."),
    param: "flyMs",
    tip: copy("拖动飞行时长滑块，从最小值调到最大值，检查缩略图沿向上弧线飞入购物车，到达后计数加一并移除临时节点。", "Move the Flight duration slider from minimum to maximum and check that a thumbnail arcs upward into the cart, increments the count on arrival, and removes its temporary node."),
    notes: [
      copy("商品卡位于舞台左侧，购物车位于右下角，飞行起点取卡片中心，终点取购物车图标中心，缩略图从 itemSize 缩到 40%。", "Place the product card on the left and the cart at lower right. Fly from the card center to the cart icon center, scaling the thumbnail from itemSize to 40%."),
      copy("商品列表要把加购结果指向购物车", "a product list should point add-to-cart feedback at the cart"),
      copy("示例只演示单个商品和本地计数，不实现结算。", "The demo covers one product and a local count without checkout."),
    ],
    related: [
      link("gooey-menu", "液态融合菜单提供另一种节奏和动手反馈，可以接着比较。", "Gooey Menu offers another pacing and hands-on feedback pattern to compare next."),
      link("moving-border-button", "流光边框按钮提供另一种节奏和动手反馈，可以接着比较。", "Moving Border Button offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "gooey-menu": {
    scenarios: [
      copy("移动端 H5 创作工具或社交 App 的随手记页面，把发布、存草稿和分享收进右下角的圆形主按钮，点开时子项从上方呈扇形拉出。", "In a mobile H5 creator tool or social app composer, group publish, save draft, and share behind one round button whose children fan upward when opened."),
      copy("桌面端或平板儿童教育网页的快捷入口，以及展会触控屏的更多操作菜单，用液态融合提示主次层级，图标保持清晰可点。", "Use it for quick actions in a desktop or tablet children's learning site, or on a touchscreen kiosk, where the gooey connection shows hierarchy while icons stay crisp and tappable."),
      copy("桌面端云端笔记应用的右下角新建按钮，点击后“新建文档、新建标签、导入文件”三个子按钮从主按钮上方拉伸分离，图标保持清晰。", "In a desktop cloud notes app, click the lower-right create button to stretch three sub-buttons for New Document, New Tag, and Import above it while the icons stay crisp."),
      copy("平板端医药代表拜访记录应用的快捷操作菜单，点开主按钮后新建拜访、拍照和提交三个入口呈扇形拉出，方便现场单手操作。", "On a tablet visit logging app for medical reps, one round button fans out New Visit, Photo, and Submit so field staff can work with one hand."),
      copy("社区团购小程序的店铺页把“发起团购、分享给邻居、联系团长”收进圆形主按钮，点开时子项融合拉出，层级一眼可辨。", "In a community group buying mini program, group Start Group Buy, Share, and Contact Leader behind one round button whose items merge out when opened."),
    ],
    limit: copy("示例提供三个子项，不承担路由跳转。", "The demo offers three sub-actions and performs no navigation."),
    param: "openMs",
    tip: copy("拖动展开时长滑块，从最小值调到最大值，检查三个子按钮从底形中拉出并排到各自位置，图标始终清晰。", "Move the Open duration slider from minimum to maximum and check that three sub-buttons stretch out of the base into place while their icons stay sharp."),
    notes: [
      copy("主按钮直径 52px，固定在舞台下部居中，三个子按钮从主按钮向上呈扇形展开，最大位移 spread，彼此间距至少 8px。", "The main button is 52px wide at bottom center. Three sub-buttons fan upward to spread, with at least 8px between centers while overlapping the base during the transition."),
      copy("移动端工具条需要有趣的更多入口", "a mobile toolbar wants a playful more-actions entry"),
      copy("示例提供三个子项，不承担路由跳转。", "The demo offers three sub-actions and performs no navigation."),
    ],
    related: [
      link("moving-border-button", "流光边框按钮提供另一种节奏和动手反馈，可以接着比较。", "Moving Border Button offers another pacing and hands-on feedback pattern to compare next."),
      link("mesh-gradient", "流体渐变背景提供另一种节奏和动手反馈，可以接着比较。", "Mesh Gradient Backdrop offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "moving-border-button": {
    scenarios: [
      copy("桌面端深色主题的 AI 工具官网或软件订阅页，把免费试用和升级方案的主按钮做成流动边框，悬停时比周围次级按钮更醒目。", "On a dark desktop AI tool site or software subscription page, give the primary free-trial or upgrade button a moving rim so it stands out from secondary actions on hover."),
      copy("移动端 H5 年度报告、会员续费或发布页的主行动按钮，在深色背景上保留完整的一圈光束，触屏点击时无需依赖悬停也能辨认主入口。", "Use it for the primary button on a mobile H5 annual report, membership renewal, or launch page, where the full looping rim stays visible on a dark background without relying on hover."),
      copy("博物馆会员中心的触控一体机上，深色背景里的“成为会员”按钮保留一圈连续流动的光束，手指按下也能看清主入口。", "On a museum membership touchscreen kiosk, keep a continuously moving rim around the Become a Member button on a dark background so the main action stays clear on tap."),
      copy("瑜伽馆小程序的课程页把“预约体验课”按钮放在深色海报上，边框光束持续环绕，点按后照样醒目，适合手机端挑选体验课。", "In a yoga studio mini program, the Book a Trial Class button sits on a dark poster with a looping border beam so the primary action stays visible after a tap."),
      copy("桌面端音乐制作应用的导出母带按钮采用流动边框，鼠标悬停、键盘聚焦和长按导出时边框光束持续环绕，方便辨认主操作。", "In a desktop music production app, the Export Master button carries a moving rim that stays active on hover, keyboard focus, or press so the primary action is easy to spot."),
    ],
    limit: copy("示例只演示视觉状态，不提交表单。", "The demo shows the visual state and submits no form."),
    param: "speed",
    tip: copy("拖动绕行周期滑块，从最小值调到最大值，检查一束亮光沿边框绕行，移开指针并失去焦点后平滑停下。", "Move the Orbit period slider from minimum to maximum and check that a bright beam travels around the border and stops smoothly when hover and focus end."),
    notes: [
      copy("按钮占舞台宽度，圆角为 corner，边框厚度为 thickness，内层比外层小两个 thickness 并遮住中心。", "The button spans the stage with corner radius and a thickness border. Inset the inner panel by thickness on every side so it covers the center."),
      copy("定价页的主按钮需要持续的边框高光", "a pricing page primary action needs a moving rim highlight"),
      copy("示例只演示视觉状态，不提交表单。", "The demo shows the visual state and submits no form."),
    ],
    related: [
      link("mesh-gradient", "流体渐变背景提供另一种节奏和动手反馈，可以接着比较。", "Mesh Gradient Backdrop offers another pacing and hands-on feedback pattern to compare next."),
      link("aurora-background", "极光背景提供另一种节奏和动手反馈，可以接着比较。", "Aurora Background offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "mesh-gradient": {
    scenarios: [
      copy("桌面端 SaaS 登录或注册页的背景层，多个柔和径向色团缓慢移动，表单与标题放在独立的清晰层上，适合需要低干扰氛围的品牌入口。", "Use it behind a desktop SaaS sign-in or signup form, moving soft radial color clouds on separate cycles while the heading and form sit on a clear layer for a calm brand entry."),
      copy("移动端 H5 新品引导或活动封面卡片背景，色团被圆角舞台裁切并缓慢漂移，标题放在前方不受影响，适合营造空间感而不抢主文案。", "Use it behind a mobile H5 onboarding card or campaign cover, clipping drifting color clouds inside the rounded stage while foreground copy stays clear and readable."),
      copy("桌面端冥想应用的欢迎页背景，几团柔和径向色块缓慢漂移，计时设置表单放在独立清晰层上，适合在打开应用时先营造安静氛围。", "In a desktop meditation app, soft radial color clouds drift slowly behind the welcome page while the session setup form sits on a clear layer, giving the app a calm opening screen."),
      copy("小程序年度听歌报告的封面卡片背景，多组色团在圆角卡片内缓慢漂移，前景的年度关键词保持清晰，适合做可分享的总结页而不干扰文字。", "In a mini program year-in-music report, soft color clouds drift inside a rounded cover card while the year's keyword stays legible in front, making a shareable summary that keeps the text clear."),
      copy("触屏一体机咖啡品牌展台的新品介绍屏背景，色团以不同周期缓慢移动并在圆角舞台内裁切，标题与按钮放在前方不受影响，适合排队时让画面有轻微动感又不抢信息。", "On a coffee brand booth touchscreen kiosk, slow color clouds move on separate cycles inside a rounded stage behind the launch title and buttons, adding gentle motion without competing with the product copy."),
    ],
    limit: copy("示例只提供背景，正文和对比度由宿主容器决定。", "The demo supplies only the backdrop. The host container owns foreground contrast."),
    param: "speed",
    tip: copy("拖动漂移周期滑块，从最小值调到最大值，检查色团停在当前坐标，恢复时从同一位置继续漂移。", "Move the Drift period slider from minimum to maximum and check that the color clouds freeze in place and continue from the same positions on resume."),
    notes: [
      copy("画布占满约 320×200px 的圆角舞台，色团中心彼此错开并始终留在画布内缩 15% 的范围内，整体应用 blur 像素的模糊。", "Fill a rounded stage of about 320×200px. Keep color centers staggered and inside a 15% inset, then blur the layer by blur pixels."),
      copy("产品引导页需要低干扰的渐变背景", "an onboarding page needs a calm gradient backdrop"),
      copy("示例只提供背景，正文和对比度由宿主容器决定。", "The demo supplies only the backdrop. The host container owns foreground contrast."),
    ],
    related: [
      link("aurora-background", "极光背景提供另一种节奏和动手反馈，可以接着比较。", "Aurora Background offers another pacing and hands-on feedback pattern to compare next."),
      link("particle-network", "粒子连线背景提供另一种节奏和动手反馈，可以接着比较。", "Particle Network offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "aurora-background": {
    scenarios: [
      copy("桌面端 AI 产品官网的深色首屏，极光光带在标题后缓慢起伏，横向拖动只调整整体倾角，指针离开后保持当前方向继续流动，适合科技品牌主视觉。", "Behind the dark hero of a desktop AI product site, let aurora bands undulate gently, tilt with horizontal dragging, and keep flowing from the last angle after the pointer leaves."),
      copy("移动端 H5 音乐节头图或登录侧栏的深色背景，光带按不同相位交错流动，手指拖动改变倾斜方向，适合营造夜晚氛围又不遮住主要按钮。", "Use it as a dark backdrop for a mobile H5 festival header or sign-in panel, with staggered light bands that tilt on horizontal drag without covering the main controls."),
      copy("桌面端游戏启动器的深色更新页顶部横幅，玩家横向拖动鼠标让光带整体倾斜，松手后保持当前角度继续起伏，适合在下载等待时给页面一点可玩的反馈。", "In a desktop game launcher's dark update header, a player drags horizontally to tilt the light bands together, and they keep flowing at the new angle after release while a download runs."),
      copy("平板端 H5 高端音响品牌产品页的深色首屏，访客用手指横向拖动改变极光带倾角，光带按不同相位交错流动，主标题和预约试听按钮保持清晰可见。", "On a tablet H5 premium audio brand page, a visitor drags sideways to tilt layered aurora bands that flow with staggered phases behind the headline and demo-booking button, keeping the controls easy to read."),
      copy("触屏一体机科技馆宇宙展区的暗色入口屏，观众横向拖动背景让多条光带一起倾斜，松手后保持该角度继续流动，前景的展区导览文字不受影响。", "On a dark entrance touchscreen kiosk for a science museum space exhibit, visitors drag sideways to tilt several aurora bands together, and the bands keep flowing at the chosen angle behind the gallery guide text."),
    ],
    limit: copy("示例不含前景标题，仅演示光带层。", "The demo shows the light layer only and includes no headline."),
    param: "speed",
    tip: copy("拖动流动周期滑块，从最小值调到最大值，检查所有光带一起倾斜，松手后保持新角度继续起伏。", "Move the Flow period slider from minimum to maximum and check that every band tilts together and keeps flowing at the new angle after release."),
    notes: [
      copy("画布宽 100%、高约 200px，bands 条光带按高度百分比交错排布，每条使用不同相位，拖动角度限制在上下各 18°。", "The canvas spans the stage at about 200px tall. Stack bands using the height percentage with staggered phases, and clamp drag tilt to plus or minus 18 degrees."),
      copy("深色头图需要柔和的光带运动", "a dark hero needs soft moving bands of light"),
      copy("示例不含前景标题，仅演示光带层。", "The demo shows the light layer only and includes no headline."),
    ],
    related: [
      link("particle-network", "粒子连线背景提供另一种节奏和动手反馈，可以接着比较。", "Particle Network offers another pacing and hands-on feedback pattern to compare next."),
      link("spotlight-grid", "鼠标聚光网格提供另一种节奏和动手反馈，可以接着比较。", "Spotlight Grid offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "particle-network": {
    scenarios: [
      copy("桌面端数据平台或网络安全企业官网的首屏背景，粒子在设定距离内连线，鼠标靠近时会轻轻排斥附近节点，适合表达连接与实时网络。", "Behind a desktop data platform or cybersecurity hero, connect particles within the link distance and let the pointer gently repel nearby nodes to suggest a live network."),
      copy("平板端或移动端 H5 科技展会首页的封面区域，节点连线随触屏靠近产生避让，离开后恢复自由漂移，低对比度背景让展会标题保持突出。", "Use it as a cover backdrop for a tablet or mobile H5 tech conference, where nodes drift, move away from touch, and reconnect while the low-contrast scene keeps the title prominent."),
      copy("桌面端网络诊断应用的扫描等待页，粒子在连线距离内互相连接并随鼠标避让附近节点，技术员等待检测结果时页面保持低干扰动效，画面不承载真实网络状态。", "In a desktop network diagnostics app, a particle mesh connects nearby dots and eases them away from the pointer on the scan status screen, giving technicians a low-distraction backdrop while results load without representing live network state."),
      copy("触屏一体机智慧园区展厅的入口封面，参观者靠近触摸屏时附近粒子向旁边散开，离开后节点恢复漂移和连线，低对比度背景让展厅标题保持突出。", "On a smart campus exhibition hall touchscreen kiosk, nearby particles ease away from a visitor's touch and reconnect as they drift off, while the low-contrast scene keeps the entrance title prominent."),
      copy("平板端 H5 智能家居中控面板的待机背景，粒子在时钟与房间按钮后方漂移，手指靠近时附近节点轻轻避开，超出连线距离的线立即断开。", "On a tablet H5 smart home control panel, particles drift behind the clock and room buttons, ease away from a nearby finger, and drop links as soon as pairs move beyond the link distance."),
    ],
    limit: copy("示例只演示运动与连线，不表示真实网络状态。", "The demo visualizes motion and connections only, not real network state."),
    param: "count",
    tip: copy("拖动粒子数量滑块，从最小值调到最大值，检查靠近的粒子缓慢避开指针，超出连线距离的线立即消失。", "Move the Particle count slider from minimum to maximum and check that nearby particles ease away from the pointer and links disappear as soon as a pair exceeds the link distance."),
    notes: [
      copy("画布占舞台宽度，高 200px，粒子半径 1.6px，速度按 speed 缩放，超出边界时从对侧进入。", "Fill the stage width at 200px tall with 1.6px particle radii. Scale velocity by speed and wrap particles at the edges."),
      copy("技术产品页需要低对比度的粒子网络", "a technical product page needs a low-contrast network of points"),
      copy("示例只演示运动与连线，不表示真实网络状态。", "The demo visualizes motion and connections only, not real network state."),
    ],
    related: [
      link("spotlight-grid", "鼠标聚光网格提供另一种节奏和动手反馈，可以接着比较。", "Spotlight Grid offers another pacing and hands-on feedback pattern to compare next."),
      link("ripple-distortion", "水波扰动背景提供另一种节奏和动手反馈，可以接着比较。", "Ripple Distortion Backdrop offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "spotlight-grid": {
    scenarios: [
      copy("桌面端 SaaS 数据看板或财务后台的背景区域，点阵保持静止，鼠标移动只点亮范围内点的亮度与尺寸，帮助用户把注意力停在当前指标区域。", "Behind a desktop SaaS analytics or finance dashboard, keep the dot grid still while the pointer brightens and enlarges nearby dots so attention stays on the current metric area."),
      copy("桌面端产品官网的功能矩阵或仪表盘演示区，指针靠近哪组功能，哪里的网格高光增强，适合在深色界面中强调可交互区域。", "Use it in a desktop product feature matrix or dashboard demo, strengthening the dot grid near the pointer to emphasize actionable areas on a dark interface."),
      copy("桌面端代码编辑器的空状态欢迎区，点阵保持静止，鼠标移到新建项目和打开仓库附近时周围点变亮，帮助开发者在深色界面里找到当前操作区域。", "In a desktop code editor, a still dot grid brightens and enlarges near the pointer behind the New Project and Open Repository actions, helping developers locate the active area on a dark welcome screen."),
      copy("桌面网页端独立游戏工作室官网的团队介绍区背景，点阵随鼠标移动在半径内变亮变大，越靠外越弱，人物头像和文字放在前方不被网格抢走注意力。", "On a desktop web team section for an indie game studio, a decorative dot grid brightens and grows within a radius around the pointer and fades outward, keeping portraits and bios readable in front."),
      copy("桌面端管理后台中医院排班系统的周视图背景，点阵只作装饰，鼠标移动时在半径内点亮附近圆点，帮助值班主管在深色界面中看清当前查看的排班行。", "In a desktop admin console for hospital scheduling, a decorative dot grid lights up near the pointer behind the weekly roster, drawing the eye toward the row being reviewed without carrying schedule data."),
    ],
    limit: copy("示例只演示装饰网格，不承载可点击的数据点。", "The demo is a decorative grid and carries no clickable data points."),
    param: "cell",
    tip: copy("拖动网格间距滑块，从最小值调到最大值，检查距指针 radius 内的点变亮变大，越靠外越弱。", "Move the Grid cell slider from minimum to maximum and check that dots within radius grow brighter and larger, fading toward the edge."),
    notes: [
      copy("点阵覆盖整个舞台，点间距为 cell，点半径 2px，聚光半径 radius 内的点按距离线性映射到 intensity。", "Cover the stage with dots spaced by cell at a 2px radius. Within radius, map distance linearly into intensity."),
      copy("仪表盘背景需要跟随指针的聚光效果", "a dashboard backdrop should track the pointer with a spotlight"),
      copy("示例只演示装饰网格，不承载可点击的数据点。", "The demo is a decorative grid and carries no clickable data points."),
    ],
    related: [
      link("ripple-distortion", "水波扰动背景提供另一种节奏和动手反馈，可以接着比较。", "Ripple Distortion Backdrop offers another pacing and hands-on feedback pattern to compare next."),
      link("slide-to-confirm", "滑动确认按钮提供另一种节奏和动手反馈，可以接着比较。", "Slide to Confirm offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "ripple-distortion": {
    scenarios: [
      copy("桌面端音乐人官网或专辑发布页的封面主视觉，点按封面任意位置生成一圈水波，水平切片随振幅位移并在约一秒内衰减还原，适合营造可互动的音乐氛围。", "On a desktop musician site or album release cover, let a click send a ripple through horizontal image slices with amplitude decaying back to the original artwork within about a second."),
      copy("移动端 H5 新品主视觉或互动活动海报，手指点按图片触发水波扰动，波纹消失后恢复原图，适合在窄屏上给图片增加轻量触摸反馈。", "Use it for a mobile H5 hero visual or interactive campaign poster, where tapping sends a water ripple through the image and returns it to rest when the effect fades."),
      copy("桌面网页端独立咖啡品牌的季节新品主视觉，访客点击杯身图片的任意位置，水波从点击处扩散并带动横向切片偏移，约一秒内恢复原图，适合在揭晓新口味前增加轻量互动。", "On a desktop web hero for an independent coffee brand's seasonal drink, clicking the cup image sends a ripple from the click through horizontal slices that settle back in about a second, adding light interaction before the flavor reveal."),
      copy("平板端 H5 数字艺术展的电子画册封面，观众点按画面任意位置触发一圈波纹，同时存在的波纹按上限保留，消退后回到原始封面，适合展厅外的延伸阅读。", "On a tablet H5 digital art exhibition catalog cover, a visitor taps anywhere on the artwork to send out a ripple, active ripples are capped, and each fades back to the original cover for reading beyond the gallery."),
      copy("触屏一体机上的主题乐园新项目海报屏，游客点按海报触发水波扰动，波纹从指尖向外扩散后恢复原图，适合排队区屏幕给游客一个即时的触摸反馈。", "On a touchscreen kiosk showing a theme park's new ride poster, a visitor taps the poster to send a water ripple out from the finger, and the picture returns to rest when the ripple fades for a quick touch response in the queue area."),
    ],
    limit: copy("示例只用二维切片模拟折射，不读取真实高度或流体数据。", "The demo simulates refraction with 2D slices and uses no real height or fluid data."),
    param: "ripples",
    tip: copy("拖动同时波纹滑块，从最小值调到最大值，检查点击处出现一圈波纹并向外扩散，画面切片随波形左右偏移后复原。", "Move the Active ripples slider from minimum to maximum and check that a ring expands from the tap while picture slices shift sideways with the wave and return to rest."),
    notes: [
      copy("舞台尺寸约 320×200px，使用圆角裁切。波纹以点击坐标为圆心扩散，最多同时存在 ripples 圈，每圈在约 1 秒内衰减到零。", "Use a roughly 320×200px rounded stage. Ripples expand from the tap point, keep at most ripples active, and each fades to zero in about one second."),
      copy("音乐封面需要可点按的水波反馈", "album artwork needs a tap response like rippling water"),
      copy("示例只用二维切片模拟折射，不读取真实高度或流体数据。", "The demo simulates refraction with 2D slices and uses no real height or fluid data."),
    ],
    related: [
      link("slide-to-confirm", "滑动确认按钮提供另一种节奏和动手反馈，可以接着比较。", "Slide to Confirm offers another pacing and hands-on feedback pattern to compare next."),
      link("adaptive-dropdown", "自适应导航下拉菜单提供另一种节奏和动手反馈，可以接着比较。", "Adaptive Dropdown Menu offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "slide-to-confirm": {
    scenarios: [
      copy("移动端 iOS、Android App 或 H5 收银台的付款与订单确认，用户滑动手柄越过设定距离才提交一次，减少误触付款或重复下单。", "In a mobile iOS, Android, or H5 checkout, require the knob to cross a set distance before confirming a payment or order once, reducing accidental or duplicate submissions."),
      copy("桌面端 SaaS 后台删除工作区、移除成员或清理项目的危险操作，用鼠标滑动或键盘提交完成确认，比单次点击更能防止误删。", "Guard destructive actions in desktop SaaS admin panels, such as deleting a workspace, removing a member, or clearing a project, with a mouse or keyboard confirmation instead of one click."),
      copy("医院自助打印机触控屏上的病历代印确认，需要把滑块拖过设定距离才打印报告，提前松手则弹回原位，减少误取他人病历的风险。", "On a hospital self-service printer touchscreen, printing a medical record requires dragging the handle past the threshold while an early release springs back, reducing accidental pickups."),
      copy("银行小程序的转账确认页，用户滑动滑块越过阈值后只提交一次转账，松手未到阈值会弹回，避免误触造成重复汇款。", "In a banking mini program transfer page, the knob must cross the threshold to submit the transfer once, and releasing earlier springs back to prevent duplicate payments."),
      copy("桌面端设备管理应用的批量恢复出厂设置，管理员用鼠标滑动确认条或使用键盘提交，完成后不再响应第二次拖动，防止误操作。", "In a desktop device management app, resetting a batch of devices to factory settings requires a mouse drag or keyboard submit, confirming exactly once to prevent mistakes."),
    ],
    limit: copy("示例确认后只切换本地状态，不执行真实付款或删除。", "The demo switches local state only and performs no real payment or deletion."),
    param: "distance",
    tip: copy("拖动确认阈值滑块，从最小值调到最大值，检查手柄停到右端并显示已确认，一次手势只计数一次。", "Move the Confirm threshold slider from minimum to maximum and check that the knob rests at the right end with a confirmed label, counting one submission per gesture."),
    notes: [
      copy("轨道高度为 height，手柄直径为 height 减 8px，两端各留 4px。有效行程为轨道宽度减 height。锁环跟手柄同步，达到 distance 百分比只提示松手，按松手位置确认，拉回则取消。", "Set the track height to height and the knob diameter to height minus 8px. Inset both ends by 4px. Travel equals track width minus height. Sync the lock ring with the knob. Show a release cue at distance percent and commit only if still past the threshold on release."),
      copy("删除项目前需要一次防误触确认", "deleting an item needs a deliberate confirmation"),
      copy("示例确认后只切换本地状态，不执行真实付款或删除。", "The demo switches local state only and performs no real payment or deletion."),
    ],
    related: [
      link("adaptive-dropdown", "自适应导航下拉菜单提供另一种节奏和动手反馈，可以接着比较。", "Adaptive Dropdown Menu offers another pacing and hands-on feedback pattern to compare next."),
      link("animated-tag-input", "标签输入与删除提供另一种节奏和动手反馈，可以接着比较。", "Animated Tag Input offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "adaptive-dropdown": {
    scenarios: [
      copy("桌面端设计工作室或建筑作品集的多分类导航，鼠标移到“住宅、商业、公共”等入口时下拉面板滑向当前项并调整宽度，靠近右侧边缘时向内翻转。", "On a desktop design studio or architecture portfolio navigation, slide and resize the dropdown panel for categories like residential, commercial, and public projects, flipping inward near the right edge."),
      copy("桌面端开发者工具或 SaaS 官网的顶部分组菜单，把文档、API 与更新日志收进一行导航，展开时按菜单项数量调整面板宽度且不超出页面边界。", "Use it for grouped top navigation on a desktop developer tool or SaaS site, fitting docs, API, and changelog menus into one row while sizing each panel to its entries and the page edge."),
      copy("平板端精品酒店官网的“客房、餐饮、水疗”分类导航，手指点按另一个分类时下拉面板滑到它下方并按菜单条目调整宽度，适合条目数量不同的几组菜单。", "On a tablet boutique hotel website, tapping between room, dining, and spa categories slides the dropdown beneath the chosen item and resizes it to fit each menu, so groups with different entry counts stay tidy."),
      copy("商场触摸屏导览机的“楼层、品牌、服务”导航，游客点按某一项后对应菜单展开，面板靠近屏幕右缘时向内对齐而不越界，适合导览机两侧的入口。", "On a mall touchscreen directory kiosk, visitors tap a floor, brand, or service item to open its menu, and the panel aligns inward near the right edge so entries on both sides of the screen stay usable."),
      copy("嵌入式页面里的航司代理商门户顶部菜单，把“退改、行李、团体票”收进一行，点按分类时面板随条目数量改变宽度，方便代理商在一行导航里切换政策菜单。", "In an embedded page for an airline agent portal, the top menu groups changes, baggage, and group tickets in one row, and each pressed category resizes the dropdown to its entries so agents can switch policy menus in a single line."),
    ],
    limit: copy("示例只演示三项导航与各自菜单，不负责路由跳转。", "The demo covers three nav items and their menus without routing."),
    param: "itemCount",
    tip: copy("拖动导航项数量滑块，从最小值调到最大值，检查下拉面板移动到新项下方，宽度适配菜单且边缘仍在舞台内。", "Move the Nav item count slider from minimum to maximum and check that the dropdown moves under the new item, resizes to its menu, and stays inside the stage."),
    notes: [
      copy("导航一行排开，触发器高 36px，面板放在下方 6px 处，宽为 width 且最大不超过舞台宽度，靠近右缘时让面板右对齐。", "Lay nav triggers in one row at 36px tall. Place the panel 6px below, width wide but never wider than the stage, right-aligning it near the right edge."),
      copy("作品集导航要在多类项目间切换下拉内容", "a portfolio navigation needs a dropdown that changes content between categories"),
      copy("示例只演示三项导航与各自菜单，不负责路由跳转。", "The demo covers three nav items and their menus without routing."),
    ],
    related: [
      link("animated-tag-input", "标签输入与删除提供另一种节奏和动手反馈，可以接着比较。", "Animated Tag Input offers another pacing and hands-on feedback pattern to compare next."),
      link("particle-text", "文字粒子聚散提供另一种节奏和动手反馈，可以接着比较。", "Particle Text offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "animated-tag-input": {
    scenarios: [
      copy("桌面端内容管理系统或博客编辑器的文章标签输入框，按加入顺序排列多个主题标签，达到上限时给出提示，方便编辑整理分类。", "In a desktop CMS or blog editor, collect topic labels in insertion order and show a limit message when full so editors can organize an article's categories."),
      copy("移动端 H5 筛选面板或工单 App 的条件标签，点选生成可删除的标签，中文输入法组字期间不会误提交未完成的文字。", "Use it for removable filter chips in a mobile H5 filter panel or ticket app, where Chinese input method composition does not submit unfinished text."),
      copy("平板端图书馆馆员编目应用的图书主题标签栏，输入分类词后按回车加入，按加入顺序排列，删掉一个后其余标签平滑补位。", "In a tablet cataloging app for librarians, add subject tags one by one with Enter, keep them in insertion order, and close the gap smoothly when a tag is removed."),
      copy("桌面端邮件应用的联系人分组编辑，按回车逐个添加组名，达到上限时给出限制提示，方便整理联系人筛选条件。", "In a desktop mail app's contact editor, press Enter to add group labels and show the limit message once the maximum is reached."),
      copy("微信小程序摄影社群的活动报名页，填写擅长题材并按回车生成标签，中文输入法组字期间不会误加半截词。", "In a WeChat mini program for photography meetup signups, let members type a specialty and press Enter to add a tag while Chinese input method composition never submits half-finished text."),
    ],
    limit: copy("示例只维护输入框里的标签，不负责去重或保存。", "The demo keeps tags in local input state and leaves deduplication or saving to the host."),
    param: "maxTags",
    tip: copy("拖动标签上限滑块，从最小值调到最大值，检查新标签缩放淡入，删除后其余标签在 enterMs 内平滑补位。", "Move the Tag limit slider from minimum to maximum and check that the new tag scales and fades in, and remaining tags close the gap within enterMs after a removal."),
    notes: [
      copy("输入容器宽占舞台，标签在 32px 高的行内换行排列，间距为 gap，单个标签最大宽度 140px 并裁切过长文字。", "Fill the stage width. Tags wrap in a 32px-tall flow with a gap between them, cap each tag at 140px, and truncate longer text."),
      copy("文章编辑器需要输入多个主题标签", "an article editor needs several topic tags"),
      copy("示例只维护输入框里的标签，不负责去重或保存。", "The demo keeps tags in local input state and leaves deduplication or saving to the host."),
    ],
    related: [
      link("particle-text", "文字粒子聚散提供另一种节奏和动手反馈，可以接着比较。", "Particle Text offers another pacing and hands-on feedback pattern to compare next."),
      link("variable-font-hover", "可变字体跟随提供另一种节奏和动手反馈，可以接着比较。", "Variable Font Hover offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "particle-text": {
    scenarios: [
      copy("桌面端品牌活动官网或新品发布页的开场主标题，粒子先扩散再聚成产品名，屏幕阅读器只读完整原文，适合沉浸式首屏。", "On a desktop campaign or product launch hero, scatter particles before gathering them into the product name while screen readers receive the source word once."),
      copy("移动端 H5 互动展馆或音乐节页面的章节标题，点按后粒子散开再重新聚合，为每个章节提供一次清晰的入场强调。", "Use it for chapter titles in a mobile H5 interactive exhibition or music festival, where a tap scatters and regathers particles to mark each section."),
      copy("科技展厅的触摸屏入口，访客点按后粒子散开，再聚成展会的短主题词，引导观众进入主展区。", "On a science exhibition kiosk, let visitors tap to scatter the particles and regather them into a short expo theme word as a gateway to the main hall."),
      copy("桌面端游戏启动器的开幕画面，载入完成后粒子先扩散再聚成资料片名称，玩家点按可再散开重聚。", "In a desktop game launcher, scatter particles before they gather into the expansion title at startup and let players tap to scatter and regather it."),
      copy("嵌入在品牌营销落地页里的周年庆互动区，访客点按让粒子散开又聚成短纪念词，屏幕阅读器只读一次原文。", "On an anniversary section embedded in a brand campaign page, scatter and regather particles into a short slogan on tap while screen readers receive the source line once."),
    ],
    limit: copy("示例使用固定拉丁词，中文或更长文案需要调整字号与粒子数。", "The demo uses a fixed Latin word. Chinese or longer copy needs a different font size and particle count."),
    param: "count",
    tip: copy("拖动粒子数量滑块，从最小值调到最大值，检查粒子向外散开并减速，随后在 gatherMs 内重新聚成原文字。", "Move the Particle count slider from minimum to maximum and check that particles burst outward, slow down, and regroup into the original word within gatherMs."),
    notes: [
      copy("画布约 320×180px，示例词居中，粒子半径 1.5px，目标点来自文字像素采样，散开距离限制为 scatter 像素。", "Use a 320×180px canvas with a centered sample word, 1.5px particles, targets sampled from text pixels, and burst offsets capped at scatter pixels."),
      copy("开场标题需要粒子聚成品牌词", "an opening title should assemble particles into a brand word"),
      copy("示例使用固定拉丁词，中文或更长文案需要调整字号与粒子数。", "The demo uses a fixed Latin word. Chinese or longer copy needs a different font size and particle count."),
    ],
    related: [
      link("variable-font-hover", "可变字体跟随提供另一种节奏和动手反馈，可以接着比较。", "Variable Font Hover offers another pacing and hands-on feedback pattern to compare next."),
      link("elastic-tabs", "弹性标签指示条提供另一种节奏和动手反馈，可以接着比较。", "Elastic Tabs offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "variable-font-hover": {
    scenarios: [
      copy("桌面端字体商店或设计工作室官网的大标题，鼠标靠近某个字母时按距离插值字重与宽度，变化不会挤动相邻行。", "On a desktop type foundry or design studio headline, vary weight and width by pointer distance per character without reflowing neighboring lines."),
      copy("平板外接键盘与指针的字形互动展页或品牌字体试玩区，指针经过时局部字体变化，聚焦后也能用方向键逐字体验。", "Use it for an interactive type exhibit or brand font preview on a tablet with a keyboard and pointer, where focus enables arrow-key exploration too."),
      copy("桌面端演示文稿应用的字体选择面板，鼠标移过标题预览时附近字符逐渐变粗变宽，预览字号不变，相邻行也不会被挤动。", "In a desktop presentation app's font picker, move the pointer over the title preview so nearby characters grow heavier and wider while the sample size holds and neighboring rows stay put."),
      copy("嵌入在品牌规范评审门户里的字标展示页，评审人用鼠标划过字母查看粗细与宽度变化，网格排版保持稳定。", "On a wordmark showcase embedded in a brand review portal, let reviewers sweep the pointer over letters to see weight and width shift while the layout grid stays steady."),
      copy("桌面端网页的招聘官网字标区，鼠标靠近字母时字重和宽度按距离变化，方便求职者看清字体风格，同时不推动下方职位列表。", "On a desktop web recruiting site, let the employer wordmark thicken and widen near the pointer so candidates notice the typeface without the job list moving."),
    ],
    limit: copy("示例用字重和水平缩放模拟可变轴，未加载可变的宽度轴。", "The demo simulates variable axes with weight and horizontal scaling, without loading a width-axis font."),
    param: "weight",
    tip: copy("拖动最大字重滑块，从最小值调到最大值，检查靠近指针的字符逐渐加粗并变宽，后方字符回落到默认样式。", "Move the Peak weight slider from minimum to maximum and check that characters near the pointer grow heavier and wider while those left behind ease back to normal."),
    notes: [
      copy("标题占满舞台一行，每个字符用独立内联块包裹，布局宽度不变，水平缩放以字符中心为原点，影响半径约 70px。", "Set the word across one stage row. Wrap each character in its own inline block, preserve layout width, scale horizontally from the character center, and use a 70px influence radius."),
      copy("字体展示页要让每个字符对指针作出反应", "a type specimen should react character by character to the pointer"),
      copy("示例用字重和水平缩放模拟可变轴，未加载可变的宽度轴。", "The demo simulates variable axes with weight and horizontal scaling, without loading a width-axis font."),
    ],
    related: [
      link("elastic-tabs", "弹性标签指示条提供另一种节奏和动手反馈，可以接着比较。", "Elastic Tabs offers another pacing and hands-on feedback pattern to compare next."),
      link("segmented-slider", "分段滑块提供另一种节奏和动手反馈，可以接着比较。", "Segmented Slider offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "elastic-tabs": {
    scenarios: [
      copy("桌面端 SaaS 产品页的“概览、功能、定价”三个内容分区，切换时指示条先拉长再回弹到新标签宽度，下方只显示当前面板，适合功能较多的产品介绍。", "On a desktop SaaS product page with overview, features, and pricing sections, stretch the indicator during a switch and settle it under the selected tab while showing only one panel at a time."),
      copy("移动端 H5 个人作品集或旅行向导页的“作品、关于、联系”标签栏，手指点按切换内容，指示条贴合文字宽度并带轻微回弹，适合整理多个短分区。", "Use it for works, about, and contact tabs on a mobile H5 portfolio or travel guide, where tapping switches panels and the indicator rebounds into place under each short label."),
      copy("平板端博物馆导览应用的“展品、地图、讲解”标签栏，点按切换后指示条先拉长再回弹到新标签下方，下面只显示对应展区内容，适合分区清楚的导览页。", "On a tablet museum guide app, tapping the exhibits, map, or audio tabs stretches the indicator before it settles under the new label while only that section's panel shows below, which suits clear content sections."),
      copy("微信小程序会员中心的“权益、订单、积分”标签栏，手指点按切换分区时指示条贴合中文标签宽度并带轻微回弹，适合三个常用分区的快速切换。", "In a WeChat mini program member center, tapping the benefits, orders, or points tabs moves the indicator with a slight stretch and rebound under each Chinese label, which suits frequent switching among three common sections."),
      copy("嵌入式页面里的品牌活动报名组件，用“日程、嘉宾、地点”三个标签切换信息，指示条回弹就位且每次只显示当前面板，适合活动信息分块展示。", "An embedded registration widget on a brand campaign page switches between schedule, speaker, and venue tabs, with the indicator stretching into place and one panel visible at a time for tidy event details."),
    ],
    limit: copy("示例只切换本地面板，不负责路由或数据加载。", "The demo switches local panels only and leaves routing or data loading to the host."),
    param: "duration",
    tip: copy("拖动移动时长滑块，从最小值调到最大值，检查指示条移动并先拉长 stretch 像素，在 duration 内回弹贴合目标标签宽度，面板同步切换。", "Move the Move duration slider from minimum to maximum and check that the indicator moves, stretches by stretch pixels, then rebounds to the target tab width within duration while the panel switches."),
    notes: [
      copy("标签栏高 40px，标签均分舞台宽度，指示条高 4px、圆角 2px，位于文字下方 6px。切换时宽度先增加 stretch 像素再回弹到目标标签宽度。", "Use a 40px-tall tab row with tabs sharing the stage width. Place a 4px indicator with 2px corners 6px under the labels. On switch, add stretch pixels to its width before settling at the new tab width."),
      copy("产品页需要在三个内容分区之间切换", "a product page should switch between three content sections"),
      copy("示例只切换本地面板，不负责路由或数据加载。", "The demo switches local panels only and leaves routing or data loading to the host."),
    ],
    related: [
      link("segmented-slider", "分段滑块提供另一种节奏和动手反馈，可以接着比较。", "Segmented Slider offers another pacing and hands-on feedback pattern to compare next."),
      link("draw-checkbox", "描边勾选复选框提供另一种节奏和动手反馈，可以接着比较。", "Drawn Checkbox offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "segmented-slider": {
    scenarios: [
      copy("移动端视频 App 或 H5 播放器的画质档位选择，用户在标清、高清、超清之间拖动，松手吸附到最近一档，当前清晰度文字同步更新。", "In a mobile video app or H5 player, let viewers drag between SD, HD, and Ultra HD quality steps; release snaps to the nearest level and updates the label."),
      copy("桌面端电商结账页的配送速度选择，或在线设计工具导出图片的分辨率选择，档位数量控制在三到五个，鼠标拖动和键盘都能完成。", "Use it on a desktop checkout for delivery speed or an online design tool for export resolution, keeping three to five stops that work with mouse drag and keyboard input."),
      copy("平板端智能家居应用的扫地机器人控制页，用户在静音、标准、强力三档吸力之间拖动，松手吸附到最近一档，当前档位文字同步更新。", "In a tablet smart home app for a robot vacuum, drag between Quiet, Standard, and Boost suction levels, and release snaps to the nearest stop while the label updates."),
      copy("桌面端 3D 打印切片应用的填充密度选择，鼠标在稀疏、适中、致密之间拖动滑块，松手吸附并更新当前档位，键盘同样可以操作。", "In a desktop 3D printing slicer, drag the infill density knob between sparse, medium, and dense stops, and release snaps to a stop while keyboard input works too."),
      copy("自助洗车机触控屏的清洗模式选择，车主在快洗、标准和精洗之间拖动滑块，松手吸附到对应档位并显示当前模式。", "On a self-service car wash kiosk touchscreen, drivers drag between Quick, Standard, and Deluxe wash modes, and release snaps to the selected stop with the label updated."),
    ],
    limit: copy("示例只改变本地档位，不绑定真实设置项。", "The demo changes a local level and writes no real setting."),
    param: "duration",
    tip: copy("拖动吸附时长滑块，从最小值调到最大值，检查松手后滑块在 duration 内吸附到最近的分段中心，上方文字同步显示该档位。", "Move the Snap duration slider from minimum to maximum and check that within duration the knob snaps to the closest segment center and the label above shows that level."),
    notes: [
      copy("轨道占满舞台宽度，等高为 height 的圆角滑块，轨道等分为 segments 段，滑块宽为单段宽度减 4px，松手后中心吸附到最近分段中心。", "Span the stage with a track whose rounded knob is height tall. Divide it into segments equal slots, make the knob 4px narrower than a slot, and snap its center to the nearest slot center on release."),
      copy("画质设置需要在几个档位间选择", "a quality setting should choose among a few levels"),
      copy("示例只改变本地档位，不绑定真实设置项。", "The demo changes a local level and writes no real setting."),
    ],
    related: [
      link("draw-checkbox", "描边勾选复选框提供另一种节奏和动手反馈，可以接着比较。", "Drawn Checkbox offers another pacing and hands-on feedback pattern to compare next."),
      link("radial-progress", "环形进度提供另一种节奏和动手反馈，可以接着比较。", "Radial Progress offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "draw-checkbox": {
    scenarios: [
      copy("移动端待办、习惯打卡或购物清单 App 的 H5 页面，点按时勾号沿路径描出并填充底色，取消时先收回勾号，完成状态清楚可见。", "In a mobile H5 todo, habit tracker, or shopping list, a tap draws the check and fills the box, while unticking retracts the check first so completion is easy to read."),
      copy("桌面端后台设置或团队权限清单里的偏好项，用描边勾选强调已启用选项，键盘切换和减少动态效果下直接显示终态。", "Use it for preference rows in desktop admin settings or team permission lists, where the drawn check marks enabled options and keyboard and reduced motion still switch to the end state."),
      copy("平板端课堂点名应用的名单页，老师点按学生姓名前的方框，勾号沿路径描出并填充底色，取消时先收回勾号，缺勤记录一目了然。", "In a tablet classroom attendance list, the teacher taps a box beside a student's name so the check draws along its path and fills the box, with unticking retracting the check first."),
      copy("家庭药箱小程序的服药打卡清单，点按“已服用”后勾号描边出现，取消时先收回再清空底色，帮助家人确认当天用药。", "In a family medicine cabinet mini program, tapping Taken draws the check and fills the box, and unticking retracts it before clearing, making daily doses easy to confirm."),
      copy("桌面端播客制作人的剪辑检查清单，用描边勾选标记已完成的步骤，键盘切换与减少动态效果下直接显示最终勾选状态。", "In a desktop podcast producer's editing checklist, drawn checks mark finished steps, and keyboard toggles or reduced motion show the final state directly."),
    ],
    limit: copy("示例只维护一个本地勾选状态，不提交表单。", "The demo keeps one local checked state and submits no form."),
    param: "size",
    tip: copy("拖动方框边长滑块，从最小值调到最大值，检查勾选时底色填充、勾号在 drawMs 内沿路径画出，取消时勾号先收回再清空底色。", "Move the Box size slider from minimum to maximum and check that checking fills the box and draws the check within drawMs, while unticking retracts the check before clearing the fill."),
    notes: [
      copy("方框边长 size，圆角 8px，勾号路径在约 18×14px 区域内以 3px 圆头描边绘制，勾选时方框先放大约 bounce 倍再回到 1。", "Use a square of size with 8px corners. Draw a 3px round check within about 18×14px, and on check scale the box to bounce before returning to 1."),
      copy("待办清单需要清楚的勾选反馈", "a todo list needs clear completion feedback"),
      copy("示例只维护一个本地勾选状态，不提交表单。", "The demo keeps one local checked state and submits no form."),
    ],
    related: [
      link("radial-progress", "环形进度提供另一种节奏和动手反馈，可以接着比较。", "Radial Progress offers another pacing and hands-on feedback pattern to compare next."),
      link("corner-peel", "贴纸卷角提供另一种节奏和动手反馈，可以接着比较。", "Corner Peel offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "radial-progress": {
    scenarios: [
      copy("桌面端 SaaS 新手设置或个人资料页的资料完整度，圆环从顶部顺时针增长到对应百分比，数字始终水平放在中心，帮助用户看到还缺哪些资料。", "On a desktop SaaS setup or profile page, grow a completion ring clockwise from the top with the percentage always level in the center so users see how much profile data is left."),
      copy("移动端 H5 健身打卡或学习目标页的单步进度，点按记录一次进度后圆环增加，超过上限保持满环并停止计时，适合每日目标和课程完成度。", "Use it for daily fitness check-ins or a learning goal in a mobile H5 app, advancing the ring on each tap and holding it full with the timer stopped once the cap is reached."),
      copy("小程序每日饮水记录页的完成环，用户点按圆环记录一杯水，弧线从顶部顺时针增长，达到目标后保持满环并停止计时，帮助用户看到每日饮水进度。", "On the daily water log page of a mini program, each tap on the ring logs a glass as the arc grows clockwise from the top, then holds full with the timer stopped at the goal so daily progress stays clear."),
      copy("平板端咖啡店会员的集章卡，店员每点按一次圆环就记上一杯，圆心数字保持水平，集满十杯后停在满环，方便确认集章进度。", "On a tablet loyalty card for a coffee shop, staff tap the ring once per cup and the number stays level in the center until the tenth stamp holds the ring full, making stamp progress easy to confirm."),
      copy("科技馆触摸屏答题展项的进度环，参观者点按圆环推进一题，弧线平滑增长且圆心数字同步变化，适合逐题推进的互动答题。", "On a science museum touchscreen quiz station, visitors tap the progress ring to advance one question while the arc grows smoothly and the center number updates in step for a quiz that advances one question at a time."),
    ],
    limit: copy("示例只维护百分比，不表示真实任务进度。", "The demo keeps a percentage only and reflects no real task state."),
    param: "size",
    tip: copy("拖动圆环直径滑块，从最小值调到最大值，检查每次点按增加 25%，弧线在 tickMs 内平滑伸长，圆心百分比同步更新。", "Move the Ring diameter slider from minimum to maximum and check that each tap adds 25%, the arc grows within tickMs, and the center percentage updates."),
    notes: [
      copy("圆环直径 size，描边 stroke，半径取直径减描边后的一半，弧长按百分比映射，起点在 12 点方向，数字位于圆心且不随弧线旋转。", "Use a ring of size with stroke width. Its radius is half of size minus stroke. Map progress onto the circumference clockwise from 12 o'clock, keeping the number level at the center."),
      copy("个人资料页需要展示资料完整度", "a profile page should show completion progress"),
      copy("示例只维护百分比，不表示真实任务进度。", "The demo keeps a percentage only and reflects no real task state."),
    ],
    related: [
      link("corner-peel", "贴纸卷角提供另一种节奏和动手反馈，可以接着比较。", "Corner Peel offers another pacing and hands-on feedback pattern to compare next."),
      link("swipe-to-delete", "左滑删除行提供另一种节奏和动手反馈，可以接着比较。", "Swipe to Delete Row offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "corner-peel": {
    scenarios: [
      copy("移动端 H5 票务或优惠券页面的电子票卡片，手指从右下角揭开票面查看背面的入场说明，松手超过一半翻面，提前松手则贴回原位。", "On a mobile H5 event ticket or coupon card, peel the lower corner to reveal entry notes on the back; release past halfway to flip or earlier to settle flat."),
      copy("桌面端或平板摄影画册网站的图片卡片，用鼠标或触屏揭开标题、拍摄地点等说明，下面的页面保持不动，适合明信片和作品集浏览。", "Use it for photo cards in a desktop or tablet photo book site, where a mouse or touch peel reveals the caption or shooting location while the page underneath stays put."),
      copy("平板端酒店礼宾指南 H5 的欢迎卡，住客从右下角揭开卡片查看背面的餐厅营业时间，松手超过一半翻面，提前松手则贴回原位。", "On a tablet H5 hotel concierge guide, guests peel the welcome card from the lower right to read dining hours on the back, with a release past halfway flipping it and an earlier release settling flat."),
      copy("咖啡店会员小程序的会员卡页，顾客从右下角揭开卡面查看积分规则与权益说明，松手超过一半翻面，下面的卡片保持不动。", "In a coffee shop membership mini program, peel the member card corner to reveal points rules and benefits on the back, with the page underneath staying put."),
      copy("桌面端电子书阅读器的书籍封面卡片，读者用鼠标从右下角揭开封面查看封底简介，超过一半翻面，不足一半则贴回原位。", "In a desktop ebook reader, readers drag the lower right corner of a book cover to see the back blurb, flipping past halfway or settling flat before that."),
    ],
    limit: copy("示例只演示一张本地图卡，不请求远程图片。", "The demo uses one local card and requests no remote image."),
    param: "corner",
    tip: copy("拖动卷角尺寸滑块，从最小值调到最大值，检查卷角跟随指针掀起并露出背面，越过一半行程松手后翻面，否则弹回正面。", "Move the Corner size slider from minimum to maximum and check that the corner lifts with the pointer to expose the back, then flips after release past halfway or returns to the front otherwise."),
    notes: [
      copy("卡片约 300×180px，右下角热点为 corner 像素见方，拖动投影到对角方向的行程限制为 peel，卷角用三角渐变表现并露出背面层。", "Use a roughly 300×180px card with a corner hotspot of corner pixels. Project drag travel onto the diagonal and cap it at peel, rendering a folded triangle over the back layer."),
      copy("票券卡片要隐藏背面使用说明", "a ticket card should hide instructions on its back"),
      copy("示例只演示一张本地图卡，不请求远程图片。", "The demo uses one local card and requests no remote image."),
    ],
    related: [
      link("swipe-to-delete", "左滑删除行提供另一种节奏和动手反馈，可以接着比较。", "Swipe to Delete Row offers another pacing and hands-on feedback pattern to compare next."),
      link("cursor-trail", "指针拖尾提供另一种节奏和动手反馈，可以接着比较。", "Pointer Trail offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "swipe-to-delete": {
    scenarios: [
      copy("移动端邮件客户端或消息 App 的收件箱列表，向左滑动一行露出行尾删除按钮，打开一行会自动收回其他行，删除后下方条目平滑补位。", "In a mobile mail client or messaging app inbox, swipe a row left to reveal delete at the end, automatically close any other open row, and let later rows slide up after deletion."),
      copy("平板端云盘文件列表或仓库盘点 App 的窄屏模式，用横向滑动露出删除操作，行高固定，适合触屏现场快速整理条目。", "Use it in a tablet cloud drive list or inventory app in a narrow layout, revealing delete with a horizontal swipe so on-site staff can tidy entries quickly on touch."),
      copy("购物车小程序里，顾客向左滑动一行商品露出删除按钮，滑过阈值后保持打开，提前松手则弹回，打开新行时其他行自动收回。", "In a shopping cart mini program, swipe a product row left to expose delete, and it stays open past the threshold or springs back earlier while other open rows close."),
      copy("护士站触控终端的待办列表，护士向左滑动一行任务露出删除按钮，删除后下方条目平滑补位，方便交接班前清理已完成事项。", "On a nurse station touchscreen task list, swipe a row left to reveal delete and let later rows slide up after removal so shifts can tidy finished items."),
      copy("桌面端订阅阅读应用的收件箱，鼠标向左拖动一行订阅源露出删除按钮，打开一行时其他行自动收回，删除后列表平滑补位。", "In a desktop feed reader inbox, drag a subscription row left with the mouse to reveal delete, close other open rows automatically, and slide later rows up after deletion."),
    ],
    limit: copy("示例只删除本地列表项，不持久化数据。", "The demo removes local rows only and stores no data."),
    param: "threshold",
    tip: copy("拖动确认阈值滑块，从最小值调到最大值，检查行内容停靠到操作区，删除按钮可点按，点按后该行收起并从列表移除。", "Move the Confirm threshold slider from minimum to maximum and check that the row rests open, the delete button becomes pressable, and pressing it collapses and removes the row."),
    notes: [
      copy("行高 height，操作区宽 84px 固定在右侧，内容最大位移 96px，阈值按 96px 的 threshold 百分比计算，回弹与吸附均在 snapMs 内完成。", "Set row height to height and fix an 84px action area on the right. Content travel caps at 96px, and threshold is a percentage of that 96px. Return and snap both take snapMs."),
      copy("消息列表需要快速滑动删除", "a message list needs fast swipe deletion"),
      copy("示例只删除本地列表项，不持久化数据。", "The demo removes local rows only and stores no data."),
    ],
    related: [
      link("cursor-trail", "指针拖尾提供另一种节奏和动手反馈，可以接着比较。", "Pointer Trail offers another pacing and hands-on feedback pattern to compare next."),
      link("flip-card-reveal", "点击翻面卡片提供另一种节奏和动手反馈，可以接着比较。", "Flip Card Reveal offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "cursor-trail": {
    scenarios: [
      copy("桌面端设计工作室或创意机构的作品集网站，鼠标划过封面时沿轨迹预览一组项目图片，帮助访客在进入详情前先感受风格。", "On a desktop design studio or creative agency portfolio, let the pointer trail preview a series of project images so visitors can sense the style before opening a case study."),
      copy("桌面端互动产品演示或在线白板网页，用间隔出现的光点标出指针经过的轨迹，帮助观众看清可拖动画布的移动范围和节奏。", "Use it in a desktop interactive product demo or online whiteboard, where spaced light dots trace the pointer so viewers can see the path and pace across a draggable canvas."),
      copy("桌面端网页的在线书法课程，鼠标在运笔演示区划过时留下逐渐淡出的光点轨迹，学员能看清起笔和收笔的移动节奏。", "On a desktop web calligraphy lesson, moving the pointer across the stroke demo leaves fading dots so students can follow the pace of each brush stroke."),
      copy("桌面端演示文稿应用的排练模式，讲师移动鼠标讲解图表时留下渐隐光点轨迹，帮助团队回看讲解时的移动节奏。", "In a desktop presentation app's rehearsal mode, a soft trail of fading dots follows the presenter's pointer across a chart so the team can review how the walkthrough moved."),
      copy("桌面端网页的编程课程代码走读页，讲师移动鼠标讲解流程图时，间隔出现的光点标出指针路径，方便学员跟上讲解顺序。", "On a desktop web programming course diagram walkthrough, spaced dots trace the pointer as the instructor explains a flow so students can follow the sequence."),
    ],
    limit: copy("示例只在舞台内绘制，不替换系统光标。", "The demo draws inside its stage only and never replaces the system cursor."),
    param: "count",
    tip: copy("调整数量上限，再切换图片拖尾比较疏密。", "Adjust the trail limit and switch to images to compare spacing."),
    notes: [
      copy("沿指针轨迹按距离采样，达到数量上限后替换最旧的一项。", "Sample the pointer path by distance and replace the oldest mark at the limit."),
      copy("创意工具页需要指针经过时的轨迹反馈", "a creative tool page wants pointer motion feedback"),
      copy("示例只在舞台内绘制，不替换系统光标。", "The demo draws inside its stage only and never replaces the system cursor."),
    ],
    related: [
      link("flip-card-reveal", "点击翻面卡片提供另一种节奏和动手反馈，可以接着比较。", "Flip Card Reveal offers another pacing and hands-on feedback pattern to compare next."),
      link("confetti-burst", "彩纸爆发提供另一种节奏和动手反馈，可以接着比较。", "Confetti Burst offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "flip-card-reveal": {
    scenarios: [
      copy("移动端 H5 活动票务或航空 App 的电子票卡，点按翻面查看入场须知和座位信息，卡片高度保持不变，读屏只读取当前朝上的内容。", "On a mobile H5 event ticket or airline app card, tap to flip to entry instructions and seat details while the height stays fixed and screen readers expose only the visible face."),
      copy("桌面端 SaaS 定价页的套餐卡片或团队官网成员卡，点击翻到背面查看权益清单、联系方式，适合信息较多但首屏需要保持整洁的页面。", "Use it for SaaS pricing plan cards or team profile cards on desktop, where a click reveals benefits or contact details without cluttering the first view."),
      copy("平板端博物馆导览应用的展品卡，点按翻面查看年代与出土地点，卡片高度保持不变，读屏只读取当前朝上的说明。", "In a tablet museum guide app, tap an exhibit card to flip to its date and provenance while the card height stays fixed and screen readers read only the visible face."),
      copy("日语学习小程序的单词卡，点按卡片翻面查看释义和例句，键盘和读屏用户只接触到当前朝上的一面，卡片高度不变。", "In a Japanese learning mini program, tap a vocabulary card to flip for meaning and example sentences while keyboard and screen reader users reach only the visible face."),
      copy("桌面端咖啡师培训应用的配方卡，点击翻到背面查看萃取步骤，适合在吧台培训时交替查看豆种和冲煮参数。", "In a desktop barista training app, click a recipe card to flip to brew steps so trainees can switch between bean details and brewing parameters at the bar."),
    ],
    limit: copy("示例使用两段本地文案，不加载头像或外部素材。", "The demo uses two local text blocks and loads no portraits or external assets."),
    param: "flipMs",
    tip: copy("拖动翻转时长滑块，从最小值调到最大值，检查卡片在 flipMs 内绕垂直轴翻到背面，背面文字在翻转后半段保持正向可读。", "Move the Flip duration slider from minimum to maximum and check that within flipMs the card turns to the back, where text stays upright and readable during the second half of the turn."),
    notes: [
      copy("卡片约 300×170px，翻转轴为垂直中线，透视距离 perspective，翻起时上移 lift 像素后回落，背面层预旋转 180° 以保持文字正向。", "Use a card of about 300×170px around a vertical center axis with perspective as its depth. Lift by lift pixels mid-turn and come back down. Pre-rotate the back layer 180 degrees so its text reads upright."),
      copy("团队介绍卡片要在背面显示联系方式", "a team card should show contact details on its back"),
      copy("示例使用两段本地文案，不加载头像或外部素材。", "The demo uses two local text blocks and loads no portraits or external assets."),
    ],
    related: [
      link("confetti-burst", "彩纸爆发提供另一种节奏和动手反馈，可以接着比较。", "Confetti Burst offers another pacing and hands-on feedback pattern to compare next."),
      link("progress-steps", "步骤条推进提供另一种节奏和动手反馈，可以接着比较。", "Progress Steps offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "confetti-burst": {
    scenarios: [
      copy("移动端习惯打卡、语言学习或健身 App 的 H5 完成页，点按打卡后纸片从按钮上方散开，给完成当日目标一个短促明确的庆祝。", "In a mobile H5 check-in, language learning, or fitness app, trigger a burst above the button when someone completes a daily goal for a brief, clear celebration."),
      copy("桌面端活动官网的抽奖按钮或表单提交成功页，点击后播放一次彩纸动画，适合营销落地页和在线课程结课场景，舞台边界会裁掉碎片。", "On a desktop campaign site raffle button or form success page, play one confetti burst for marketing landing pages and course completions, with pieces clipped to the stage."),
      copy("桌面端课堂答题应用在学生完成整套练习后显示“领取徽章”按钮，点击后纸片从舞台中心散开并受边界裁切，给通关一个明确庆祝。", "In a desktop classroom quiz app, a Claim Badge button after a full exercise set launches confetti from the stage center with pieces clipped to the stage as a clear celebration."),
      copy("儿童博物馆触控一体机的参观任务完成页，孩子点按“盖章完成”后彩纸从按钮上方散开，碎片只在展示区域内飘落。", "On a children's museum kiosk, tapping Stamp Complete on the visit task page sends confetti above the button with pieces falling inside the display area."),
      copy("婚礼请柬小程序的祝福提交页，宾客点按“送上祝福”后彩纸从舞台中心洒落，给线上送祝福增加一个短促的仪式感。", "In a wedding invitation mini program, guests press Send Wishes and watch confetti drop from the stage center for a brief moment of ceremony."),
    ],
    limit: copy("示例彩纸只出现在舞台画布内，不覆盖整个页面。", "The demo confines confetti to its stage canvas and does not cover the page."),
    param: "count",
    tip: copy("拖动彩纸数量滑块，从最小值调到最大值，检查一批彩纸向上喷出后向两边散开并下落，在 life 内旋转淡出。", "Move the Piece count slider from minimum to maximum and check that a batch shoots up, fans outward, falls, and fades within life while rotating."),
    notes: [
      copy("画布约 320×180px，发射点在按钮上方中心，纸片宽 6px 高 10px，初速度范围受 spread 影响，重力约 420px/s²，纸片边旋转边淡出。", "Use a 320×180px canvas with launch at the center above the button. Pieces are 6×10px, initial horizontal speed scales with spread, gravity is about 420px/s², and pieces rotate while fading."),
      copy("完成清单后需要一次庆祝反馈", "finishing a checklist should earn a quick celebration"),
      copy("示例彩纸只出现在舞台画布内，不覆盖整个页面。", "The demo confines confetti to its stage canvas and does not cover the page."),
    ],
    related: [
      link("progress-steps", "步骤条推进提供另一种节奏和动手反馈，可以接着比较。", "Progress Steps offers another pacing and hands-on feedback pattern to compare next."),
      link("gradient-text-sweep", "渐变扫光文字提供另一种节奏和动手反馈，可以接着比较。", "Gradient Text Sweep offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "progress-steps": {
    scenarios: [
      copy("桌面端电商结账流程的“配送、支付、完成”三步，已完成节点显示对勾、当前节点高亮、后续步骤降低对比度，下方表单随步骤同步切换。", "Use it in a desktop checkout with delivery, payment, and done steps, marking completed nodes with checks, highlighting the current one, and switching the form below in sync."),
      copy("移动端 H5 银行开户或保险投保引导的三步流程，点按操作后从“资料”走到“核验”再到“完成”，顶部步骤条保持固定，底部按钮高度稳定不跳动。", "Use it in a mobile H5 bank signup or insurance onboarding flow, moving from details to verification to done with the step bar fixed and the bottom button staying at a consistent height."),
      copy("机场自助值机触摸屏的“选座、行李、登机牌”三步，旅客点按下一步后连接线向右画出，已完成节点显示对勾，让旅客清楚知道还剩几步。", "On an airport self check-in touchscreen, travelers press next through seat, baggage, and boarding pass steps as the connector draws rightward and completed nodes show checks, so the remaining steps stay obvious."),
      copy("平板端牙科诊所的初诊登记引导，按“症状、病史、确认”推进时当前节点放大高亮，下方表单内容同步切换，适合初诊信息较多的引导。", "On a tablet dental clinic intake form, moving through symptoms, history, and confirmation enlarges and highlights the current node while the form below updates in sync for longer intake flows."),
      copy("嵌入式页面里的租车预订组件，把“取车、车型、加购”收进三段步骤条，点按下一步后后续节点保持低对比且底部按钮高度稳定，让预订流程在嵌入页里清楚分段。", "An embedded car rental booking widget walks through pickup, vehicle, and extras in three steps, keeping upcoming nodes subdued and the bottom button at a steady height so the flow reads clearly inside a host page."),
    ],
    limit: copy("示例只提供本地步骤内容和上一步与下一步按钮，不校验表单。", "The demo supplies local step copy plus back and next buttons and validates no fields."),
    param: "steps",
    tip: copy("拖动步骤数量滑块，从最小值调到最大值，检查当前节点放大并出现勾号，连接线在 lineMs 内从左向右画到新节点，下方内容同步切换。", "Move the Step count slider from minimum to maximum and check that the current node grows with a check, the connector draws to it within lineMs, and content below switches."),
    notes: [
      copy("步骤条水平排布，节点直径 nodeSize，连接线位于节点中心高度、粗 2px，最后一个节点右侧不留线，下方按钮保持固定高度。", "Lay steps out horizontally. Nodes are nodeSize wide, the 2px connector aligns with their center, and no line extends past the last node. Keep button height unchanged."),
      copy("结账流程需要展示配送、支付、完成三步", "a checkout flow should show delivery, payment, and done"),
      copy("示例只提供本地步骤内容和上一步与下一步按钮，不校验表单。", "The demo supplies local step copy plus back and next buttons and validates no fields."),
    ],
    related: [
      link("gradient-text-sweep", "渐变扫光文字提供另一种节奏和动手反馈，可以接着比较。", "Gradient Text Sweep offers another pacing and hands-on feedback pattern to compare next."),
      link("typewriter-dialog", "打字机对话提供另一种节奏和动手反馈，可以接着比较。", "Typewriter Dialog offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "gradient-text-sweep": {
    scenarios: [
      copy("桌面端 SaaS 落地页或 AI 产品官网的首屏主标题，鼠标悬停时一道高亮沿品牌词扫过，结束后停在完整的基础渐变上。", "On a desktop SaaS or AI product hero headline, sweep one highlight across the brand word on hover and end on the complete base gradient."),
      copy("移动端 H5 新品发布或音乐节活动海报页的品牌词，进入视口时扫光一次，减少动态效果时只保留静态渐变，不干扰阅读。", "Use it for a brand word on a mobile H5 launch or music festival poster, sweeping once on entry and keeping a still gradient for reduced motion."),
      copy("桌面端演示文稿应用的模板封面，鼠标移过活动短语时一道高亮从左向右扫过，结束后停在完整的基础渐变上。", "In a desktop presentation app's template cover, sweep a highlight across the campaign phrase on hover and settle on the full base gradient."),
      copy("嵌入在合作伙伴门户里的联名活动页眉，鼠标悬停时高亮带扫过品牌词一次，结束后停在完整的基础渐变上。", "On a co-branded header embedded in a partner portal, sweep one highlight across the brand word on hover and end on the complete base gradient."),
      copy("平板外接触控板的电子杂志封面，指针划过刊名时扫光一次，减少动态效果时只保留静态渐变，不干扰阅读。", "On a tablet magazine reader with a trackpad, sweep the highlight across the cover title when the pointer enters and keep a still gradient for reduced motion."),
    ],
    limit: copy("示例使用单行拉丁词，中文等宽变化需要调整字号。", "The demo uses one Latin word. Chinese copy with different widths needs a different font size."),
    param: "sweepMs",
    tip: copy("拖动扫光时长滑块，从最小值调到最大值，检查高亮带在 sweepMs 内从左侧扫到右侧，结束后文字停在完整基础渐变上。", "Move the Sweep duration slider from minimum to maximum and check that the band crosses from left to right within sweepMs and the word settles on its full base gradient."),
    notes: [
      copy("单行标题居中，字号约 44px、字重 700，使用 background-clip:text，高亮带宽度占文字宽度 width，从左向右移动一次，渐变角度由 angle 决定。", "Center one 44px line at weight 700 with background-clip:text. Let the highlight band span width percent of the word, move once from left to right, and use angle for the gradient direction."),
      copy("落地页主标题需要悬停时的金属光泽", "a landing page headline should catch a metallic sheen on hover"),
      copy("示例使用单行拉丁词，中文等宽变化需要调整字号。", "The demo uses one Latin word. Chinese copy with different widths needs a different font size."),
    ],
    related: [
      link("typewriter-dialog", "打字机对话提供另一种节奏和动手反馈，可以接着比较。", "Typewriter Dialog offers another pacing and hands-on feedback pattern to compare next."),
      link("split-flap-board", "翻页字牌提供另一种节奏和动手反馈，可以接着比较。", "Split-Flap Board offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "typewriter-dialog": {
    scenarios: [
      copy("桌面端客服 SaaS 或 AI 助手产品页的对话气泡，轮流打出常见提问，点按正在输入的句子会立即补全，再点一下切换到下一条。", "On a desktop customer support or AI assistant page, rotate common questions in a chat bubble; a tap completes the current sentence, and another moves to the next."),
      copy("移动端 H5 个人作品集或活动介绍页的短句轮播，依次展示三项技能或口号，减少动态效果时直接切换整句。", "Use it for short rotating lines on a mobile H5 portfolio or event intro, cycling through three skills or slogans and switching whole lines for reduced motion."),
      copy("商场服务台触摸屏的问答入口，气泡逐字打出常见问题，顾客点一下补全当前句，再点切换到下一条，赶时间也能快速看全。", "On a mall service desk touchscreen, rotate common questions in a typewriter bubble where one tap completes the line and the next moves on so hurried visitors can read it fast."),
      copy("桌面端客服应用的快捷回复测试区，点击气泡可立即补全正在输入的句子，再点一下进入下一条预设回复，方便新人熟悉话术。", "In a desktop support agent's saved reply tester, click the bubble to finish the line being typed and click again to erase and type the next reply during training."),
      copy("微信小程序健身工作室的首页标语，气泡轮换打出短句，点按可立刻写完整句，减少动态效果时直接切换下一句。", "In a WeChat mini program for a fitness studio, rotate opening slogans in a chat bubble with a tap to complete the current line and instant switches for reduced motion."),
    ],
    limit: copy("示例只使用本地短句，不连接真实对话服务。", "The demo uses local phrases only and connects to no chat service."),
    param: "typeMs",
    tip: copy("拖动单字时长滑块，从最小值调到最大值，检查正在打字时点按立即显示完整句子；已显示完整句时点按先逐字退格，停顿后在 typeMs 内逐字打出下一句。", "Move the Type speed slider from minimum to maximum and check that A press while typing completes the sentence. From a full sentence, a press erases it, pauses, then types the next sentence within typeMs per character."),
    notes: [
      copy("气泡约占舞台宽，高约 96px，文本单行最多 28 个字符，光标宽 2px 并跟随最后一个字符，气泡高度保持不变。", "Let the bubble span the stage at about 96px tall. Keep text on one line up to 28 characters. The 2px caret follows the last character while bubble height stays fixed."),
      copy("客服产品页需要气泡轮流展示常见提问", "a support product page should rotate common questions in a bubble"),
      copy("示例只使用本地短句，不连接真实对话服务。", "The demo uses local phrases only and connects to no chat service."),
    ],
    related: [
      link("split-flap-board", "翻页字牌提供另一种节奏和动手反馈，可以接着比较。", "Split-Flap Board offers another pacing and hands-on feedback pattern to compare next."),
      link("clip-reveal-headline", "拖动分割标题提供另一种节奏和动手反馈，可以接着比较。", "Drag Clip Headline offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "split-flap-board": {
    scenarios: [
      copy("桌面端演出场馆或行业大会官网的排期看板，每次切换一行六个字符的场次短码，上半片翻下、下半片翻上，提示下一场开始。", "On a desktop venue or conference schedule board, flip one six-character session code at a time with the top half falling and bottom half rising."),
      copy("移动端 H5 车站出发牌或复古主题咖啡店官网的特色饮品牌，固定字符格切换短句，每个字符按相同延迟依次翻动。", "Use it on a mobile H5 departure board or retro coffee shop menu, switching short phrases in fixed-width tiles with staggered flips."),
      copy("桌面端播客录制应用的场次码看板，点按让六个字符的场次短码从中间翻到下一组，上半片翻下、下半片翻上。", "In a desktop podcast recording app, show the session code on a six-tile split-flap board and flip to the next code when the producer clicks ahead of the next take."),
      copy("平板端精酿酒吧的吧台酒单牌，点按在六字符酒款代号之间切换，字符格宽度保持不变，方便顾客看当日限定。", "On a tablet menu board at a craft beer bar, tap to flip six-character keg codes for today's rotating taps while tile widths stay fixed."),
      copy("会展中心触控导航屏的论坛场次牌，点按六个字符的场次短码翻到下一场，提示观众切换会场。", "On a touchscreen wayfinding kiosk at a convention center, tap a six-character session code on the schedule board to flip to the next talk."),
    ],
    limit: copy("示例只显示六格拉丁字符，不处理中文或更长句子。", "The demo shows six Latin tiles and does not handle Chinese or longer lines."),
    param: "flipMs",
    tip: copy("拖动翻转时长滑块，从最小值调到最大值，检查每个字符依次从中间翻开，上半片先落下、下半片翻起，在 flipMs 后显示新短句。", "Move the Flip duration slider from minimum to maximum and check that tiles flip from the middle in sequence, top halves falling first and bottom halves rising, showing the new phrase after flipMs."),
    notes: [
      copy("字符格宽约 28px、高 40px，最多 chars 格，整行居中，翻片以水平中线为轴，每个字符延迟 stagger 毫秒开始。", "Use tiles about 28×40px, at most chars wide, centered as a row. Hinges sit on the horizontal midline, and each tile starts stagger milliseconds after the previous one."),
      copy("演出排期页需要翻牌时刻表", "an event schedule needs a flipping timetable"),
      copy("示例只显示六格拉丁字符，不处理中文或更长句子。", "The demo shows six Latin tiles and does not handle Chinese or longer lines."),
    ],
    related: [
      link("clip-reveal-headline", "拖动分割标题提供另一种节奏和动手反馈，可以接着比较。", "Drag Clip Headline offers another pacing and hands-on feedback pattern to compare next."),
      link("cursor-invert-text", "指针反色文字提供另一种节奏和动手反馈，可以接着比较。", "Cursor Invert Text offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "clip-reveal-headline": {
    scenarios: [
      copy("桌面端设计系统官网的标题配色对比区，拖动分割线同时比较同一句标题在两套主题色下的呈现，适合展示双色品牌规范。", "On a desktop design system site, drag the divider to compare the same headline in two theme palettes and demonstrate a two-tone brand system."),
      copy("移动端 H5 品牌活动页的双色品牌词，手指横向拖动揭示另一层强调色，分割线和文字裁切边缘保持同步。", "Use it for a two-tone brand word on a mobile H5 campaign, where a horizontal finger drag reveals the accent layer while the divider and text clip stay aligned."),
      copy("平板端涂料门店的配色台，顾客横向拖动分割线，对比同一句标语在两套主题色下的效果，文字和分割边缘保持同步。", "On a tablet color station in a paint store, drag the divider across a slogan to compare two theme colors for the same line and keep the layout size unchanged."),
      copy("桌面端设计评审应用的标题对比区，用鼠标拖动分割线比较深色底层和强调色版本，文字尺寸和布局不跟着变化。", "In a desktop design review app, drag the divider across the headline to compare a dark base with an accent version while the frame around the text holds its size."),
      copy("展厅触摸屏的双色品牌口号，手指在标题上横向拖动揭示强调色一层，分割线与裁切边缘一起移动。", "On an exhibition touchscreen panel, let visitors drag horizontally across a two-tone brand line to reveal the accent layer as the divider tracks their finger."),
    ],
    limit: copy("示例只演示同一句文案的两种颜色，不切换图片。", "The demo compares two color versions of one phrase and switches no images."),
    param: "split",
    tip: copy("拖动初始分割滑块，从最小值调到最大值，检查分割线跟手移动，右侧强调层随分割线展开或收缩，两侧文字始终对齐。", "Move the Initial split slider from minimum to maximum and check that the divider tracks the pointer, the accent layer widens or narrows with it, and both text layers stay aligned."),
    notes: [
      copy("标题居中占舞台宽，字号约 36px，分割线贯穿标题高度，初始位置在宽度的 split 处，手柄宽高为 handleSize 像素并以分割线为中心。", "Center a roughly 36px headline across the stage. A divider spans the headline height, starts at split percent, and carries a centered handle of handleSize pixels."),
      copy("设计系统页需要对比两套标题配色", "a design system page should compare two headline palettes"),
      copy("示例只演示同一句文案的两种颜色，不切换图片。", "The demo compares two color versions of one phrase and switches no images."),
    ],
    related: [
      link("cursor-invert-text", "指针反色文字提供另一种节奏和动手反馈，可以接着比较。", "Cursor Invert Text offers another pacing and hands-on feedback pattern to compare next."),
      link("moving-underline-links", "滑动下划线链接提供另一种节奏和动手反馈，可以接着比较。", "Moving Underline Links offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "cursor-invert-text": {
    scenarios: [
      copy("桌面端创意工作室或摄影作品集的深色封面，鼠标移动时圆形聚光区域露出反色大标题，适合开场和章节封面。", "On a dark desktop creative studio or photography portfolio cover, move a circular spotlight to invert a large headline for an opening or chapter cover."),
      copy("展厅触控屏或桌面互动活动现场页的首屏大字，指针扫过时局部反色，圆形被舞台裁切，文字排版始终保持不动。", "Use it for a large interactive headline on an exhibition touchscreen or desktop event page, inverting text under the pointer while the stage clips the circle and typography stays fixed."),
      copy("桌面端音乐播放器的全屏歌词封面，鼠标移动时圆形聚光区域把歌名和深色背景一起反相，移开后恢复原样。", "In a desktop music player's full-screen lyric cover, move the pointer to invert the track title and dark backdrop inside a circular spotlight, then restore it when the pointer leaves."),
      copy("平板外接鼠标的摄影作品集封面，指针滑过深色章节标题时圆形区域局部反色，圆形被舞台裁切，文字排版不动。", "On a tablet photography portfolio cover with a mouse attached, sweep the pointer across a dark chapter title so the circular overlay inverts text and backdrop while the stage clips it."),
      copy("桌面端网页的独立游戏官网章节封面，鼠标扫过深色大标题时露出反色文字，离开后圆形淡出。", "On a desktop web game site, let the pointer reveal an inverted headline on a dark chapter cover and fade the circle after exit while the type stays fixed."),
    ],
    limit: copy("示例只反色舞台内的标题层，不读取页面底色。", "The demo inverts only the stage headline layer and does not sample the page background."),
    param: "radius",
    tip: copy("拖动圆形半径滑块，从最小值调到最大值，检查指针周围出现圆形反色区，区域内文字和背景同时反相，边缘按 softness 柔和过渡。", "Move the Circle radius slider from minimum to maximum and check that a circular inverse appears around the pointer, inverting text and background together with a softness edge."),
    notes: [
      copy("标题占舞台中心，圆形覆盖层直径由 radius 决定，边缘羽化 softness 像素，外环宽 ring 像素，差值混合层被舞台圆角裁切。", "Center the headline. The circular overlay has a radius, a softness feather, and a ring-wide outline. A difference-blended layer stays clipped by the rounded stage."),
      copy("深色封面标题需要跟随指针的反色聚光", "a dark cover needs an inverting spotlight that follows the pointer"),
      copy("示例只反色舞台内的标题层，不读取页面底色。", "The demo inverts only the stage headline layer and does not sample the page background."),
    ],
    related: [
      link("moving-underline-links", "滑动下划线链接提供另一种节奏和动手反馈，可以接着比较。", "Moving Underline Links offers another pacing and hands-on feedback pattern to compare next."),
      link("rotating-word-slot", "轮换词槽提供另一种节奏和动手反馈，可以接着比较。", "Rotating Word Slot offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "moving-underline-links": {
    scenarios: [
      copy("桌面端 SaaS 文档站或品牌官网页脚的三项导航，悬停或键盘聚焦时共享下划线平移并贴合当前项，指针离开后回到焦点项。", "In a desktop SaaS docs or brand footer with three links, one shared underline moves to the hovered or focused item and returns to the focused link when the pointer leaves."),
      copy("移动端 H5 帮助中心或长文详情页的章节目录，点按切换三个入口时下划线滑到当前章节，窄屏下也能看清阅读位置。", "Use it for section links in a mobile H5 help center or long article, sliding the underline under the active chapter so the reading position stays clear on a small screen."),
      copy("桌面端写作应用大纲栏的三项视图切换，鼠标悬停或键盘聚焦时共享下划线滑到当前项，切换后停在选中视图上。", "In a desktop writing app, slide one shared underline among three outline tabs on hover or keyboard focus so the active view is easy to track."),
      copy("平板端电子教材的单元标签页，手指点按三个单元标签时下划线滑到所选项，边框窄也能看清当前单元。", "On a tablet textbook reader, tap among three unit tabs and let the underline slide to the selected one so the current unit stays clear on a narrow screen."),
      copy("政务大厅自助查询机的三项服务入口，点按后下划线滑到对应入口，办事人能确认当前所在栏目。", "On a government service hall touchscreen, tap one of three service entries and move the underline to that item so visitors can confirm which section they are in."),
    ],
    limit: copy("示例只更新本地点击计数，不跳转到其他页面。", "The demo updates a local click count and navigates nowhere."),
    param: "thickness",
    tip: copy("拖动下划线粗细滑块，从最小值调到最大值，检查下划线从第一项平滑滑到第三项并匹配其宽度，原下划线同时离开。", "Move the Underline thickness slider from minimum to maximum and check that the underline slides from the first label to the third, matching its width, with no leftover line behind."),
    notes: [
      copy("三项链接水平均分舞台，行高 40px，下划线高 thickness，位于文字下方 offset 像素，宽度贴合当前项，初始停在第一项。", "Share the stage across three links in a 40px row. The underline is thickness wide, offset pixels under the labels, matches the active item width, and starts on the first item."),
      copy("页脚导航需要统一的下划线指示", "a footer nav needs one shared underline indicator"),
      copy("示例只更新本地点击计数，不跳转到其他页面。", "The demo updates a local click count and navigates nowhere."),
    ],
    related: [
      link("rotating-word-slot", "轮换词槽提供另一种节奏和动手反馈，可以接着比较。", "Rotating Word Slot offers another pacing and hands-on feedback pattern to compare next."),
      link("text-sticker-highlight", "荧光笔高亮提供另一种节奏和动手反馈，可以接着比较。", "Marker Highlight offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "rotating-word-slot": {
    scenarios: [
      copy("桌面端 SaaS 或 AI 产品官网首屏标题，在“整理、分析、生成”等动词之间轮换，展示同一工具能完成的不同任务。", "On a desktop SaaS or AI product hero, rotate verbs such as organize, analyze, and generate to show the different tasks one tool can handle."),
      copy("移动端 H5 个人作品集或招聘专题页的副标题，轮换展示三项技能或岗位关键词，暂停后从当前词继续并重新计时。", "Use it in a mobile H5 portfolio or recruiting page, rotating three skills or role keywords and resuming from the current word with a fresh interval after a pause."),
      copy("桌面端视频转码应用的状态标题，在 import、analyze、export 三个短词之间轮换，鼠标悬停可暂停，恢复后从当前词继续计时。", "In a desktop video transcoding app, rotate three short status words, import, analyze, and export, in a fixed slot and pause on hover while resuming from the current word."),
      copy("平板端健身房前台的课程招牌，在 yoga、cycling、strength 三个词之间轮换，点按可暂停，方便前台给顾客介绍。", "On a tablet at a gym front desk, rotate class types like yoga, cycling, and strength in the fixed slot, with a tap to pause while staff describe the schedule."),
      copy("商场导览触摸屏的副标题，在 dining、shopping、cinema 三个词之间轮换，点按暂停后停在当前词，高度固定不挤动下方楼层按钮。", "On a mall directory touchscreen, rotate sub-headline words for dining, shopping, and cinema and pause on tap without shifting the floor buttons below."),
    ],
    limit: copy("示例只轮换不超过 12 个字符的拉丁词，不处理换行。", "The demo rotates Latin words up to 12 characters and does not wrap them."),
    param: "holdMs",
    tip: copy("拖动停留时长滑块，从最小值调到最大值，检查旧词在 slideMs 内向上滑出、新词从下方滑入，随后停留 holdMs；点按后轮换停住，再点按从当前词恢复。", "Move the Hold time slider from minimum to maximum and check that the old word exits upward and the next enters from below within slideMs, then holds for holdMs. A press pauses, and another resumes from the current word."),
    notes: [
      copy("词槽高 1.25em，宽占舞台约 220px，最多 count 个词循环，每个词占满槽宽并居中，动画期间不改变行高。", "Set the slot to 1.25em tall and about 220px wide across the stage. Cycle up to count centered words at full slot width and keep the line height fixed during motion."),
      copy("首页标题需要轮换三个动词", "a home headline should rotate three verbs"),
      copy("示例只轮换不超过 12 个字符的拉丁词，不处理换行。", "The demo rotates Latin words up to 12 characters and does not wrap them."),
    ],
    related: [
      link("text-sticker-highlight", "荧光笔高亮提供另一种节奏和动手反馈，可以接着比较。", "Marker Highlight offers another pacing and hands-on feedback pattern to compare next."),
      link("spring-tooltip", "弹性跟随提示提供另一种节奏和动手反馈，可以接着比较。", "Spring Tooltip offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "text-sticker-highlight": {
    scenarios: [
      copy("桌面端 SaaS 定价页的“免费试用”或折扣短语，鼠标悬停时标记笔高亮从文字后方扫出，下层字距和行高保持不动。", "On a desktop SaaS pricing page, sweep a marker highlight behind a free trial or discount phrase on hover without changing tracking or line height."),
      copy("移动端 H5 在线课程介绍或新品卖点页的关键词，进入视口时标出核心短语，适合一行短句中的重点提示。", "Use it for a keyword in a mobile H5 course intro or product feature page, marking the core phrase when it enters view to emphasize one point in a short line."),
      copy("桌面端销售报价应用的优惠说明，鼠标悬停“限时八折”时高亮从左刷过文字下方，字距和行高保持不动。", "In a desktop sales quote app, sweep a marker highlight behind the limited-time discount phrase on hover without shifting tracking or line height."),
      copy("平板端销售演示文稿的客户证言页，外接键盘按 Tab 聚焦关键词短语时触发高亮，讲解时标出重点且不推动版面。", "On a tablet sales deck with a keyboard connected, tab focus to a customer proof point so the marker highlight marks the phrase during the pitch."),
      copy("嵌入在银行官网里的理财产品说明卡，鼠标悬停“费率减免”时高亮色块从文字后方扫过，下方按钮位置不变。", "On an investment product card embedded in a bank's site, highlight the fee waiver phrase on hover so readers notice it while the button below stays put."),
    ],
    limit: copy("示例只高亮一个短语，不处理跨行选区。", "The demo highlights one phrase and does not handle multi-line selections."),
    param: "duration",
    tip: copy("拖动刷过时长滑块，从最小值调到最大值，检查高亮层在 duration 内从文字左侧展开到右侧，文字始终在高亮前方，整体宽度不跳动。", "Move the Reveal duration slider from minimum to maximum and check that the marker expands from left to right within duration, glyphs stay in front, and total width never jumps."),
    notes: [
      copy("文字单行居中，高亮层高为文字高度的 thickness 百分比，底边对齐文字基线下方 4px，水平倾斜 skew 度，端帽圆角，位于文字层后。", "Center one line of text. The marker layer spans thickness percent of the text height, sits 4px below the baseline, tilts by skew degrees with rounded caps, and stays behind the glyphs."),
      copy("价格页需要突出免费试用短语", "a pricing page should emphasize the free trial phrase"),
      copy("示例只高亮一个短语，不处理跨行选区。", "The demo highlights one phrase and does not handle multi-line selections."),
    ],
    related: [
      link("spring-tooltip", "弹性跟随提示提供另一种节奏和动手反馈，可以接着比较。", "Spring Tooltip offers another pacing and hands-on feedback pattern to compare next."),
      link("masonry-filter", "筛选重排卡片墙提供另一种节奏和动手反馈，可以接着比较。", "Filtered Card Wall offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "spring-tooltip": {
    scenarios: [
      copy("桌面端代码或图片编辑器的图标工具栏，鼠标在三个图标按钮之间移动时说明气泡按弹性曲线跟随并调整宽度，靠近顶部边缘会自动翻到按钮下方。", "On a desktop code or image editor toolbar, let the hint bubble spring between three icon buttons and resize to its text, flipping below the button near the top edge."),
      copy("桌面端 SaaS 数据面板或图表工具的指标名称说明，鼠标或键盘焦点移到控制项时显示气泡，焦点离开工具栏后隐藏，帮助用户分辨相似的图标。", "Use it to explain metric or chart controls in a desktop SaaS dashboard, showing the bubble on pointer or keyboard focus and hiding it after focus leaves the toolbar."),
      copy("桌面端财务软件的报表工具栏，会计把指针移到三个图标按钮上时说明气泡沿弹性曲线跟随并随文字变宽，帮助分辨相似的报表图标。", "In the report toolbar of a desktop finance app, moving the pointer across three icon buttons lets the hint bubble follow on a spring curve and resize to its label, helping accountants tell similar icons apart."),
      copy("桌面端管理后台的订单操作栏，管理员用键盘 Tab 在三个图标按钮间切换焦点，气泡跟到当前按钮上方，焦点离开工具栏后隐藏，方便键盘操作时辨认图标。", "In a desktop admin console order toolbar, an administrator tabs through three icon buttons as the bubble springs above the focused one and hides after focus leaves the toolbar, keeping keyboard actions easy to identify."),
      copy("平板外接键盘的音频剪辑应用工具栏，用 Tab 键在三个按钮间移动焦点时提示气泡跟随，靠近栏位边缘时翻到按钮下方，适合外接键盘的剪辑工作流。", "With a keyboard attached to a tablet, the audio editing app moves focus across three toolbar buttons while the tooltip follows and flips below a button near the edge, which suits keyboard-driven editing."),
    ],
    limit: copy("示例只演示提示气泡，按钮不执行真实编辑操作。", "The demo shows tooltips only. The buttons perform no real editing."),
    param: "offset",
    tip: copy("拖动气泡间距滑块，从最小值调到最大值，检查气泡带着箭头从第一个按钮上方平滑移到第三个按钮上方，宽度适配文字且不跳回第一个按钮。", "Move the Tooltip offset slider from minimum to maximum and check that the bubble and arrow glide from above the first button to above the third, resizing to the label without jumping back."),
    notes: [
      copy("三个 40×40px 图标按钮居中排成一行，气泡高 30px，箭头宽高由 arrow 决定，气泡在按钮上方 offset 像素，靠近舞台顶部时改为下方显示。", "Center three 40×40px icon buttons in a row. The bubble is 30px tall with an arrow sized by arrow, offset above the button. Near the stage top, flip it below."),
      copy("编辑器工具栏需要说明三个图标按钮", "an editor toolbar should label three icon buttons"),
      copy("示例只演示提示气泡，按钮不执行真实编辑操作。", "The demo shows tooltips only. The buttons perform no real editing."),
    ],
    related: [
      link("masonry-filter", "筛选重排卡片墙提供另一种节奏和动手反馈，可以接着比较。", "Filtered Card Wall offers another pacing and hands-on feedback pattern to compare next."),
      link("scroll-progress-line", "滚动进度线提供另一种节奏和动手反馈，可以接着比较。", "Scroll Progress Line offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "masonry-filter": {
    scenarios: [
      copy("桌面端设计作品集或建筑案例墙的八张项目卡片，点按分类后保留的项目用位置过渡重新排布，容器高度跟随结果数量，退出的卡片不再进入键盘焦点顺序。", "On a desktop portfolio or architecture case wall with eight project cards, filter by category so remaining cards reposition with transforms, container height follows the result count, and removed cards leave the tab order."),
      copy("移动端 H5 模板商店或家居商品目录的双列卡片墙，按“海报、社媒、演示”等类型切换，卡片在窄屏中平滑换位，适合快速挑选可用素材。", "Use it on a two-column card wall in a mobile H5 template shop or home catalog, switching between poster, social, and presentation types while cards move smoothly into new positions."),
      copy("平板端食谱收藏应用的卡片墙，点按“早餐、快手菜、汤羹”筛选后保留的菜谱卡片滑到新位置，容器高度随结果数量收缩，适合按食材类型收窄菜谱。", "On a tablet recipe collection app, filtering by breakfast, quick meals, or soups glides the remaining cards into new slots while the container height follows the result count for narrowing recipes by meal type."),
      copy("桌面端摄影素材管理软件的双列素材墙，按“人像、风景、街拍”筛选时缩略图平滑换位，隐去的卡片退出后不再进入键盘焦点顺序，适合素材量大时缩小范围。", "In a desktop photo asset manager, filtering a two-column wall by portrait, landscape, or street moves thumbnails smoothly, and hidden cards leave the tab order once they exit so large libraries are easier to narrow."),
      copy("嵌入式页面里的二手房源推荐组件，买家点按“两居、三居、复式”分类后卡片重新排布，容器高度跟随剩余房源数量变化，方便按户型快速浏览。", "In an embedded resale listing widget, buyers press two-bedroom, three-bedroom, or duplex filters so cards reposition and the container height tracks how many homes remain for quick browsing by layout."),
    ],
    limit: copy("示例卡片仅显示本地标题与编号，不请求远程缩略图。", "The demo cards show local titles and numbers only and request no remote thumbnails."),
    param: "items",
    tip: copy("拖动卡片数量滑块，从最小值调到最大值，检查匹配的卡片移动到新行列位置，不匹配的卡片缩小淡出，重排在 duration 内完成且没有卡片重叠。", "Move the Card count slider from minimum to maximum and check that matching cards move to new row and column positions, others shrink and fade, and reflow finishes within duration without overlap."),
    notes: [
      copy("卡片两列排布，单卡高 58px，间隙 gap，最多 items 张卡片，分类标签在同一行，卡片宽按舞台减间隙后均分。", "Use two columns of 58px-tall cards with a gap between them and at most items cards. Keep category tabs on one row and split the stage width minus gap evenly."),
      copy("作品集需要按类别筛选八张项目卡", "a portfolio should filter eight project cards by type"),
      copy("示例卡片仅显示本地标题与编号，不请求远程缩略图。", "The demo cards show local titles and numbers only and request no remote thumbnails."),
    ],
    related: [
      link("scroll-progress-line", "滚动进度线提供另一种节奏和动手反馈，可以接着比较。", "Scroll Progress Line offers another pacing and hands-on feedback pattern to compare next."),
      link("scroll-velocity-skew", "滚动速度倾斜提供另一种节奏和动手反馈，可以接着比较。", "Scroll Velocity Skew offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "scroll-progress-line": {
    scenarios: [
      copy("桌面端在线帮助文档或课程讲义的长内容面板，顶部细线按滚动距离显示阅读进度，滚回顶部时进度归零，适合学生和读者定位章节。", "On a desktop help doc or course handout panel, show reading progress as a thin line along the top that returns to zero at the start so readers can locate their place."),
      copy("移动端 H5 服务条款、长篇攻略或使用说明面板，顶部进度线跟随滚动平滑前进，窄屏内也能清楚看到还剩多少内容。", "Use it in a mobile H5 terms page, long guide, or instruction panel, letting the top progress line advance smoothly with scroll so readers can judge how much remains on a small screen."),
      copy("桌面客户端电子书阅读器的附录面板，读者滚动词汇表时顶部细线随阅读距离前进，滚回开头时归零。", "In the appendix panel of a desktop e-book reader, a thin line along the top advances as readers scroll through the glossary and returns to zero at the start."),
      copy("微信小程序驾考学习页的法规条文面板，学员滑动查看长篇法条时，顶部进度线平滑前进，显示还剩多少内容。", "In the traffic law panel of a driving test study mini program, the progress line at the top advances smoothly as students scroll through long rules to show how much remains."),
      copy("政务大厅触屏办事终端的办事指南面板，市民滑动查看所需材料时，顶部细线显示当前读到的位置。", "On a government service kiosk's guide panel, the thin line at the top shows how far citizens have read as they scroll through the required documents."),
    ],
    limit: copy("示例只滚动内嵌面板，不记录整页滚动位置。", "The demo scrolls its embedded panel only and does not track page scroll."),
    param: "height",
    tip: copy("拖动进度线粗细滑块，从最小值调到最大值，检查顶部进度线平滑增长到约 50% 宽，颜色在滚动停止后稳定，不来回抖动。", "Move the Line height slider from minimum to maximum and check that the line grows smoothly to about 50% width and settles without jitter once scrolling stops."),
    notes: [
      copy("滚动面板约 320×170px，内含约 520px 高的文本，进度线固定在面板顶部，高 height，宽度按滚动比例，每帧按 smooth 限制接近目标的比例，光晕强度为 glow。", "Use a 320×170px scroll panel with about 520px of text. Fix the line at the top, height pixels tall, width at the scroll ratio, approaching the target by smooth each frame with glow strength."),
      copy("说明面板需要在顶部显示阅读进度", "an instruction panel should show reading progress along the top"),
      copy("示例只滚动内嵌面板，不记录整页滚动位置。", "The demo scrolls its embedded panel only and does not track page scroll."),
    ],
    related: [
      link("scroll-velocity-skew", "滚动速度倾斜提供另一种节奏和动手反馈，可以接着比较。", "Scroll Velocity Skew offers another pacing and hands-on feedback pattern to compare next."),
      link("scroll-gallery-drift", "滚动驱动横向画廊提供另一种节奏和动手反馈，可以接着比较。", "Scroll-Driven Gallery Drift offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "scroll-velocity-skew": {
    scenarios: [
      copy("桌面端设计工作室或创意机构作品集的文字项目清单，快速滚动时每行按速度产生倾斜和横向错位，减速后依靠阻尼回正。", "On a desktop design studio or agency work index, let each row tilt and shift sideways with scroll velocity, then settle back through damping as speed falls."),
      copy("移动端 H5 音乐节阵容或播客节目清单，滚动时行文字轻微倾斜呼应节奏，每行独立变换且不改变原有布局位置。", "Use it for a mobile H5 music festival lineup or podcast episode list, where rows tilt lightly with scroll rhythm in independent transforms without shifting layout positions."),
      copy("桌面端票务平台的演出列表，用户快速滚轮浏览时演出名称行随速度轻微倾斜，停下后靠阻尼回正。", "On a desktop ticketing site's show list, each title row tilts lightly with scroll speed as users spin the wheel and levels out through damping when scrolling stops."),
      copy("平板端独立电影节的排片表，观众快速滑动时每行片名产生倾斜和横向错位，减速后逐渐回正。", "On a tablet schedule for an independent film festival, each film row tilts and shifts sideways with quick swipes and settles back as speed drops."),
      copy("微信小程序健身工作室的课程价目表，会员快速滑过时各课程行随速度倾斜，停住后恢复原位，布局位置保持不变。", "In a fitness studio's class price list on WeChat mini program, class rows tilt with scroll velocity and settle in place when motion stops without shifting the layout."),
    ],
    limit: copy("示例只倾斜内嵌滚动面板中的行，不旋转整个页面。", "The demo tilts rows inside its scroll panel only and never rotates the page."),
    param: "maxSkew",
    tip: copy("拖动最大倾斜滑块，从最小值调到最大值，检查条目随滚动方向轻微倾斜，速度越快角度越接近 maxSkew，停止滚动后在阻尼作用下回正。", "Move the Max tilt slider from minimum to maximum and check that rows tilt with scroll direction, approaching maxSkew at higher speed, then level out under damping after scrolling stops."),
    notes: [
      copy("面板约 320×170px，包含 items 行 44px 高的条目，行间留 6px，倾斜以每行中心为原点，最大角度为 maxSkew，滚动速度每帧按 damping 衰减。", "Use a 320×170px panel with items rows 44px tall and 6px gaps. Tilt around each row's center up to maxSkew degrees and decay velocity by damping each frame."),
      copy("作品清单需要随滚动速度出现的速度感", "a work index should convey speed through quick scroll response"),
      copy("示例只倾斜内嵌滚动面板中的行，不旋转整个页面。", "The demo tilts rows inside its scroll panel only and never rotates the page."),
    ],
    related: [
      link("scroll-gallery-drift", "滚动驱动横向画廊提供另一种节奏和动手反馈，可以接着比较。", "Scroll-Driven Gallery Drift offers another pacing and hands-on feedback pattern to compare next."),
      link("scroll-curtain-reveal", "滚动开幕帘提供另一种节奏和动手反馈，可以接着比较。", "Scroll Curtain Reveal offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "scroll-gallery-drift": {
    scenarios: [
      copy("桌面端建筑事务所或摄影师作品集的项目章节，纵向滚动时横向项目轨道缓慢左移，两端由渐隐遮罩裁切，滚回顶部画廊回到起点。", "On a desktop architecture or photography portfolio, map vertical scroll to horizontal travel along a project rail, clipping both ends with masks and returning to the start at the top."),
      copy("移动端 H5 艺术展专题或杂志章节页的配图轨，向下阅读正文时横向切换图片卡片，适合在窄屏中依次展示一组作品。", "Use it for an illustration rail in a mobile H5 exhibition feature or magazine chapter, shifting cards sideways as the text scrolls down to show a series on a narrow screen."),
      copy("微信小程序陶艺工作室的器物图鉴，访客下滑阅读工艺说明时，上方一列作品照片随纵向进度向左移出，两端渐隐裁切。", "In a ceramics studio's catalog on WeChat mini program, a row of work photos drifts left with vertical progress as visitors scroll through the craft notes, clipped by fading masks at both ends."),
      copy("汽车展厅触屏的车漆色卡页，顾客下滑查看涂装工艺时，横向色卡轨道随进度左移，卡片比例保持不变。", "On a touchscreen paint swatch page in a car showroom, the horizontal swatch rail drifts left with progress as customers scroll through finish details while card proportions stay intact."),
      copy("桌面客户端播客软件内嵌的年度专题页，听友向下滚动时横向节目封面轨道缓缓左移，滚回顶部时回到起点。", "In the annual feature embedded in a desktop podcast app, a horizontal rail of episode covers drifts left as listeners scroll down and returns to the start at the top."),
    ],
    limit: copy("示例只映射内嵌面板的纵向滚动，不接管页面滚轮做全屏横向滚动。", "The demo maps embedded vertical scroll only and does not hijack page wheels for full-screen horizontal scrolling."),
    param: "drift",
    tip: copy("拖动横移比例滑块，从最小值调到最大值，检查画廊轨道随纵向进度向左平移，越接近底部横向位移越大，卡片不被拉伸变形。", "Move the Drift ratio slider from minimum to maximum and check that the gallery track drifts left with vertical progress, traveling farther near the bottom while card proportions stay intact."),
    notes: [
      copy("面板约 320×180px，画廊轨道位于上半部，每张卡宽约 110px、高 72px，间距 gap，最多 cards 张，位移最大为轨道溢出宽度乘 drift 百分比，纵向内容高约 420px。", "Use a 320×180px panel with the gallery track in its upper half. Cards are about 110×72px with gap spacing, up to cards wide. Cap travel at the overflow width times drift percent, with roughly 420px of vertical content."),
      copy("作品集需要在纵向滚动中展示横向项目轨", "a portfolio should reveal a horizontal project rail during vertical scroll"),
      copy("示例只映射内嵌面板的纵向滚动，不接管页面滚轮做全屏横向滚动。", "The demo maps embedded vertical scroll only and does not hijack page wheels for full-screen horizontal scrolling."),
    ],
    related: [
      link("scroll-curtain-reveal", "滚动开幕帘提供另一种节奏和动手反馈，可以接着比较。", "Scroll Curtain Reveal offers another pacing and hands-on feedback pattern to compare next."),
      link("scroll-number-steps", "滚动数字步骤提供另一种节奏和动手反馈，可以接着比较。", "Scroll-Linked Numbered Steps offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "scroll-curtain-reveal": {
    scenarios: [
      copy("桌面端新品发布官网的揭幕章节，滚动进度连续打开竖幅幕帘并调整倾角，主视觉在中缝扩大后出现，向上滚回时幕帘重新合拢。", "On a desktop product launch site, let scroll progress open the vertical curtain panels and tilt them to reveal the hero visual, closing them again when visitors scroll back up."),
      copy("移动端 H5 时装画册或数字艺术展的专题封面，手指上下滚动控制幕帘开合，过渡到正文配图时不依赖单独的播放计时器。", "Use it for a feature cover in a mobile H5 fashion lookbook or digital art show, where scrolling controls the curtain gap and tilt before revealing the article image without a separate timer."),
      copy("平板端婚礼策划工作室的案例页，新人滚动阅读筹备故事时，竖幅幕帘向两侧打开露出婚礼现场照片，上滑时重新合拢。", "On a wedding planner's case page viewed on a tablet, the vertical curtain panels open with scroll progress to reveal the ceremony photo and close again on an upward scroll."),
      copy("微信小程序珠宝品牌的新品页，顾客上滑查看设计师手记时，幕帘从中缝分开并带有倾角，露出主石特写。", "In a jewelry brand's launch page on WeChat mini program, the curtain panels part along their center seam with a tilt as shoppers scroll up to reveal a close-up of the main stone."),
      copy("美术馆触屏导览机的特展封面，观众滑动时幕帘连续打开露出海报主视觉，回滑时幕帘合拢。", "On a museum touchscreen kiosk's special exhibition cover, scrolling opens the curtain panels to unveil the key art, and scrolling back closes them again."),
    ],
    limit: copy("示例只演示一扇内嵌幕帘，不覆盖页面其他内容。", "The demo presents one embedded curtain and covers no other page content."),
    param: "panels",
    tip: copy("拖动幕帘片数滑块，从最小值调到最大值，检查幕帘中缝打开到约 maxGap 的一半，后方图像逐渐露出，幕帘边缘不闪烁。", "Move the Curtain panels slider from minimum to maximum and check that the gap opens to about half of maxGap, the image behind shows through, and curtain edges do not flicker."),
    notes: [
      copy("面板高约 190px，幕帘由 panels 条竖幅组成，滚动进度从 0 到 1 时中缝从 0 增至 maxGap% 舞台宽，每条幕帘增加最多 fold 度透视倾斜。", "The panel is about 190px tall. Split the curtain into panels strips. As scroll progress runs from 0 to 1, the gap opens from 0 to maxGap percent of the stage width and each strip gains up to fold degrees of perspective tilt."),
      copy("新品章节需要在滚动中揭开主视觉", "a launch chapter should unveil its hero visual while scrolling"),
      copy("示例只演示一扇内嵌幕帘，不覆盖页面其他内容。", "The demo presents one embedded curtain and covers no other page content."),
    ],
    related: [
      link("scroll-number-steps", "滚动数字步骤提供另一种节奏和动手反馈，可以接着比较。", "Scroll-Linked Numbered Steps offers another pacing and hands-on feedback pattern to compare next."),
      link("scroll-squiggle-progress", "波浪路径进度提供另一种节奏和动手反馈，可以接着比较。", "Squiggle Path Progress offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "scroll-number-steps": {
    scenarios: [
      copy("桌面端 SaaS 新手指引或产品功能导览页，左侧固定显示当前步骤序号，右侧三段说明文字滚动到阈值时数字随之切换。", "On a desktop SaaS onboarding or feature tour, pin the active step number on the left while three explanatory sections scroll on the right and swap the number at each threshold."),
      copy("移动端 H5 组装教程或食谱步骤页，序号栏保持可见，右侧文字依次滚动，适合边看边操作的窄屏场景。", "Use it in a mobile H5 assembly guide or recipe, keeping a number column visible beside scrollable instructions so people can follow along on a narrow screen."),
      copy("微信小程序净水器品牌的安装指引页，用户下滑查看拆箱、接管和冲洗三步说明时，左侧大号序号随滚动切换。", "In a water purifier brand's installation guide on WeChat mini program, the large step number on the left switches as users scroll through three sections for unboxing, connecting hoses, and flushing."),
      copy("平板端驾校的备考计划页，学员滑动查看三个阶段的学习任务时，左侧固定数字同步高亮当前阶段。", "On a driving school's study plan on a tablet, the pinned number on the left tracks the active stage as students scroll through three phases of lessons."),
      copy("银行网点触屏终端的开户流程介绍，客户滑动查看三个办理环节时，序号栏保持可见并随阈值换号。", "On a bank branch touchscreen kiosk's account opening guide, the number column stays visible and changes at each threshold as customers scroll through three steps."),
    ],
    limit: copy("示例在窄面板里只保留数字和短标题，不展示长段落。", "The demo keeps only a number and short heading in its compact panel, with no long paragraphs."),
    param: "steps",
    tip: copy("拖动步骤数量滑块，从最小值调到最大值，检查左侧大数字在 transition 内向上滑出并换成下一个序号，右侧当前段落标题同步高亮。", "Move the Step count slider from minimum to maximum and check that the large number exits upward and changes within transition while the current heading highlights."),
    notes: [
      copy("面板约 320×180px，数字栏宽 72px 固定在左侧，右侧为可滚动的 steps 段，每段内容高 96px，阈值按每段高度的 threshold 百分比判定当前序号。", "Use a 320×180px panel with a fixed 72px number column. The right side scrolls through steps sections 96px tall each, switching at threshold percent of a section's height."),
      copy("功能说明要在三步流程中标注当前阶段", "a feature tour should label the active stage across three steps"),
      copy("示例在窄面板里只保留数字和短标题，不展示长段落。", "The demo keeps only a number and short heading in its compact panel, with no long paragraphs."),
    ],
    related: [
      link("scroll-squiggle-progress", "波浪路径进度提供另一种节奏和动手反馈，可以接着比较。", "Squiggle Path Progress offers another pacing and hands-on feedback pattern to compare next."),
      link("animated-plan-cards", "套餐单选卡片提供另一种节奏和动手反馈，可以接着比较。", "Animated Plan Cards offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "scroll-squiggle-progress": {
    scenarios: [
      copy("移动端 H5 互动品牌故事或年度回顾页，顶部波浪线随滚动逐步描出，线头圆点贴住路径终点，让读者感到故事在向前推进。", "On a mobile H5 brand story or annual review, trace a wavy line across the top as readers scroll, with a dot anchored to the endpoint to show the story moving forward."),
      copy("桌面端在线课程学习路径或公益项目故事线面板，用固定振幅和波长的路径显示已完成的阅读比例，适合多步骤引导内容。", "Use it in a desktop course learning path or nonprofit story panel, where a fixed-amplitude wave shows how much of a multi-step guide has been read."),
      copy("微信小程序野生动物保护机构的故事页，读者上滑阅读候鸟迁徙记录时，顶部波浪线随进度描出，圆点贴在路径末端。", "In a wildlife conservation group's story page on WeChat mini program, a wavy line traces across the top as readers scroll through a migration record, with a dot sitting at its endpoint."),
      copy("平板端亲子阅读 App 的睡前故事页，家长滑动查看章节时，顶部波浪线显示已读比例，方便判断还剩几页。", "In a bedtime story page of a family reading app on a tablet, the wavy line at the top shows how much has been read as parents scroll, making it easy to gauge the pages left."),
      copy("科技馆触屏的参观路线故事页，观众滑动阅读时，顶部波浪线随阅读进度延伸，线头圆点贴在当前终点。", "On a science museum touchscreen's visitor route story, the wavy line extends with reading progress as guests scroll, with a dot anchored at the current endpoint."),
    ],
    limit: copy("示例只绘制一条本地生成的装饰路径，不代表真实测量数据。", "The demo draws one locally generated decorative path and represents no measured data."),
    param: "amplitude",
    tip: copy("拖动波浪振幅滑块，从最小值调到最大值，检查波浪线露出约一半路径，线头圆点贴住当前端点，未露出的后半段保持隐藏。", "Move the Wave amplitude slider from minimum to maximum and check that about half the path appears, the dot sits on the current endpoint, and the unrevealed half stays hidden."),
    notes: [
      copy("SVG 位于面板约 320×70px 的顶部，波浪线沿水平中线反复起伏，极差为 amplitude，一个完整波长为 wavelength，路径总长按滚动进度露出，端点圆点半径等于描边宽度。", "Place an SVG at the top of the panel, about 320×70px. The wave undulates around the midline by amplitude, repeats every wavelength, reveals in proportion to scroll, and carries an endpoint dot with a radius equal to stroke."),
      copy("故事线需要用波浪线显示阅读进度", "a story page should show reading progress as a wavy path"),
      copy("示例只绘制一条本地生成的装饰路径，不代表真实测量数据。", "The demo draws one locally generated decorative path and represents no measured data."),
    ],
    related: [
      link("animated-plan-cards", "套餐单选卡片提供另一种节奏和动手反馈，可以接着比较。", "Animated Plan Cards offers another pacing and hands-on feedback pattern to compare next."),
      link("progressive-image-blur", "渐进清晰图片提供另一种节奏和动手反馈，可以接着比较。", "Progressive Image Blur offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "animated-plan-cards": {
    scenarios: [
      copy("桌面端 SaaS 定价页的三档套餐卡片，选中方案时边框和底色过渡到强调态并展开权益清单，另外两档自动降低对比，外层容器高度保持稳定。", "On a desktop SaaS pricing page with three plans, selecting one transitions its border and fill, expands a short benefit list, and dims the others while the outer height stays fixed."),
      copy("移动端 H5 会员订阅或健身课程套餐页，手指点按选择月卡、季卡或年卡，选中项上移并展开权益，适合在窄屏中比较三个方案。", "Use it for monthly, quarterly, and annual plans in a mobile H5 membership or fitness course page, lifting the chosen plan and revealing its benefits for quick comparison on a small screen."),
      copy("平板端汽车保养门店的服务套餐页，车主点按“基础、标准、尊享”三档，选中卡片上浮并展开保养项目，其他两档降低对比，适合比较三档保养内容。", "On a tablet service plan page at an auto shop, owners select basic, standard, or premium so the chosen card lifts, opens its maintenance list, and dims the other two for comparing three tiers."),
      copy("健身房前台触摸屏的会员方案选择，顾客点按月卡或年卡时卡片边框和底色过渡到强调态，外层容器高度保持稳定，适合前台快速确认方案。", "On a gym front desk touchscreen, members tap a monthly or annual plan as the card border and fill transition to the highlighted state while the outer height stays fixed for quick front desk confirmation."),
      copy("嵌入式页面里的宠物保险投保组件，三档保障并排展示，用户点选一档后展开权益清单，另外两档回到未选中态，方便比较保障范围后下单。", "An embedded pet insurance widget compares three coverage tiers side by side, opening the benefit list of the selected tier and returning the other two to rest so shoppers can compare coverage before signing up."),
    ],
    limit: copy("示例只维护本地选中档位，不显示价格结算或发起支付。", "The demo tracks a local selected plan only and does not process payment."),
    param: "cards",
    tip: copy("拖动卡片数量滑块，从最小值调到最大值，检查新卡片在 expandMs 内上浮、边框与底色切换并展开权益，旧卡片平滑回到未选中状态。", "Move the Card count slider from minimum to maximum and check that the new card lifts, changes border and fill, and opens benefits within expandMs while the old one settles back."),
    notes: [
      copy("卡片一行等分舞台宽度，间隙 8px，未选中卡高约 112px，选中项上移 lift 像素并展开最多三条权益，选中态由边框、底色和对勾共同表示。", "Split the stage width across cards with 8px gaps. Unselected cards are about 112px tall. Lift the active card by lift pixels and open up to three benefits, marking selection with border, fill, and check."),
      copy("定价页需要在三档套餐间单选", "a pricing page should pick one of three plans"),
      copy("示例只维护本地选中档位，不显示价格结算或发起支付。", "The demo tracks a local selected plan only and does not process payment."),
    ],
    related: [
      link("progressive-image-blur", "渐进清晰图片提供另一种节奏和动手反馈，可以接着比较。", "Progressive Image Blur offers another pacing and hands-on feedback pattern to compare next."),
      link("expanding-panels", "伸展图文面板提供另一种节奏和动手反馈，可以接着比较。", "Expanding Image Panels offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "progressive-image-blur": {
    scenarios: [
      copy("桌面端新闻媒体或内容平台的封面卡片，图片加载时先显示模糊缩放版本，清晰层淡入后停止缩放，快速重复触发只保留最新一次加载，避免内容突然变清晰造成的突兀感。", "On a desktop news or content cover card, show a blurred scaled preview while loading, fade in the sharp layer, stop scaling, and keep only the latest request when triggered repeatedly."),
      copy("移动端 H5 摄影作品集或房源封面的图片卡片，进入视口时从模糊逐步变清晰，适合网络较慢时先给出画面色彩，加载完成后保留稳定的卡片阴影。", "Use it for photo portfolio or listing covers in a mobile H5 app, revealing color through a blur that clears as the image loads and keeping a stable card shadow afterward."),
      copy("平板端博物馆藏品浏览应用的文物图片卡片，加载时先显示模糊预览再淡入清晰层，点按可以重新触发一次加载预览，适合网络不稳时先给观众画面参考。", "On a tablet museum collection app, an artifact image shows a blurred preview before its sharp layer fades in, and a tap re-triggers the load preview so visitors get a visual reference on slower networks."),
      copy("小程序餐厅菜单页的招牌菜照片，弱网下先出现模糊色块，加载完成后聚焦清晰，卡片阴影保持稳定，让顾客在弱网下先看到菜品。", "In a mini program restaurant menu, signature dish photos appear as blurred blocks on a weak connection, sharpen once loaded, and keep a stable card shadow so diners see a preview right away."),
      copy("桌面端照片管理软件的大图预览，快速重复点按重载时只保留最新一次加载，最终停在清晰的画面上，避免快速切换时出现闪烁重影。", "In a desktop photo manager's large preview, repeated reload clicks keep only the latest load and end on a sharp image, so fast switching never stacks flashing copies."),
    ],
    limit: copy("示例使用本地渐变插画，不发起真实网络请求。", "The demo uses a local gradient illustration and sends no network request."),
    param: "blur",
    tip: copy("拖动初始模糊滑块，从最小值调到最大值，检查图片回到模糊放大态并在 duration 内逐渐清晰，清晰后取消缩放，按钮显示已完成。", "Move the Initial blur slider from minimum to maximum and check that the image returns to blurred enlargement, sharpens across duration, drops the scale, and the button reports completion."),
    notes: [
      copy("图片容器约 300×160px、圆角 12px，加载态应用 blur 像素模糊与 scale 倍缩放，清晰层按 duration 插值透明度，完成后回到 scale 1 并保持裁切。", "Use a roughly 300×160px rounded image box. The loading state applies blur pixels and scale enlargement. The clear layer fades in over duration, then settles at scale 1 inside the clip."),
      copy("媒体卡片要在加载时避免突然跳出清晰图", "a media card should avoid a sharp image popping in abruptly"),
      copy("示例使用本地渐变插画，不发起真实网络请求。", "The demo uses a local gradient illustration and sends no network request."),
    ],
    related: [
      link("expanding-panels", "伸展图文面板提供另一种节奏和动手反馈，可以接着比较。", "Expanding Image Panels offers another pacing and hands-on feedback pattern to compare next."),
      link("floating-label-input", "浮动标签输入框提供另一种节奏和动手反馈，可以接着比较。", "Floating Label Input offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "expanding-panels": {
    scenarios: [
      copy("桌面端旅游局或航空公司的目的地推荐页，四个目的地分栏共享一行，鼠标悬停或键盘聚焦的分栏展开并淡入标题，其他分栏收窄保留编号。", "On a desktop tourism or airline destination page, let one of four side-by-side panels expand and fade in its title on hover or focus while the others narrow to keep their index numbers."),
      copy("桌面端设计作品集或汽车品牌的项目对比区，四个分栏并列，切换当前项目时主要分栏占据更多空间，适合在不离开当前页的情况下比较案例。", "Use it for a desktop design portfolio or car brand comparison with four project panels, giving the active project more space so cases can be compared without leaving the page."),
      copy("商场触摸屏导览机的四层楼层分栏，顾客点按某一层后面板变宽并淡入楼层说明，其他分栏收窄只保留编号，适合导览机一次只看一层。", "On a mall touchscreen directory, visitors tap one of four floor panels so it widens and fades in its caption while the others narrow to show only their numbers, which suits one-floor-at-a-time browsing."),
      copy("平板端民宿预订应用的房型对比区，房客点按不同房型时选中分栏展开并占据主要空间，其余分栏保持短编号，方便比较不同房型说明。", "On a tablet homestay booking app, guests tap between room type panels so the active one expands to take most of the row while the rest keep short index numbers for comparing room details."),
      copy("嵌入式页面里的车展品牌展区导览，访客点按四款车型分栏查看说明，当前车型分栏变宽并在底部露出标题，方便逐款查看车型亮点。", "In an embedded page for an auto show brand zone, visitors tap one of four model panels to widen it and reveal its title along the bottom for browsing model highlights one by one."),
    ],
    limit: copy("示例使用本地渐变背景，不加载外部照片。", "The demo uses local gradient backgrounds and loads no external photos."),
    param: "panels",
    tip: copy("拖动面板数量滑块，从最小值调到最大值，检查目标面板在 expandMs 内扩展到活动宽度并淡入说明，其他面板收窄到 inactive 占比，内容不溢出窄条。", "Move the Panel count slider from minimum to maximum and check that the target widens within expandMs and fades in its caption while others narrow to the inactive share without text overflow."),
    notes: [
      copy("面板一行占满舞台宽约 300px、高 170px，间隙 6px，共有 panels 块，活动项占据剩余宽度，非活动项宽为其均分宽度的 inactive 百分比，并显示编号或短标题。", "Fill about 300px of width and 170px of height with panels cards and 6px gaps. The active card takes leftover width while each inactive card keeps inactive percent of an equal share and shows an index or short title."),
      copy("旅行页需要四个目的地分栏展示", "a travel page should showcase four destinations in one row"),
      copy("示例使用本地渐变背景，不加载外部照片。", "The demo uses local gradient backgrounds and loads no external photos."),
    ],
    related: [
      link("floating-label-input", "浮动标签输入框提供另一种节奏和动手反馈，可以接着比较。", "Floating Label Input offers another pacing and hands-on feedback pattern to compare next."),
      link("spring-bottom-sheet", "弹性底部抽屉提供另一种节奏和动手反馈，可以接着比较。", "Spring Bottom Sheet offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "floating-label-input": {
    scenarios: [
      copy("桌面端 SaaS 订阅或登录表单的邮箱字段，空框内显示标签，聚焦或已有内容时标签上移到输入框上缘，高度不跳动，错误提示在下方预留稳定位置。", "On a desktop SaaS signup or login form, keep the email label inside the empty field and float it to the top edge on focus or when filled without changing field height or the reserved error area."),
      copy("移动端 H5 报名或结账联系信息表单，标签同时充当占位文字，点按后上浮让输入内容可见，键盘弹起时布局不会因标签变化而抖动。", "Use it in a mobile H5 registration or checkout contact form, where the label also acts as a placeholder and floats above the entered text without jostling the layout when the keyboard opens."),
      copy("小程序会员注册表单的手机号字段，点按聚焦后标签上浮并缩小，输入后保持浮动，错误提示在下方固定区域显示，适合字段较少的注册表单。", "On a mini program member signup form, tapping the phone field floats and shrinks its label, keeps it raised once filled, and leaves the error message in a reserved area below for short forms."),
      copy("平板端酒店自助入住页的证件号码输入框，旅客输入时标签上移到框顶，清空并离开输入框后标签落回原位，让标签变化不引起页面抖动。", "On a tablet hotel self check-in page, the ID number label moves to the top edge while typing and drops back inside the empty field after the guest clears it and leaves, so the page never jolts."),
      copy("嵌入式页面里的活动报名表，填写姓名和邮箱时标签上浮且输入框高度不变，下方预留的错误位置不会推挤布局，适合嵌在外部网站里收集报名。", "An embedded event signup form floats the name and email labels without changing field height, so the reserved error area below never shifts the layout when collecting signups on a host site."),
    ],
    limit: copy("示例只校验是否为空，不提交真实账号或邮箱。", "The demo only checks for empty input and submits no real account or email."),
    param: "offset",
    tip: copy("拖动上浮距离滑块，从最小值调到最大值，检查聚焦时标签上移并缩到 labelSize，输入期间保持浮动；清空失焦后标签在 duration 内回到框内原位置。", "Move the Lift distance slider from minimum to maximum and check that on focus the label lifts and shrinks to labelSize, stays up while filled, then returns within duration after clearing and blurring."),
    notes: [
      copy("输入框高 52px 占满舞台宽，未浮动标签垂直居中且字号 15px，浮动态字号为 labelSize、上移 offset 像素，聚焦时边框高亮。", "Use a 52px-tall input across the stage. The resting label is 15px and vertically centered. Floated, it becomes labelSize and lifts offset pixels, while the border highlights on focus."),
      copy("订阅表单需要在空输入框中显示邮箱标签", "a signup form should label an empty email field inside the box"),
      copy("示例只校验是否为空，不提交真实账号或邮箱。", "The demo only checks for empty input and submits no real account or email."),
    ],
    related: [
      link("spring-bottom-sheet", "弹性底部抽屉提供另一种节奏和动手反馈，可以接着比较。", "Spring Bottom Sheet offers another pacing and hands-on feedback pattern to compare next."),
      link("reorder-list", "列表拖拽排序提供另一种节奏和动手反馈，可以接着比较。", "Drag to Reorder List offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
};
