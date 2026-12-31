import type { Localized } from "./types";

type Recommendation = { slug: string; reason: Localized };
export type EffectGuide = {
  scenarios: [Localized, Localized];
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
    scenarios: [copy("文件定位", "File navigation"), copy("层级回退", "Parent navigation")],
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
    scenarios: [copy("酒店预订", "Hotel stays"), copy("报表日期", "Report dates")],
    limit: copy("先点 7 日再点 3 日仍选中 5 天。", "Picking 7 then 3 selects five days."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("将两端排序，天数等于差值加一。", "Sort the endpoints and add one to their difference for an inclusive count."),
      copy("依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
    related: [
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
      link("gantt-schedule", "选择任务条，条形展开并显示起止日期。", "Pick a task bar to emphasize it and read its dates."),
    ],
  },
  "time-adjuster": {
    scenarios: [copy("闹钟设置", "Alarm settings"), copy("预约时段", "Booking times")],
    limit: copy("分钟从 55 加到 00 时小时不变。", "Moving from 55 to 00 leaves the hour unchanged."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("小时按 24 循环，分钟以 5 为步长按 60 循环。", "Wrap hours at 24 and minutes at 60 in steps of five."),
      copy("点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
    ],
    related: [
      link("sunrise-clock", "向上拖动升起太阳，让时钟走到正午。", "Drag upward to raise the sun and advance to noon."),
      link("date-range-picker", "依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
  },
  "file-dropzone": {
    scenarios: [copy("附件预览", "Attachment previews"), copy("选稿", "Sample selection")],
    limit: copy("添加 2 次再撤回剩 1 项，不读取或上传内容。", "Two additions and one undo leave one name without reading or uploading contents."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("仅保留最近两个文件名，撤回时移除末项。", "Keep the last two names locally and undo the last addition."),
      copy("拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
    ],
    related: [
      link("empty-library", "载入示例，空文件夹展开成两份档案。", "Load samples to unfold an empty folder into two records."),
      link("split-save", "点主键保存，展开箭头选择另存方式。", "Save directly or open the arrow menu for other options."),
    ],
  },
  "status-badges": {
    scenarios: [copy("稿件审核", "Editorial review"), copy("工单进度", "Ticket tracking")],
    limit: copy("连点第 2 项两次仍显示复核建议。", "Selecting the second badge twice keeps the review advice."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("用同一个索引更新状态色和处理建议。", "Use one index for the status color and the suggested action."),
      copy("点选徽标，状态点和下一步提示一起切换。", "Choose a badge to change the dot and next action."),
    ],
    related: [
      link("event-timeline", "点时间节点，进度线延伸到对应记录。", "Pick a time to extend the line to that event."),
      link("gantt-schedule", "选择任务条，条形展开并显示起止日期。", "Pick a task bar to emphasize it and read its dates."),
    ],
  },
  "sortable-table": {
    scenarios: [copy("库存排序", "Inventory sorting"), copy("销量排行", "Sales rankings")],
    limit: copy("同一表头点 2 次后顺序反转。", "Two presses on one heading reverse the order."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("按数值排序，用稳定的行标识计算纵向位移。", "Sort numerically and compute vertical offsets by stable row ID."),
      copy("点列表头，整行滑到新的排名。", "Press a column heading to slide rows into rank order."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("uptime-history", "切换设备，再点日期柱查看在线率。", "Switch devices and select a daily bar to inspect uptime."),
    ],
  },
  "folder-tree": {
    scenarios: [copy("素材目录", "Asset folders"), copy("项目浏览", "Project browsing")],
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
    scenarios: [copy("编辑器预览", "Editor previews"), copy("并排阅读", "Side-by-side reading")],
    limit: copy("拖到边缘仍给另一栏留出 20%。", "At either edge the smaller pane keeps 20%."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("按容器宽度计算左栏占比，双击恢复等分。", "Derive the left share from container width and double-click for equal panes."),
      copy("拖动分隔线，左右两栏同步伸缩。", "Drag the divider to resize both panes."),
    ],
    related: [
      link("revision-diff", "切换对比方式，删改文字从行内排到两侧。", "Switch views to move inline edits into separate columns."),
      link("view-flip", "点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
  },
  "shortcut-recorder": {
    scenarios: [copy("键位设置", "Key bindings"), copy("编辑器偏好", "Editor preferences")],
    limit: copy("单按 Shift 不录入，Escape 撤销本次录制。", "Shift alone records nothing and Escape cancels recording."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("只接收修饰键搭配字母，忽略自动重复。", "Accept a modified letter and ignore key repeats."),
      copy("聚焦录制框，按下组合键让键帽依次出现。", "Focus the recorder and press a chord to reveal keycaps."),
    ],
    related: [
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "split-save": {
    scenarios: [copy("文档保存", "Document saving"), copy("版本另存", "Version copies")],
    limit: copy("按 Escape 关闭菜单，保存次数不变。", "Escape dismisses the choices without incrementing saves."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("主操作和菜单触发器分开，选择后收起并归还焦点。", "Separate the primary action from the menu trigger and restore focus after selection."),
      copy("点主键保存，展开箭头选择另存方式。", "Save directly or open the arrow menu for other options."),
    ],
    related: [
      link("extend-create", "先点加号展开文字，再点一次新增条目。", "Expand the plus label and press again to add an item."),
      link("file-dropzone", "拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
    ],
  },
  "period-bars": {
    scenarios: [copy("访问统计", "Visit reports"), copy("能耗汇总", "Energy totals")],
    limit: copy("切回第 1 组恢复原先的 21。", "Returning to the first series restores 21."),
    param: "height",
    tip: copy("把柱高上限从 42px 调到 80px，对比两次操作的变化。", "Compare the same action with maximum height set to 42px and 80px."),
    notes: [
      copy("六根柱共用固定上限，合计取当前数组之和。", "Use a fixed maximum for six bars and sum the active series."),
      copy("切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
    ],
    related: [
      link("uptime-history", "切换设备，再点日期柱查看在线率。", "Switch devices and select a daily bar to inspect uptime."),
      link("radar-profile", "切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
  },
  "command-palette": {
    scenarios: [copy("快捷指令", "Quick commands"), copy("工具检索", "Tool search")],
    limit: copy("结果为 0 时回车不执行命令。", "Enter does nothing with zero matches."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("过滤后重置索引，方向键循环，Escape 清空。", "Reset the index on filtering, wrap arrow navigation, and clear on Escape."),
      copy("输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
    ],
    related: [
      link("shortcut-recorder", "聚焦录制框，按下组合键让键帽依次出现。", "Focus the recorder and press a chord to reveal keycaps."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "light-pad": {
    scenarios: [copy("灯光设置", "Lighting controls"), copy("照片校色", "Photo correction")],
    limit: copy("中心显示 4600K 和 50%，取消后回到拖前值。", "The center reads 4600K and 50% and cancellation restores both values."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("横坐标映射 2700 至 6500K，亮度取反向纵坐标。", "Map x to 2700 through 6500K and invert y for brightness."),
      copy("在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
    ],
    related: [
      link("sunrise-clock", "向上拖动升起太阳，让时钟走到正午。", "Drag upward to raise the sun and advance to noon."),
      link("aperture-control", "拖动光圈刻度，叶片转动并改变进光孔径。", "Slide the aperture scale to rotate blades and resize the opening."),
    ],
  },
  "revision-diff": {
    scenarios: [copy("文案审阅", "Copy review"), copy("版本核对", "Version checks")],
    limit: copy("切换 2 次后两处标记都还在。", "Both marks remain after two switches."),
    param: "gap",
    tip: copy("把栏间距从 4px 调到 20px，对比两次操作的变化。", "Compare the same action with column gap set to 4px and 20px."),
    notes: [
      copy("保留删除线和新增标记，切换时只改变排布。", "Keep deletion and insertion marks while changing the layout."),
      copy("切换对比方式，删改文字从行内排到两侧。", "Switch views to move inline edits into separate columns."),
    ],
    related: [
      link("split-resizer", "拖动分隔线，左右两栏同步伸缩。", "Drag the divider to resize both panes."),
      link("highlight-search", "输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
  },
  "gantt-schedule": {
    scenarios: [copy("项目排期", "Project schedules"), copy("工期核对", "Duration checks")],
    limit: copy("第 2 项从第 2 天排到第 4 天，占 60%。", "The second task spans days 2 through 4 and fills 60%."),
    param: "radius",
    tip: copy("把圆角半径从 2px 调到 14px，对比两次操作的变化。", "Compare the same action with corner radius set to 2px and 14px."),
    notes: [
      copy("把五天等分为五列，宽度按含首尾的天数计算。", "Use five equal columns and include both endpoints in the width."),
      copy("选择任务条，条形展开并显示起止日期。", "Pick a task bar to emphasize it and read its dates."),
    ],
    related: [
      link("event-timeline", "点时间节点，进度线延伸到对应记录。", "Pick a time to extend the line to that event."),
      link("date-range-picker", "依次点两个日期，色带连起首尾。", "Pick two dates to connect them with a band."),
    ],
  },
  "comment-feed": {
    scenarios: [copy("审阅意见", "Review notes"), copy("工单回复", "Ticket replies")],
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
    scenarios: [copy("能力对比", "Skill profiles"), copy("环境测量", "Room measurements")],
    limit: copy("第 2 组顶部从 80% 缩至 40%。", "The second profile reduces the top radius from 80% to 40%."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("按四项百分比分别计算上右下左的半径。", "Scale the top, right, bottom, and left radii by four percentages."),
      copy("切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("uptime-history", "切换设备，再点日期柱查看在线率。", "Switch devices and select a daily bar to inspect uptime."),
    ],
  },
  "waveform-seek": {
    scenarios: [copy("音频预览", "Audio previews"), copy("播客定位", "Podcast seeking")],
    limit: copy("暂停后拖到 50%，进度保持在中点。", "Seeking to 50% while paused holds the midpoint."),
    param: "height",
    tip: copy("把柱高上限从 42px 调到 80px，对比两次操作的变化。", "Compare the same action with maximum height set to 42px and 80px."),
    notes: [
      copy("用可见播放时间驱动模拟进度，拖动修改播放起点。", "Drive simulated progress from visible playback time and seek by changing the offset."),
      copy("点播放让波形逐段亮起，拖动可跳转。", "Play to light the waveform in sequence or drag to seek."),
    ],
    related: [
      link("mute-memory", "调节音量后静音，再点恢复上次音量。", "Set the volume, mute it, and tap again to restore it."),
      link("decibel-meter", "拖动增益，指针摆入红区后亮起峰值灯。", "Slide the gain to swing the needle and light the peak warning."),
    ],
  },
  "multi-select-menu": {
    scenarios: [copy("筛选条件", "Filter options"), copy("收件人分组", "Recipient groups")],
    limit: copy("选中 2 项后取消 1 项，收起仍显示 1。", "Check two and uncheck one to keep a count of one when closed."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("用唯一选项集合计算总数，勾选时保持展开。", "Count distinct choices and keep the menu open during selection."),
      copy("展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
    ],
    related: [
      link("transfer-list", "选中条目并点箭头，条目移到另一栏。", "Select rows and use the arrow to move them across."),
      link("permission-matrix", "逐格勾选或整列切换，统计数字同步变化。", "Toggle a cell or an entire column to update the total."),
    ],
  },
  "event-timeline": {
    scenarios: [copy("活动日程", "Event schedules"), copy("发货追踪", "Shipment tracking")],
    limit: copy("从末项返回中间，线长恢复到 50%。", "Returning from the last event to the middle restores 50%."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("三个等距节点对应进度 0%、50% 和 100%。", "Map three evenly spaced events to 0%, 50%, and 100%."),
      copy("点时间节点，进度线延伸到对应记录。", "Pick a time to extend the line to that event."),
    ],
    related: [
      link("gantt-schedule", "选择任务条，条形展开并显示起止日期。", "Pick a task bar to emphasize it and read its dates."),
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
    ],
  },
  "uptime-history": {
    scenarios: [copy("设备监控", "Device monitoring"), copy("服务可用性", "Service uptime")],
    limit: copy("第 1 天从 98% 切换为 76%。", "Day one changes from 98% to 76%."),
    param: "height",
    tip: copy("把柱高上限从 42px 调到 80px，对比两次操作的变化。", "Compare the same action with maximum height set to 42px and 80px."),
    notes: [
      copy("按在线率缩放七根柱，切换设备时保留日期索引。", "Scale seven bars by uptime and retain the day index across devices."),
      copy("切换设备，再点日期柱查看在线率。", "Switch devices and select a daily bar to inspect uptime."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("radar-profile", "切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
  },
  "page-jump": {
    scenarios: [copy("长列表翻页", "List pagination"), copy("文档跳转", "Document navigation")],
    limit: copy("输入 15 停在 12，输入 0 回到 1。", "Entering 15 stops at 12 and entering 0 returns to 1."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("取整后限制在 1 至 12 页，按页码计算位置。", "Clamp whole pages to 1 through 12 and position the marker by page."),
      copy("输入页码并确认，页标滑到新位置。", "Enter a page number to slide the marker into place."),
    ],
    related: [
      link("folding-breadcrumb", "点开省略号，选择上级目录让路径缩短。", "Expand the hidden path and choose a parent to shorten it."),
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
    ],
  },
  "transfer-list": {
    scenarios: [copy("分配成员", "Member assignment"), copy("字段选择", "Field selection")],
    limit: copy("移出 2 项再退回 1 项，右侧只留 1 项。", "Send two and return one to leave one on the right."),
    param: "gap",
    tip: copy("把栏间距从 4px 调到 20px，对比两次操作的变化。", "Compare the same action with column gap set to 4px and 20px."),
    notes: [
      copy("按编号分配左右归属，移动完成后清除勾选。", "Track the side by ID and clear checks after each transfer."),
      copy("选中条目并点箭头，条目移到另一栏。", "Select rows and use the arrow to move them across."),
    ],
    related: [
      link("multi-select-menu", "展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
      link("permission-matrix", "逐格勾选或整列切换，统计数字同步变化。", "Toggle a cell or an entire column to update the total."),
    ],
  },
  "gallery-lightbox": {
    scenarios: [copy("作品集预览", "Portfolio previews"), copy("商品图册", "Product galleries")],
    limit: copy("第 3 张向后翻回第 1 张，Escape 关闭。", "Advancing from picture three returns to one and Escape closes the viewer."),
    param: "zoom",
    tip: copy("把放大比例从 120% 调到 200%，对比两次操作的变化。", "Compare the same action with zoom set to 120% and 200%."),
    notes: [
      copy("在舞台内切换三张图，换图时清除缩放。", "Cycle through three pictures in the stage and reset zoom on navigation."),
      copy("点缩略图打开灯箱，切换照片后再点图放大。", "Open a thumbnail, browse the gallery, and tap to zoom."),
    ],
    related: [
      link("composition-grid", "切换画幅和网格，辅助线滑到新的构图位置。", "Switch ratios and grids to slide guides into place."),
      link("view-flip", "点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
  },
  "rating-distribution": {
    scenarios: [copy("商品评价", "Product reviews"), copy("问卷统计", "Survey summaries")],
    limit: copy("5 星显示 10 条，占 50%，取消后共 20 条。", "Five stars show 10 of 20 reviews or 50%, then deselection restores 20."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("将每档计数除以总数，其他档位降低透明度。", "Divide each count by the total and dim the other rows."),
      copy("点一档星级突出对应条形，再点恢复总览。", "Select a rating to emphasize its bar and tap again for totals."),
    ],
    related: [
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
      link("storage-quota", "点容量图例，对应色段抬起并显示占用。", "Pick a legend item to lift its segment and show usage."),
    ],
  },
  "avatar-group": {
    scenarios: [copy("协作成员", "Team members"), copy("值班安排", "Shift planning")],
    limit: copy("从第 1 人向左切到第 4 人。", "Left from member one wraps to member four."),
    param: "overlap",
    tip: copy("把重叠宽度从 2px 调到 20px，对比两次操作的变化。", "Compare the same action with overlap set to 2px and 20px."),
    notes: [
      copy("按索引提高层级并更新姓名与在线状态。", "Raise the selected layer by index and update the name and availability."),
      copy("点头像或按方向键，当前成员浮起并显示分工。", "Choose an avatar or use arrow keys to raise it and reveal the role."),
    ],
    related: [
      link("reply-thread", "展开子回复，再输入文字把回复挂到原文下。", "Expand a thread and add a reply beneath its parent."),
      link("permission-matrix", "逐格勾选或整列切换，统计数字同步变化。", "Toggle a cell or an entire column to update the total."),
    ],
  },
  "reply-thread": {
    scenarios: [copy("讨论串", "Discussion threads"), copy("批注回复", "Review replies")],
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
    scenarios: [copy("尺寸标注", "Dimension labels"), copy("打印换算", "Print sizing")],
    limit: copy("输入 25.4 厘米显示 10 英寸，清空后两侧都空。", "Enter 25.4 cm for 10 inches and clear both by clearing one."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("以正在编辑的一侧为准，按每英寸 2.54 厘米换算。", "Use the edited side as input with 2.54 centimeters per inch."),
      copy("编辑任一侧长度，另一侧的结果随之跳动。", "Edit either length to animate the converted result."),
    ],
    related: [
      link("time-adjuster", "点按箭头，时分数字分别滚动。", "Tap an arrow to roll hours or minutes independently."),
      link("page-jump", "输入页码并确认，页标滑到新位置。", "Enter a page number to slide the marker into place."),
    ],
  },
  "multi-step-form": {
    scenarios: [copy("偏好问卷", "Preference surveys"), copy("初次设置", "Initial setup")],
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
    scenarios: [copy("角色配置", "Role settings"), copy("协作授权", "Sharing controls")],
    limit: copy("空列点 1 次增加 2 项，再点回到 0。", "An empty column adds two grants and a second press returns to zero."),
    param: "size",
    tip: copy("把标记直径从 10px 调到 24px，对比两次操作的变化。", "Compare the same action with marker diameter set to 10px and 24px."),
    notes: [
      copy("用二乘二布尔矩阵模拟权限，整列全选时再点清空。", "Model access with a two-by-two boolean grid and clear a full column on repeat."),
      copy("逐格勾选或整列切换，统计数字同步变化。", "Toggle a cell or an entire column to update the total."),
    ],
    related: [
      link("multi-select-menu", "展开选单，勾选多项让汇总数字更新。", "Open the list and check several items to update the count."),
      link("transfer-list", "选中条目并点箭头，条目移到另一栏。", "Select rows and use the arrow to move them across."),
    ],
  },
  "storage-quota": {
    scenarios: [copy("云盘用量", "Drive usage"), copy("空间分配", "Space allocation")],
    limit: copy("总量 100GB，用掉 45GB 和 25GB 后剩 30GB。", "Using 45GB and 25GB out of 100GB leaves 30GB."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("三段按容量比例排布，可用量取总量减去两类用量。", "Size segments proportionally and subtract both used amounts for free space."),
      copy("点容量图例，对应色段抬起并显示占用。", "Pick a legend item to lift its segment and show usage."),
    ],
    related: [
      link("rating-distribution", "点一档星级突出对应条形，再点恢复总览。", "Select a rating to emphasize its bar and tap again for totals."),
      link("period-bars", "切换周期，柱高和合计一起更新。", "Switch periods to resize the bars and update the total."),
    ],
  },
  "highlight-search": {
    scenarios: [copy("文档查找", "Document lookup"), copy("笔记搜索", "Note search")],
    limit: copy("输入句点只匹配句点，清空后命中数为 0。", "A period matches only itself and clearing resets the count to zero."),
    param: "lift",
    tip: copy("把上浮距离从 4px 调到 16px，对比两次操作的变化。", "Compare the same action with lift set to 4px and 16px."),
    notes: [
      copy("按字面匹配并用 mark 标记，忽略英文大小写。", "Match literal text case-insensitively and wrap hits in mark elements."),
      copy("输入关键词，匹配文字逐处亮起。", "Type a query to illuminate matching phrases."),
    ],
    related: [
      link("command-palette", "输入关键词筛选命令，用方向键移动高亮并回车执行。", "Filter commands and use arrow keys and Enter to run one."),
      link("revision-diff", "切换对比方式，删改文字从行内排到两侧。", "Switch views to move inline edits into separate columns."),
    ],
  },
  "empty-library": {
    scenarios: [copy("空白项目", "Empty projects"), copy("示例导入", "Sample imports")],
    limit: copy("载入再清空后条数从 2 回到 0。", "Loading and clearing takes the count from two back to zero."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("在空状态和两份示例间切换，保留同一操作入口。", "Toggle between empty and two samples while retaining the action control."),
      copy("载入示例，空文件夹展开成两份档案。", "Load samples to unfold an empty folder into two records."),
    ],
    related: [
      link("file-dropzone", "拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
      link("extend-create", "先点加号展开文字，再点一次新增条目。", "Expand the plus label and press again to add an item."),
    ],
  },
  "scene-presets": {
    scenarios: [copy("房间照明", "Room lighting"), copy("设备联动", "Device groups")],
    limit: copy("切到夜间后开灯显示自定义，再选夜间关闭灯。", "Turning on the night light marks a custom scene and selecting night again turns it off."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("整组替换灯和风扇状态，单独修改时清除场景索引。", "Replace light and fan settings together and clear the preset index on a manual edit."),
      copy("选择场景联动开关，手动修改后显示自定义。", "Choose a scene to change switches together and edit one to customize."),
    ],
    related: [
      link("light-pad", "在色盘上拖动，横向调色温，纵向调亮度。", "Drag across the pad for warmth and vertically for brightness."),
      link("multi-step-form", "逐步选择偏好，前进和返回时内容反向滑动。", "Choose preferences and slide in opposite directions on forward and back."),
    ],
  },
  "composition-grid": {
    scenarios: [copy("相机取景", "Camera framing"), copy("封面裁剪", "Cover cropping")],
    limit: copy("切换到 1:1 后宽高相同，辅助线不越界。", "At 1:1 width equals height and guides stay inside."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("保持画幅高度，网格按三分点或黄金分割点定位。", "Hold height fixed and place guides at thirds or golden sections."),
      copy("切换画幅和网格，辅助线滑到新的构图位置。", "Switch ratios and grids to slide guides into place."),
    ],
    related: [
      link("gallery-lightbox", "点缩略图打开灯箱，切换照片后再点图放大。", "Open a thumbnail, browse the gallery, and tap to zoom."),
      link("aperture-control", "拖动光圈刻度，叶片转动并改变进光孔径。", "Slide the aperture scale to rotate blades and resize the opening."),
    ],
  },
  "edge-dock": {
    scenarios: [copy("悬浮导航", "Floating navigation"), copy("地图定位", "Map shortcuts")],
    limit: copy("拖过中线按 Escape 回到原侧，单击只换边 1 次。", "Escape restores the original side and a click swaps sides once."),
    param: "inset",
    tip: copy("把边缘留白从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with edge inset set to 6px and 30px."),
    notes: [
      copy("按按钮中心与舞台中线的相对位置决定停靠边，轻点换边。", "Compare the button center with the stage midpoint on release and tap to swap sides."),
      copy("横拖悬浮键，松手后滑到最近一侧。", "Drag sideways and release to dock at the nearer edge."),
    ],
    related: [
      link("extend-create", "先点加号展开文字，再点一次新增条目。", "Expand the plus label and press again to add an item."),
      link("view-flip", "点翻面键，内容在列表和网格之间换位。", "Flip the control to rearrange a list into a grid."),
    ],
  },
  "extend-create": {
    scenarios: [copy("新建笔记", "New notes"), copy("添加条目", "Adding entries")],
    limit: copy("按 1 次不新增，按 2 次只新增 1 项。", "One press adds nothing and two add one item."),
    param: "width",
    tip: copy("把展开宽度从 120px 调到 200px，对比两次操作的变化。", "Compare the same action with expanded width set to 120px and 200px."),
    notes: [
      copy("区分展开与提交两步，完成后恢复圆形。", "Separate expansion from submission and return to a circle after creating."),
      copy("先点加号展开文字，再点一次新增条目。", "Expand the plus label and press again to add an item."),
    ],
    related: [
      link("split-save", "点主键保存，展开箭头选择另存方式。", "Save directly or open the arrow menu for other options."),
      link("edge-dock", "横拖悬浮键，松手后滑到最近一侧。", "Drag sideways and release to dock at the nearer edge."),
    ],
  },
  "view-flip": {
    scenarios: [copy("图库浏览", "Gallery browsing"), copy("列表布局", "List layouts")],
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
    scenarios: [copy("直播互动", "Live reactions"), copy("连续鼓掌", "Repeated applause")],
    limit: copy("松手后等待 2 个间隔，计数不再增加。", "The count stays fixed for two intervals after release."),
    param: "interval",
    tip: copy("把连赞间隔从 80ms 调到 320ms，对比两次操作的变化。", "Compare the same action with repeat interval set to 80ms and 320ms."),
    notes: [
      copy("按下先加一，之后按 interval 毫秒递增，失焦和取消时停止。", "Increment immediately and every interval milliseconds until blur or cancellation."),
      copy("按住爱心连续加赞，松手停在当前数。", "Hold the heart to add likes and release to stop."),
    ],
    related: [
      link("balloon-combo", "连点充气，第 3 下气球爆开彩带。", "Inflate with each tap and burst into ribbons on the third."),
      link("capsule-dispenser", "转动手柄，彩球从出口落下。", "Turn the handle to drop a capsule from the chute."),
    ],
  },
  "aperture-control": {
    scenarios: [copy("相机参数", "Camera settings"), copy("曝光模拟", "Exposure previews")],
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
  "capsule-dispenser": {
    scenarios: [copy("抽奖反馈", "Prize draws"), copy("奖励领取", "Reward claims")],
    limit: copy("点 3 次只掉出 3 颗，第 4 颗回到首色。", "Three presses dispense three capsules and the fourth repeats the first color."),
    param: "travel",
    tip: copy("把移动距离从 6px 调到 30px，对比两次操作的变化。", "Compare the same action with travel set to 6px and 30px."),
    notes: [
      copy("点按转动一圈，每次从三种颜色中轮换一颗球。", "Advance the handle a full turn per tap and cycle through three colors."),
      copy("转动手柄，彩球从出口落下。", "Turn the handle to drop a capsule from the chute."),
    ],
    related: [
      link("balloon-combo", "连点充气，第 3 下气球爆开彩带。", "Inflate with each tap and burst into ribbons on the third."),
      link("hold-to-like", "按住爱心连续加赞，松手停在当前数。", "Hold the heart to add likes and release to stop."),
    ],
  },
  "sunrise-clock": {
    scenarios: [copy("日照预览", "Sunlight previews"), copy("清晨闹钟", "Morning alarms")],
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
  "hourglass-flip": {
    scenarios: [copy("轮次切换", "Round changes"), copy("等待反馈", "Wait indicators")],
    limit: copy("连续翻转 2 次，最后沙堆仍落在下方。", "After two flips the sand still settles at the bottom."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("每次转动半圈，用互补比例缩放上下沙堆。", "Rotate half a turn and scale the two sand piles by complementary fractions."),
      copy("点按翻转沙漏，沙粒从上半部流到下半部。", "Flip the glass to pour sand from top to bottom."),
    ],
    related: [
      link("sunrise-clock", "向上拖动升起太阳，让时钟走到正午。", "Drag upward to raise the sun and advance to noon."),
      link("radar-sweep", "点按暂停扫描，光束经过目标时亮点增强。", "Tap to pause the sweep that lights each target as it passes."),
    ],
  },
  "radar-sweep": {
    scenarios: [copy("附近搜索", "Nearby search"), copy("设备发现", "Device discovery")],
    limit: copy("每周期旋转 360°，暂停后角度不变。", "Each cycle turns 360° and pausing holds the angle."),
    param: "beam",
    tip: copy("把光束角度从 20° 调到 100°，对比两次操作的变化。", "Compare the same action with beam angle set to 20° and 100°."),
    notes: [
      copy("用周期进度计算转角，按目标与光束的角差衰减亮度。", "Derive rotation from cycle progress and fade each target by angular distance."),
      copy("点按暂停扫描，光束经过目标时亮点增强。", "Tap to pause the sweep that lights each target as it passes."),
    ],
    related: [
      link("hourglass-flip", "点按翻转沙漏，沙粒从上半部流到下半部。", "Flip the glass to pour sand from top to bottom."),
      link("radar-profile", "切换样本，四个顶点沿各自的轴移动。", "Change samples to move four vertices along their axes."),
    ],
  },
  "paper-shredder": {
    scenarios: [copy("草稿清理", "Discarding notes"), copy("作废凭证", "Voiding receipts")],
    limit: copy("复位后只显示 1 张完整纸页。", "Reset restores one intact sheet."),
    param: "strips",
    tip: copy("把纸条数量从 4 调到 12，对比两次操作的变化。", "Compare the same action with strip count set to 4 and 12."),
    notes: [
      copy("用槽口裁切纸面，按 strips 等分纸条并依次落下。", "Clip the sheet at the slot and stagger equal strips using strips as the count."),
      copy("点删除让纸页滑入槽口，纸条从下方落下。", "Press delete to feed the sheet in and drop strips below."),
    ],
    related: [
      link("empty-library", "载入示例，空文件夹展开成两份档案。", "Load samples to unfold an empty folder into two records."),
      link("file-dropzone", "拖入文件或点按添加示例，文件名浮入列表。", "Drop a file or tap to add a sample and reveal its name."),
    ],
  },
  "balloon-combo": {
    scenarios: [copy("签到奖励", "Check-in rewards"), copy("连击挑战", "Tap challenges")],
    limit: copy("第 4 次重新从 1 开始。", "The fourth tap starts again at one."),
    param: "spread",
    tip: copy("把散开半径从 36px 调到 64px，对比两次操作的变化。", "Compare the same action with burst radius set to 36px and 64px."),
    notes: [
      copy("按次数放大气球，第三次沿径向散开彩带。", "Grow the balloon per tap and send ribbons outward on tap three."),
      copy("连点充气，第 3 下气球爆开彩带。", "Inflate with each tap and burst into ribbons on the third."),
    ],
    related: [
      link("hold-to-like", "按住爱心连续加赞，松手停在当前数。", "Hold the heart to add likes and release to stop."),
      link("capsule-dispenser", "转动手柄，彩球从出口落下。", "Turn the handle to drop a capsule from the chute."),
    ],
  },
  "mute-memory": {
    scenarios: [copy("播放器音量", "Player volume"), copy("通话设置", "Call settings")],
    limit: copy("设为 60% 后静音再恢复仍为 60%。", "Muting and restoring 60% returns to 60%."),
    param: "thickness",
    tip: copy("把线条粗细从 1px 调到 5px，对比两次操作的变化。", "Compare the same action with line width set to 1px and 5px."),
    notes: [
      copy("独立保存静音标记和音量，按有效音量显示波纹。", "Keep mute separate from volume and scale waves by audible level."),
      copy("调节音量后静音，再点恢复上次音量。", "Set the volume, mute it, and tap again to restore it."),
    ],
    related: [
      link("decibel-meter", "拖动增益，指针摆入红区后亮起峰值灯。", "Slide the gain to swing the needle and light the peak warning."),
      link("waveform-seek", "点播放让波形逐段亮起，拖动可跳转。", "Play to light the waveform in sequence or drag to seek."),
    ],
  },
  "decibel-meter": {
    scenarios: [copy("增益监视", "Gain monitoring"), copy("峰值提示", "Peak warnings")],
    limit: copy("低于 0dB 熄灯，达到 0dB 亮灯。", "The warning stays off below 0dB and lights at 0dB."),
    param: "arc",
    tip: copy("把表盘角度从 90° 调到 150°，对比两次操作的变化。", "Compare the same action with dial arc set to 90° and 150°."),
    notes: [
      copy("将负 60 至正 6 分贝线性映射到表盘角度。", "Map minus 60 through plus 6 decibels linearly onto the dial arc."),
      copy("拖动增益，指针摆入红区后亮起峰值灯。", "Slide the gain to swing the needle and light the peak warning."),
    ],
    related: [
      link("mute-memory", "调节音量后静音，再点恢复上次音量。", "Set the volume, mute it, and tap again to restore it."),
      link("waveform-seek", "点播放让波形逐段亮起，拖动可跳转。", "Play to light the waveform in sequence or drag to seek."),
    ],
  },
  "gaze-tracking": {
    scenarios: [copy("互动插画", "Interactive illustrations"), copy("引导角色", "Guide characters")],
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
  "type-pressure": {
    scenarios: [copy("互动标题", "Interactive headlines"), copy("字形实验", "Type experiments")],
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
  "card-fan": {
    scenarios: [copy("手牌预览", "Hand previews"), copy("抽卡选择", "Card draws")],
    limit: copy("保持中间的牌竖直，收起后不改变牌序。", "Keep the center card upright and preserve the original order."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("每张牌的转角等于序号减 2 后乘以 angle。", "Rotate each card by its zero-based index minus two, multiplied by angle."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("card-shuffle", "点按牌堆，顶牌滑到侧面再插入底部。", "Tap the deck to slide the top card out and tuck it underneath."),
      link("ring-gallery", "横拖图片环，松手后最近的图片转到正面。", "Drag the ring sideways and release to center the nearest picture."),
    ],
  },
  "infinite-marquee": {
    scenarios: [copy("活动公告", "Event announcements"), copy("品牌轮播", "Brand showcases")],
    limit: copy("只向读屏软件提供一组文字，暂停后保留当前位置。", "Expose one copy to screen readers and hold the offset when paused."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("复制两组等宽文字，每轮移动一组的宽度，悬停时降到四分之一速度。", "Repeat two equal runs and move one run per cycle at quarter speed on hover."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("text-wave", "字符上下起伏形成行波，点按可暂停。", "Letters rise and fall in a traveling wave that pauses on tap."),
      link("text-on-path", "文字沿圆周旋转，点按可暂停或继续。", "Letters rotate around a circle until you tap to pause or resume."),
    ],
  },
  "image-trail": {
    scenarios: [copy("相册封面", "Album covers"), copy("作品预览", "Portfolio previews")],
    limit: copy("指针停下后清除尾迹，保留静止的封面。", "Clear the trail after motion stops and keep the cover visible."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("每移动至少 spacing 像素放一张图，最多同时保留 8 张。", "Add a photo after at least spacing pixels of travel and keep at most eight."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("hover-zoom", "移入图片放大整幅画面，焦点跟随指针。", "Hover to enlarge the full picture around the pointer."),
      link("pixel-dissolve", "点按图片让像素块散开，再点一次拼回原图。", "Tap to scatter the image into tiles and tap again to rebuild it."),
    ],
  },
  "pixel-dissolve": {
    scenarios: [copy("相片切换", "Photo transitions"), copy("海报揭晓", "Poster reveals")],
    limit: copy("中途反向沿原路径返回，拼合后不留缝隙。", "Reverse in place and leave no seams once assembled."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("把同一张图分成 12 列 8 行，按格子编号固定扩散方向。", "Split one image into 12 columns and eight rows with a fixed direction per cell."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("image-blinds", "点按图片，竖条依次翻到下一张风景。", "Tap the image to flip vertical strips to the next scene."),
      link("page-wipe", "点按换页，色块遮住画面后向另一侧退场。", "Tap to switch pages behind a color panel that exits on the opposite side."),
    ],
  },
  "ring-gallery": {
    scenarios: [copy("商品橱窗", "Product showcases"), copy("相册选图", "Photo pickers")],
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
    scenarios: [copy("参会证", "Conference passes"), copy("团队名片", "Team profiles")],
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
    scenarios: [copy("拉弦反馈", "String gestures"), copy("弹性分隔线", "Interactive dividers")],
    limit: copy("再次拖动立即中止上次回弹，最终绳结回到中线。", "Interrupt the rebound on a new drag and settle at the midpoint."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("固定两端，二次曲线控制点的偏移为绳结偏移的两倍。", "Pin both ends and offset the quadratic control point by twice the knot displacement."),
      copy("只在手势区域捕获指针，失焦或按 Escape 时取消拖动。", "Capture the pointer within the drag area and cancel on blur or Escape."),
    ],
    related: [
      link("jelly-block", "点按方块，横向撑开后回弹到原来的形状。", "Tap the block to squash it sideways and watch it spring back."),
      link("hanging-badge", "横拖工牌再松手，工牌绕挂点来回摆动。", "Drag the badge sideways and release it to swing from the pin."),
    ],
  },
  "bubble-collisions": {
    scenarios: [copy("联系人气泡", "Contact clusters"), copy("标签分布", "Tag clusters")],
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
  "jelly-block": {
    scenarios: [copy("触感玩具", "Tactile toys"), copy("点击奖励", "Tap rewards")],
    limit: copy("连续触发时重播一次，静止时两轴缩放均为 1。", "Restart on each tap and settle at unit scale on both axes."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("纵向缩放到 1 减 squash 百分比，横向同步拉宽。", "Reduce vertical scale by the squash percentage while expanding horizontally."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("spring-rope", "上下拉动绳结，松手后绳索往复振荡。", "Pull the knot vertically and release it to set the string vibrating."),
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
    ],
  },
  "expandable-bento-grid": {
    scenarios: [copy("数据概览", "Dashboard summaries"), copy("作品网格", "Portfolio grids")],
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
    scenarios: [copy("旅行相册", "Travel albums"), copy("产品巡览", "Product tours")],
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
    scenarios: [copy("路线回放", "Route playback"), copy("插画描线", "Illustration outlines")],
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
    scenarios: [copy("章节切换", "Chapter transitions"), copy("专题封面", "Feature covers")],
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
    scenarios: [copy("任务分派", "Task assignment"), copy("审批看板", "Review boards")],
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
    scenarios: [copy("菜单开关", "Menu controls"), copy("筛选面板", "Filter panels")],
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
    scenarios: [copy("到货提醒", "Stock alerts"), copy("更新订阅", "Update subscriptions")],
    limit: copy("关闭提醒时停止摇摆，不申请系统通知权限。", "Stop the swing when alerts are off and never request device permissions."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("以铃铛顶部为轴，在正负 angle 之间逐次减小摆幅。", "Pivot at the top and decay the swing between positive and negative angle."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
      link("paper-plane-send", "点按发送，纸飞机向右上方飞出后归位。", "Press Send to launch a paper plane up and to the right before it returns."),
    ],
  },
  "paper-plane-send": {
    scenarios: [copy("即时消息", "Instant messages"), copy("反馈提交", "Feedback forms")],
    limit: copy("示例只播放反馈，每次结束后纸飞机回到按钮旁。", "Simulate the send locally and return the plane to its starting point."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("水平飞行 travel 像素，垂直上移一半距离，淡出后从左侧返回。", "Travel right by travel pixels and up by half that amount, then fade and reenter from the left."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("click-ripple", "点按按钮，圆形波纹从落点向外扩散。", "Tap to spread a circular ripple from the contact point."),
      link("notification-bell", "开启提醒时铃铛左右摇动，关闭后提示点消失。", "Turn alerts on to ring the bell and off to remove the dot."),
    ],
  },
  "wave-fill-button": {
    scenarios: [copy("容量选择", "Capacity selectors"), copy("注水控制", "Fill controls")],
    limit: copy("填色层不能挡住标签或接管点击。", "Keep the label visible and the fill layer transparent to input."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("用两段弧线画波峰，沿纵轴移动整层填色并裁切在圆角内。", "Draw two curved crests and translate the fill vertically inside the rounded clip."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("click-ripple", "点按按钮，圆形波纹从落点向外扩散。", "Tap to spread a circular ripple from the contact point."),
      link("reading-progress-ring", "滚动时圆环逐渐闭合，中心显示阅读百分比。", "Scroll to fill a ring around the reading percentage."),
    ],
  },
  "click-ripple": {
    scenarios: [copy("触屏按键", "Touch controls"), copy("工具按钮", "Tool buttons")],
    limit: copy("键盘触发时从中心扩散，圆形始终裁切在按钮内。", "Center keyboard ripples and clip them to the button."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("相对按钮边界计算落点，把圆从零放大到 size 像素后淡出。", "Measure the hit within the button, expand the circle to size pixels, and fade it out."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("wave-fill-button", "点按按钮，波浪从底部升起，再点一次退下。", "Tap the button to raise a wave from below and tap again to drain it."),
      link("jelly-block", "点按方块，横向撑开后回弹到原来的形状。", "Tap the block to squash it sideways and watch it spring back."),
    ],
  },
  "bookmark-toggle": {
    scenarios: [copy("文章收藏", "Reading lists"), copy("地点保存", "Saved places")],
    limit: copy("选中时保留实心图标，再次点按恢复空心。", "Keep a filled mark while selected and restore the outline on the next tap."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("以底边为支点向上移动 lift 像素，落下时短暂压扁。", "Lift the mark by lift pixels and compress it briefly on landing with a bottom pivot."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("notification-bell", "开启提醒时铃铛左右摇动，关闭后提示点消失。", "Turn alerts on to ring the bell and off to remove the dot."),
      link("star-rating", "划过星星预览分数，点按后星星逐颗亮起。", "Hover to preview a rating and press to light up the stars in order."),
    ],
  },
  "exploded-card": {
    scenarios: [copy("图层说明", "Layer diagrams"), copy("印刷预览", "Print previews")],
    limit: copy("合并时三层四角重新对齐，顺序保持不变。", "Align all four corners again on collapse without reordering layers."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("让中层静止，另外两层沿相反方向各移动 gap 像素。", "Hold the middle layer still and offset the other two by gap in opposite directions."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("shared-element-transition", "点按缩略图，同一张图移动并放大为封面。", "Tap a thumbnail to move and enlarge it into the cover."),
      link("card-fan", "点按牌堆，五张牌绕底部支点展开或收拢。", "Tap the deck to fan out five cards or close the hand."),
    ],
  },
  "floating-drag-card": {
    scenarios: [copy("便签拖动", "Sticky notes"), copy("画布选区", "Canvas selections")],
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
    scenarios: [copy("随机推荐", "Random picks"), copy("记忆卡复习", "Flashcard reviews")],
    limit: copy("每次只换一张，三次后回到初始牌序。", "Move one card at a time and restore the order after three turns."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("顶牌向右移动 travel 像素，在最远处调整层级后回到牌底。", "Move the top card right by travel pixels and lower its stacking order at the farthest point."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("card-fan", "点按牌堆，五张牌绕底部支点展开或收拢。", "Tap the deck to fan out five cards or close the hand."),
      link("ring-gallery", "横拖图片环，松手后最近的图片转到正面。", "Drag the ring sideways and release to center the nearest picture."),
    ],
  },
  "shared-element-transition": {
    scenarios: [copy("列表详情", "List details"), copy("封面预览", "Cover previews")],
    limit: copy("收起后缩略图回到原位，不出现第二张图片。", "Return the thumbnail to its slot without a duplicate image."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("复用一个图像节点，在左侧方形缩略图与铺满容器的封面之间插值。", "Interpolate one image between a square on the left and a full cover."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("expandable-bento-grid", "点按区块放大所在行列，再点一次还原。", "Tap a tile to enlarge its row and column, then tap again to reset."),
      link("hover-zoom", "移入图片放大整幅画面，焦点跟随指针。", "Hover to enlarge the full picture around the pointer."),
    ],
  },
  "liquid-text-morph": {
    scenarios: [copy("短词替换", "Word swaps"), copy("状态标题", "Status headings")],
    limit: copy("静止时仅一个词可见，读屏只读当前词。", "Show one word at rest and expose only the active word to screen readers."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("两层文字居中叠放，交叉淡化时先增大再减小模糊半径。", "Center both words in one cell and peak the blur during the crossfade."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("falling-letters", "点按单词，字母依次掉落并在底部弹起。", "Tap a word to drop its letters in sequence and bounce them off the baseline."),
      link("text-wave", "字符上下起伏形成行波，点按可暂停。", "Letters rise and fall in a traveling wave that pauses on tap."),
    ],
  },
  "text-on-path": {
    scenarios: [copy("圆形印章", "Round seals"), copy("环形标题", "Circular headings")],
    limit: copy("多个实例的路径标识不冲突，暂停时角度保持不变。", "Use unique path IDs across instances and hold the angle on pause."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("用独立的 SVG 圆形路径排字，让整条路径匀速旋转。", "Set type on a unique circular SVG path and rotate the group at a constant rate."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("infinite-marquee", "文字循环向左移动，点按暂停或继续。", "Text moves left in a loop, and a tap pauses or resumes it."),
      link("text-wave", "字符上下起伏形成行波，点按可暂停。", "Letters rise and fall in a traveling wave that pauses on tap."),
    ],
  },
  "falling-letters": {
    scenarios: [copy("标题退场", "Title exits"), copy("单词拼读", "Spelling practice")],
    limit: copy("再次点按恢复整行，字符顺序不变。", "Restore the row in its original order on the next tap."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("按索引延迟 35ms，加速下落 drop 像素，再回弹四分之一高度。", "Delay each letter by 35ms, accelerate through drop pixels, and bounce a quarter of the distance."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("liquid-text-morph", "点按文字，前后两个词模糊交融再变清晰。", "Tap to blend two words through a soft blur and bring the new one into focus."),
      link("text-repulsion", "划过文字，靠近指针的字符向两侧让开。", "Move across the word to push nearby characters aside."),
    ],
  },
  "text-repulsion": {
    scenarios: [copy("互动标题", "Interactive headlines"), copy("字标试玩", "Wordmark previews")],
    limit: copy("移出或失焦时所有字符回到原位。", "Return every letter to its original slot on exit or blur."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("在 72px 范围内按距离线性减弱偏移，最大偏移为 push 像素。", "Reduce displacement linearly within 72px of the pointer, capped at push pixels."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("text-wave", "字符上下起伏形成行波，点按可暂停。", "Letters rise and fall in a traveling wave that pauses on tap."),
      link("image-trail", "划过画面时，沿途留下的照片依次缩小消失。", "Move across the frame to leave a trail of shrinking photos."),
    ],
  },
  "text-wave": {
    scenarios: [copy("等待提示", "Wait messages"), copy("节日问候", "Seasonal greetings")],
    limit: copy("字符占位宽度保持不变，暂停后可从当前相位恢复。", "Keep letter widths fixed and resume from the paused phase."),
    param: "period",
    tip: copy("拉长周期，比较每一轮的移动速度。", "Lengthen the cycle to slow the motion."),
    notes: [
      copy("每个字符的纵向偏移等于 height 乘以正弦值，相邻相位差为 0.7 弧度。", "Multiply height by the sine of the phase and offset adjacent letters by 0.7 radians."),
      copy("离屏时暂停计时，回到视口后从当前进度继续。", "Pause the clock offscreen and resume at the same point on return."),
    ],
    related: [
      link("infinite-marquee", "文字循环向左移动，点按暂停或继续。", "Text moves left in a loop, and a tap pauses or resumes it."),
      link("falling-letters", "点按单词，字母依次掉落并在底部弹起。", "Tap a word to drop its letters in sequence and bounce them off the baseline."),
    ],
  },
  "starfield-warp": {
    scenarios: [copy("太空场景", "Space scenes"), copy("启动背景", "Launch screens")],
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
    scenarios: [copy("登录背景", "Sign-in backgrounds"), copy("封面衬底", "Cover backgrounds")],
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
    scenarios: [copy("地图封面", "Map covers"), copy("数据背景", "Data backdrops")],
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
    scenarios: [copy("星系演示", "Galaxy models"), copy("交互背景", "Interactive backdrops")],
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
    scenarios: [copy("文档目录", "Documentation menus"), copy("工作区导航", "Workspace navigation")],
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
    scenarios: [copy("手机导航", "Mobile navigation"), copy("工具切换", "Tool switching")],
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
    scenarios: [copy("图片编辑", "Photo editing"), copy("画布工具", "Canvas tools")],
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
    scenarios: [copy("人数选择", "Guest counts"), copy("页码调整", "Page selection")],
    limit: copy("到达上下限后禁用对应按键，连续操作不漏计。", "Disable the matching button at each bound and count rapid presses once each."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("从 5 开始，每次增减 step，结果限制在 0 到 99。", "Start at five, change by step, and clamp results between zero and 99."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("star-rating", "划过星星预览分数，点按后星星逐颗亮起。", "Hover to preview a rating and press to light up the stars in order."),
      link("raised-tab-bar", "点按底部导航，选中的图标抬起并带动底色移动。", "Select a tab to lift its icon and move the highlight underneath."),
    ],
  },
  "password-visibility": {
    scenarios: [copy("登录表单", "Sign-in forms"), copy("口令预览", "Passphrase previews")],
    limit: copy("仅使用固定示例，隐藏时读屏不朗读明文。", "Use a fixed sample and keep the hidden value out of the accessible name."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("图标旋转 angle 度，等宽字符在原位置交叉淡化。", "Rotate the icon by angle and crossfade monospaced characters in place."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("icon-morph", "点按菜单图标，三条横线合成关闭符号。", "Tap the menu icon to fold three lines into a close symbol."),
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
    ],
  },
  "star-rating": {
    scenarios: [copy("服务评分", "Service reviews"), copy("课程评价", "Course ratings")],
    limit: copy("移出时恢复已确认分数，五颗星都能用键盘选择。", "Restore the committed rating on exit and allow all five choices by keyboard."),
    param: "duration",
    tip: copy("调短时长，连续操作两次，观察过渡能否在下一次操作前结束。", "Shorten the duration and try two quick presses to see whether the transition finishes between them."),
    notes: [
      copy("按星星序号乘以 stagger 延迟填色和缩放。", "Delay fill and scale by the star index times stagger."),
      copy("把操作绑定在原生按钮上，保留焦点环和空格键操作。", "Use native buttons and preserve focus rings and Space activation."),
    ],
    related: [
      link("number-stepper", "点按加减号，数字按增减方向滚入。", "Press plus or minus to roll the next number in from the matching direction."),
      link("bookmark-toggle", "点按书签，图标向上弹起并切换填色。", "Tap the bookmark to pop it upward and toggle the fill."),
    ],
  },
  "image-blinds": {
    scenarios: [copy("图集切换", "Gallery transitions"), copy("封面轮换", "Cover rotations")],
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
    scenarios: [copy("播放控件", "Playback controls"), copy("唱片收藏", "Record collections")],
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
    scenarios: [copy("商品细节", "Product details"), copy("图片预览", "Image previews")],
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
    scenarios: [copy("旅行游记", "Travel stories"), copy("项目时间线", "Project timelines")],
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
    scenarios: [copy("页面预览", "Page previews"), copy("引导步骤", "Onboarding steps")],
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
    scenarios: [copy("相片浏览", "Photo browsing"), copy("海报长廊", "Poster galleries")],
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
    scenarios: [copy("收件箱", "Inbox views"), copy("文章列表", "Article lists")],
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
    scenarios: [copy("阅读位置", "Reading positions"), copy("教程进度", "Tutorial progress")],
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
    scenarios: [copy("个人资料", "Profile previews"), copy("结果列表", "Search results")],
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
    scenarios: [copy("草稿清理", "Note cleanup"), copy("文件移除", "File removal")],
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
    scenarios: [copy("文件多选", "File selection"), copy("相册整理", "Album organization")],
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
      copy("首页只有一个注册入口时，轻微位移能提示鼠标已靠近按钮。", "On a landing page with one signup button, a small shift signals that the pointer is close."),
      copy("下载页给主按钮留出空白，回弹时就不会碰到版本说明。", "Leave space around a download button so it can spring back without covering release notes."),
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
      copy("记分牌逐位停下，观众能看清哪几位比分变了。", "Let each digit settle on a scoreboard so viewers can spot what changed."),
      copy("里程计开启进位模式后，个位越过 9 时可以看到十位跟着转动。", "Use carry mode on an odometer to show the tens place turning as the ones roll past 9."),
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
      copy("文章开头的一句引言可以随滚动逐词点亮，让读者自己掌握节奏。", "Let readers set the pace by lighting up a short opening quote as they scroll."),
      copy("分段介绍中的一句转场文案可以倒滚回看，方便对照前一节。", "A short transition between sections can rewind as readers scroll back to compare ideas."),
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
      copy("案例索引里，高光可以标出鼠标正在浏览的封面。", "A moving highlight marks the cover under the pointer in a case study grid."),
      copy("功能入口并排时，边缘亮起能提示整张卡片都可点击。", "A lit edge can signal that an entire feature tile is clickable."),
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
      copy("短标题按字出现，能让读者顺着标题的语序读下去。", "Reveal a short headline in reading order to pace the first glance."),
      copy("章节开场按词浮现，可以保留英文词组的可读性。", "Reveal a chapter opener by word to keep English words intact."),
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
      copy("照片上的消息入口可以透出底图，让人保留画面上下文。", "Keep a photo visible beneath a translucent message shortcut."),
      copy("地图上的悬浮工具按下后回弹，能确认这次点按。", "Use the rebound on a floating map tool to acknowledge a tap."),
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
      copy("保存偏好时，按钮原地显示进度，用户不用转去找提示。", "Show progress on the preference save button so users can keep their eyes on it."),
      copy("提交报名表后，对勾能确认请求已成功。", "A check mark can confirm that a registration request succeeded."),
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
      copy("通知设置用两端位置表示开关，拖动时能预判将要落在哪侧。", "A notification switch previews which side will win as you drag."),
      copy("播放偏好里，回弹能确认自动播放选项已经切换。", "A settling thumb confirms a change to the autoplay preference."),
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
      copy("移除重要草稿前，进度环给用户留出松手取消的时间。", "A progress ring gives people time to release before discarding a draft."),
      copy("清空下载队列时，长按能减少误点相邻按钮造成的清空。", "Require a hold to guard against stray taps when clearing a download queue."),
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
      copy("仪表盘刷新时，平滑补间能提示访问量的变化方向。", "Smooth updates show whether dashboard traffic is rising or falling."),
      copy("订单改数量后，合计金额连续变化，方便对照刚才的操作。", "A changing order total links the new price to a quantity edit."),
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
      copy("等列表首屏返回时，先占住每一行的位置，减少内容跳动。", "Reserve rows while the first list page loads to reduce layout shifts."),
      copy("资料卡先标出头像和姓名的位置，用户能预期信息会出现在哪里。", "Outline the avatar and name while a profile loads so users know where to look."),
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
      copy("搜索结果从首行开始显示，用户可以先读最相关的条目。", "Start with the best search match so it can be read first."),
      copy("消息列表追加几条新消息时，只让新行入场，保留阅读位置。", "Animate only incoming messages to preserve the reader’s place."),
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
      copy("保存成功后用短通知确认结果，用户能继续编辑。", "Confirm a save without interrupting the next edit."),
      copy("复制链接后让提示自行退场，方便用户继续浏览。", "Let a copy confirmation clear itself while the user keeps browsing."),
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
      copy("内容选项卡用滑动短线标出新面板的位置。", "Slide a line under the selected tab to identify the active panel."),
      copy("周视图和月视图切换时，指示条能让人看清当前范围。", "Mark the current date range when switching between week and month views."),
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
      copy("编辑昵称时，对话框可以保留背后的资料页，方便对照。", "Keep the profile visible behind a short name editor."),
      copy("提交订单前需要核对信息时，遮罩能把注意力集中到确认项。", "Focus attention on the order details before confirmation."),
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
      copy("站点切换深浅主题时，从点击位置扩散能标出变化的起点。", "Reveal the site theme from the click so the change has a clear origin."),
      copy("设置页预览配色时，从按钮中心展开也适合键盘操作。", "A reveal from the button center works for keyboard previews in settings."),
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
      copy("商品封面把名称放在前景，转动时能看出和产品图的距离。", "Place the name above a product image to show depth on tilt."),
      copy("收藏卡让徽章浮在插画上方，指针移动时更容易辨认层次。", "Float a badge above collectible artwork to separate the layers on hover."),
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
      copy("桌面工具栏里，放大指针附近的图标有助于辨认相似工具。", "Magnify nearby icons to distinguish similar desktop tools."),
      copy("应用启动器让相邻图标逐渐放大，方便沿一排查找目标。", "Grow neighboring launcher icons gradually to help users scan the row."),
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
      copy("片头短标题先出现临时字符，适合在结尾揭晓名称。", "Resolve a short opening title to unveil a name at the end."),
      copy("作品集的项目代号逐个还原，可以把视线引向新选中的项目。", "Decode a portfolio project code to draw attention to a new selection."),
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
      copy("帖子点赞时，一次粒子扩散能确认本次点击。", "A single burst acknowledges a like on a post."),
      copy("作品收藏后，让粒子围绕图标散开，视线可以留在作品上。", "Keep attention on the artwork by celebrating a save around its icon."),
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
      copy("挑选候选内容时，卡片跟手旋转能提示当前滑动方向。", "Rotate a candidate card with the drag to signal the swipe direction."),
      copy("相册预览露出下一张的边缘，能提示还有照片可翻。", "Expose the next photo’s edge to signal more images in an album."),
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
      copy("产品分步说明逐张覆盖，读者能沿滚动顺序查看下一步。", "Layer product instructions in order so each scroll brings up the next step."),
      copy("案例集露出上一张的上沿，能提示读者往回滚动复看。", "Leave a sliver of the previous case visible to suggest scrolling back."),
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
      copy("分层插画让近景比远景移动得快，能表现景物距离。", "Move the foreground faster than the background to suggest distance in an illustration."),
      copy("产品首屏把设备和背景分开移动，可以突出产品轮廓。", "Separate a device from its backdrop on a product page to emphasize its silhouette."),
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
      copy("摄影集用小幅画面开场，滚动时逐渐展开细节。", "Start a photo essay with a smaller frame and expand it to show detail."),
      copy("案例封面从留白过渡到铺满容器，可以把注意力引到主图。", "Expand a case study cover into its margins to draw attention to the image."),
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
      copy("阅读长文时收起顶栏，可以多显示几行正文。", "Hide the header to make room for more lines of a long article."),
      copy("商品列表往回滚动时重新显示筛选入口，方便修改条件。", "Bring filters back when shoppers scroll up through a product list."),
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
      copy("购物车数量一次增减一个步长，松手前就能看到新数量。", "Preview one quantity step in a cart before releasing to apply it."),
      copy("预约人数在小范围内变化时，左右拖动就能逐次调整。", "Adjust a small party size with a short drag in either direction."),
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
      copy("音量拖到最大时，轨道继续伸长能提示已经到顶。", "Stretch the track to signal that volume has reached its maximum."),
      copy("亮度拖到最低时，回弹能提示继续拖动也不会再变暗。", "A rebound at minimum brightness signals that the screen cannot get dimmer."),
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
      copy("收件箱回到顶部时，下拉即可查看新邮件。", "Pull at the top of an inbox to check for new mail."),
      copy("动态列表松手后显示刷新状态，用户能知道新内容还在加载。", "Show a refresh state on release so readers know new posts are loading."),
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
      copy("设备增益分档时，指针能显示当前档位离上限还有多远。", "Show how much headroom remains on a stepped gain control."),
      copy("选择风速时，松手吸附可以消除停在两档之间的歧义。", "Snap a fan speed dial on release to make the selected level unambiguous."),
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
      copy("商品筛选把最低价和最高价放在同一条轨道上，方便比较预算跨度。", "Compare the span of a shopping budget by putting both price limits on one track."),
      copy("酒店搜索可以只抬高每晚的最低价，保留原有上限。", "Raise the minimum nightly rate in a hotel search while keeping the ceiling fixed."),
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
      copy("咖啡店点单时可以随时补回刚移除的商品。", "Let customers add a removed drink back to a café order."),
      copy("在套餐页把两种加购项分开计价。", "Price two add-ons separately in a bundle."),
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
      copy("主题编辑器里可以快速比较五种品牌色。", "Compare five brand colors in a theme editor."),
      copy("给笔记标签选色时显示对应色号。", "Show a hex code when assigning a note color."),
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
      copy("为插画挑选色相时可以连续跨过红色。", "Sweep through red while choosing a hue for an illustration."),
      copy("在灯光面板里环绕选择颜色。", "Choose a light color on a circular control."),
    ],
    limit: copy("这里只调整色相，饱和度和亮度保持固定。", "Only hue changes. Saturation and lightness stay fixed."),
    param: "thickness",
    tip: copy("加宽色环，检查手柄是否仍对准色带中线。", "Widen the ring and check that the handle follows its midpoint."),
    notes: [
      copy("以正上方为零，顺时针取 atan2(dx, −dy) 的整度数并对 360 取正余数。环宽为 thickness，中心显示 HSL(hue,82%,52%)。", "Start at the top. Round clockwise atan2(dx, −dy) in degrees modulo 360. Set the ring to thickness and show HSL(hue,82%,52%) in the center."),
      copy("距中心不足 4px 时保留原角度，松手才提交，Escape 撤销预览。", "Keep the original angle within 4px of center. Commit on release and cancel the preview with Escape."),
    ],
    related: [
      link("rgb-mixer", "拖动三条滑轨，色块和十六进制色号同步更新。", "Move three sliders to mix a color and update its hex code."),
      link("magnetic-knob", "用有限角度选档。", "Pick a detent within a limited arc."),
    ],
  },
  "rgb-mixer": {
    scenarios: [
      copy("设计系统里可以逐个通道微调主题色。", "Fine-tune theme colors one channel at a time."),
      copy("为图表系列配色时核对色号。", "Check hex values when styling chart series."),
    ],
    limit: copy("这里只混合不透明颜色，不能调透明度。", "This mixer handles opaque colors only."),
    param: "step",
    tip: copy("把步长设为 1，用方向键逐级比较相邻色值。", "Set the step to 1 to compare adjacent levels with the arrow keys."),
    notes: [
      copy("红绿蓝各用一个 0–255 的原生范围输入。每个数值转为两位大写十六进制，按 RGB 顺序拼接，色块渐变到目标色。", "Use three native ranges from 0 to 255. Pad uppercase hex pairs, join in RGB order, and fade the swatch to the target."),
      copy("拖动精确到 1，键盘越界时截断，其他两个通道保持原值。", "Drag in units of one. Clamp keyboard input and preserve the other channels."),
    ],
    related: [
      link("hue-wheel", "沿圆环拖动，中心色块和角度一起变化。", "Drag around the ring to change the center color and angle."),
      link("color-fan", "点一张色卡，纸扇绕底部展开，选中的颜色抬起。", "Pick a swatch to lift it above a fan of colors."),
    ],
  },
  "image-magnifier": {
    scenarios: [
      copy("从渐变背景中提取按钮配色。", "Sample button colors from a gradient."),
      copy("为海报挑选局部色调时保留完整画面。", "Keep the whole poster in view while inspecting a detail."),
    ],
    limit: copy("示例按渐变公式取色，换成照片后要读取原图像素。", "The demo samples a computed gradient. For photos, read the original pixels."),
    param: "zoom",
    tip: copy("放大倍率越高，镜片里覆盖的原图范围越小。", "Higher magnification shows a smaller region in the lens."),
    notes: [
      copy("以指针百分比为缩放原点，在半径 38px 的圆内放大 zoom 倍。横向按 sRGB 从 #FFB440 插值到 #5040FF，纵向乘以 1 − y/100 取色。", "Scale by zoom around the pointer percentages inside a 38px radius. Interpolate sRGB from #FFB440 to #5040FF across x and multiply by 1 − y/100."),
      copy("中心点取整到百分比，松手提交，Escape 或指针取消时还原取色位置。", "Round coordinates to whole percentages. Commit on release and restore the sample on Escape or pointer cancellation."),
    ],
    related: [
      link("image-comparison", "拖动分界线，在彩色原图和黑白版本之间滑动对比。", "Drag the divider to compare a color image with its grayscale version."),
      link("hue-wheel", "沿圆环拖动，中心色块和角度一起变化。", "Drag around the ring to change the center color and angle."),
    ],
  },
  "mood-slider": {
    scenarios: [
      copy("收集一次服务后的五级满意度。", "Collect a five-point satisfaction rating after a service."),
      copy("记录日记中每天的心情。", "Log a daily mood in a journal."),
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
      copy("预约日期时可以先浏览下个月的空档。", "Browse next month before choosing an appointment date."),
      copy("查阅日记时保留上次选择的日期。", "Keep a journal date selected while browsing."),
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
      copy("核对发布清单时随时查看完成数。", "Track completion on a publishing checklist."),
      copy("整理打包清单时逐项勾选。", "Tick off items on a packing list."),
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
      copy("给专注工作安排一段倒计时。", "Set a countdown for focused work."),
      copy("为短时练习设定结束时间。", "Time a short practice session."),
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
      copy("用拉绳开关预览床头灯的开关状态。", "Preview a bedside lamp with a pull switch."),
      copy("在阅读器中切换局部照明。", "Toggle local lighting in a reader."),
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
      copy("在登录表单中一次粘贴完整的六位数字。", "Paste six digits into a sign-in form in one step."),
      copy("在配对界面提示还差几位。", "Show how many digits remain during device pairing."),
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
      copy("给展览电子票加上随手势变化的反光。", "Add responsive foil to a digital exhibition pass."),
      copy("在会员卡上突出等级徽章。", "Highlight a membership badge on a card."),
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
      copy("在周报里逐日核对访问量。", "Inspect daily visits in a weekly report."),
      copy("查看最近七天的运动记录。", "Review a week of activity data."),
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
      copy("写个人简介时预估还能输入多少字。", "Check space while writing a profile bio."),
      copy("发布短评前检查字数。", "Check the length of a short review before posting."),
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
      copy("在工具栏中快速浏览未读通知。", "Preview unread notifications in a toolbar."),
      copy("依次处理后台导出完成的提醒。", "Dismiss completed export notices one at a time."),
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
      copy("检查照片滤镜对同一处细节的影响。", "Compare a photo detail before and after applying a filter."),
      copy("对照修图前后相同位置的内容。", "Review retouching at the same image coordinates."),
    ],
    limit: copy("两张图片应事先对齐并使用相同裁切。", "Align and crop both source images identically first."),
    param: "size",
    tip: copy("放大手柄，对比触屏下的可见范围。", "Enlarge the handle to check its footprint on touchscreens."),
    notes: [
      copy("两层图像共用尺寸和位置，底层去色，顶层右侧裁去 100% − 当前百分比。分界线使用同一百分比，圆形手柄直径为 size。", "Align equal image layers. Desaturate the base and clip 100% minus the current percentage from the right of the top layer. Center a size-diameter handle on the divider."),
      copy("横拖时允许纵向滚动，松手保留位置，Escape 和指针取消还原分界线。", "Allow vertical scrolling during horizontal drags. Release to keep the position or restore it on Escape or pointer cancellation."),
    ],
    related: [
      link("image-magnifier", "拖动圆形镜片，放大局部并读取中心色号。", "Drag a lens to magnify a detail and sample its center."),
      link("elastic-slider", "试试越过端点的弹性反馈。", "Try stretching past an endpoint."),
    ],
  },
  "radial-menu": {
    scenarios: [
      copy("在编辑器里集中放置插入素材的操作。", "Group insertion tools in an editor."),
      copy("给画布留出空间，按需展开快捷入口。", "Keep canvas shortcuts folded until needed."),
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
      copy("在旅行列表里就地查看路线简介。", "Preview a route within a travel list."),
      copy("在作品集缩略图旁显示项目摘要。", "Show a project summary beside its thumbnail."),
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
      copy("在摄影网格里查看作品说明。", "Read captions in a photo grid."),
      copy("为商品缩略图补充简短信息。", "Show a short note on a product thumbnail."),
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
      copy("给空间有限的工具栏加入搜索。", "Add search to a compact toolbar."),
      copy("在文档列表里临时输入关键词。", "Enter a temporary query in a document list."),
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
      copy("移动端筛选面板需要多档吸附", "a mobile filter panel needs several snap stops"),
      copy("商品详情要从底部露出更多内容", "a product detail panel should reveal more content from the bottom"),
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
      copy("播放队列需要让用户调整曲目顺序", "a play queue lets listeners change track order"),
      copy("待办清单要按优先级重新排列", "a task list should be sorted by priority"),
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
      copy("常见问题列表需要逐条展开回答", "an FAQ list reveals one answer at a time"),
      copy("设置页要把高级选项收在标题下面", "a settings page tucks advanced options under headers"),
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
      copy("图片故事需要横向浏览并自动对齐", "an image story should browse sideways and align automatically"),
      copy("推荐卡片要在窄屏里逐张查看", "recommendation cards need one-at-a-time viewing on narrow screens"),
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
      copy("代码片段按钮要给一次明确的复制反馈", "a snippet button needs clear feedback after a copy"),
      copy("邀请码旁边需要短时的成功提示", "an invite code needs a brief success cue"),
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
      copy("附件按钮需要展示上传中的进度", "an attachment button needs to show upload progress"),
      copy("表单提交图标要区分进行中和已完成", "a form action icon should distinguish progress from completion"),
    ],
    limit: copy("示例用定时器模拟进度，不发出真实上传请求。", "The demo uses a timer to simulate progress and sends no real upload request."),
    param: "size",
    tip: copy("拖动圆环尺寸滑块，从最小值调到最大值，检查圆环在 progressMs 内从 0 填到 100%，随后显示对勾并在 successMs 后复原。", "Move the Ring size slider from minimum to maximum and check that the ring fills from 0 to 100% over progressMs, then shows a check and resets after successMs."),
    notes: [
      copy("圆环边长是 size，描边宽 5px，内部图标随状态变化，完成后对勾在圆环中心缩放出现。", "The ring is size pixels square with a 5px stroke. The inner icon changes by state, and the completion check scales in at its center."),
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
      copy("邮箱输入框需要短促的错误反馈", "an email field needs brief feedback on invalid submit"),
      copy("表单校验要用动作补充文字提示", "form validation benefits from motion alongside a text error"),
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
      copy("商品列表要把加购结果指向购物车", "a product list should point add-to-cart feedback at the cart"),
      copy("商城卡片需要让用户看清商品去了哪里", "a store card should show where the item went"),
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
      copy("移动端工具条需要有趣的更多入口", "a mobile toolbar wants a playful more-actions entry"),
      copy("创作工具要把发布类操作收在一个圆按钮里", "a creator tool should group publishing actions behind one round button"),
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
      copy("定价页的主按钮需要持续的边框高光", "a pricing page primary action needs a moving rim highlight"),
      copy("深色界面的订阅按钮要吸引悬停注意", "a subscription button on a dark interface should reward hover"),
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
      copy("产品引导页需要低干扰的渐变背景", "an onboarding page needs a calm gradient backdrop"),
      copy("卡片封面要用色块运动营造空间感", "a cover card should use moving color fields for depth"),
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
      copy("深色头图需要柔和的光带运动", "a dark hero needs soft moving bands of light"),
      copy("产品发布页要在标题后面加入极光层次", "a launch page wants layered aurora light behind its headline"),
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
      copy("技术产品页需要低对比度的粒子网络", "a technical product page needs a low-contrast network of points"),
      copy("数据平台封面要用节点连线表达连接", "a data platform cover should express connection through linked nodes"),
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
      copy("仪表盘背景需要跟随指针的聚光效果", "a dashboard backdrop should track the pointer with a spotlight"),
      copy("功能展示区要用网格高光强调当前区域", "a feature section should highlight the active area through a dot grid"),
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
      copy("音乐封面需要可点按的水波反馈", "album artwork needs a tap response like rippling water"),
      copy("产品主视觉要让用户与图片发生互动", "a hero illustration should respond when touched"),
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
      copy("删除项目前需要一次防误触确认", "deleting an item needs a deliberate confirmation"),
      copy("结账页要用滑动动作确认付款", "a checkout page should confirm payment with a slide"),
    ],
    limit: copy("示例确认后只切换本地状态，不执行真实付款或删除。", "The demo switches local state only and performs no real payment or deletion."),
    param: "distance",
    tip: copy("拖动确认阈值滑块，从最小值调到最大值，检查手柄停到右端并显示已确认，一次手势只计数一次。", "Move the Confirm threshold slider from minimum to maximum and check that the knob rests at the right end with a confirmed label, counting one submission per gesture."),
    notes: [
      copy("轨道宽度占舞台，高为 height，手柄直径等于轨道高度减 8px，可移动行程为轨道宽度减手柄直径，阈值按行程百分比计算。", "Fill the stage width with a track height high. The knob is height minus 8px wide, and its travel is track width minus knob width. Apply distance to that travel."),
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
      copy("作品集导航要在多类项目间切换下拉内容", "a portfolio navigation needs a dropdown that changes content between categories"),
      copy("工具站要在一行导航里放下分组菜单", "a tool site should fit grouped menus under one nav row"),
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
      copy("文章编辑器需要输入多个主题标签", "an article editor needs several topic tags"),
      copy("筛选表单要展示可删除的条件标签", "a filter form should show removable condition chips"),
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
      copy("开场标题需要粒子聚成品牌词", "an opening title should assemble particles into a brand word"),
      copy("活动页面要用点按散开再聚合强调主标题", "an event page should emphasize its headline with a scatter and regather"),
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
      copy("字体展示页要让每个字符对指针作出反应", "a type specimen should react character by character to the pointer"),
      copy("品牌标题需要在悬停时突出指针附近的字母", "a brand headline should emphasize letters near the pointer on hover"),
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
      copy("产品页需要在三个内容分区之间切换", "a product page should switch between three content sections"),
      copy("个人主页要用标签整理作品与介绍", "a profile page should organize work and bio under tabs"),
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
      copy("画质设置需要在几个档位间选择", "a quality setting should choose among a few levels"),
      copy("结账页要选择配送速度", "a checkout page should pick a delivery speed"),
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
      copy("待办清单需要清楚的勾选反馈", "a todo list needs clear completion feedback"),
      copy("设置页要用轻量动画强调已启用项", "a settings page should emphasize enabled items"),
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
      copy("个人资料页需要展示资料完整度", "a profile page should show completion progress"),
      copy("训练打卡需要点按记录一次进度", "a workout tracker should log a step with one tap"),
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
      copy("票券卡片要隐藏背面使用说明", "a ticket card should hide instructions on its back"),
      copy("照片卡片要有可揭开的标题", "a photo card should reveal its caption by peeling"),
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
      link("cursor-trail", "指针粒子拖尾提供另一种节奏和动手反馈，可以接着比较。", "Pointer Particle Trail offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "swipe-to-delete": {
    scenarios: [
      copy("消息列表需要快速滑动删除", "a message list needs fast swipe deletion"),
      copy("文件清单要在窄屏中露出删除操作", "a file list should reveal delete on narrow screens"),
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
      link("cursor-trail", "指针粒子拖尾提供另一种节奏和动手反馈，可以接着比较。", "Pointer Particle Trail offers another pacing and hands-on feedback pattern to compare next."),
      link("flip-card-reveal", "点击翻面卡片提供另一种节奏和动手反馈，可以接着比较。", "Flip Card Reveal offers another pacing and hands-on feedback pattern to compare next."),
    ],
  },
  "cursor-trail": {
    scenarios: [
      copy("创意工具页需要指针经过时的轨迹反馈", "a creative tool page wants pointer motion feedback"),
      copy("产品演示要突出可拖动画布的范围", "a product demo should emphasize the bounds of a draggable canvas"),
    ],
    limit: copy("示例只在舞台内绘制，不替换系统光标。", "The demo draws inside its stage only and never replaces the system cursor."),
    param: "count",
    tip: copy("拖动粒子数量滑块，从最小值调到最大值，检查指针路径上留下连续小点，移动越快间距越大，停下后在 life 内逐个淡出。", "Move the Particle count slider from minimum to maximum and check that dots trail along the path with wider spacing at higher speed, then each fades within life after movement stops."),
    notes: [
      copy("画布占满约 320×180px 的圆角舞台，最多存在 count 个粒子，初始直径 size，沿生命期缩小且透明度降到零，超出数量时回收最旧粒子。", "Fill a rounded stage of about 320×180px. Keep at most count dots that start at size pixels, shrink and fade to zero over their life, recycling the oldest when the cap is reached."),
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
      copy("团队介绍卡片要在背面显示联系方式", "a team card should show contact details on its back"),
      copy("活动票卡需要翻面查看入场说明", "an event card should reveal entry notes on the back"),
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
      copy("完成清单后需要一次庆祝反馈", "finishing a checklist should earn a quick celebration"),
      copy("活动页抽奖按钮要显示中奖动画", "a raffle button on an event page should show a winning burst"),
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
      copy("结账流程需要展示配送、支付、完成三步", "a checkout flow should show delivery, payment, and done"),
      copy("开户引导要标出当前步骤与已完成项", "an account setup guide should mark the current and completed steps"),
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
      copy("落地页主标题需要悬停时的金属光泽", "a landing page headline should catch a metallic sheen on hover"),
      copy("活动页需要强调一个品牌词", "an event page should emphasize one brand word"),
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
      copy("客服产品页需要气泡轮流展示常见提问", "a support product page should rotate common questions in a bubble"),
      copy("个人主页要用打字效果介绍三项技能", "a portfolio should type out three skills in turn"),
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
      copy("演出排期页需要翻牌时刻表", "an event schedule needs a flipping timetable"),
      copy("复古主题标题要一次切换一行短码", "a retro heading should switch a short line of codes"),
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
      copy("设计系统页需要对比两套标题配色", "a design system page should compare two headline palettes"),
      copy("品牌页要用拖动展示双色主张", "a brand page should reveal a two-color statement by dragging"),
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
      copy("深色封面标题需要跟随指针的反色聚光", "a dark cover needs an inverting spotlight that follows the pointer"),
      copy("创意工作室页要用大标题展示混合模式", "a studio page should showcase blending across a large headline"),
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
      copy("页脚导航需要统一的下划线指示", "a footer nav needs one shared underline indicator"),
      copy("文章目录需要在三个章节入口间切换", "an article menu should move among three section links"),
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
      copy("首页标题需要轮换三个动词", "a home headline should rotate three verbs"),
      copy("产品副标题要强调实际用途", "a product subtitle should emphasize its current use case"),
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
      copy("价格页需要突出免费试用短语", "a pricing page should emphasize the free trial phrase"),
      copy("课程介绍要标出三个关键词之一", "a course intro should mark one of its keywords"),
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
      copy("编辑器工具栏需要说明三个图标按钮", "an editor toolbar should label three icon buttons"),
      copy("数据面板要用气泡解释指标名称", "a metrics panel should explain control names through tooltips"),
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
      copy("作品集需要按类别筛选八张项目卡", "a portfolio should filter eight project cards by type"),
      copy("模板商店要在窄屏里切换卡片分类", "a template shop should switch card categories on narrow screens"),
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
      copy("说明面板需要在顶部显示阅读进度", "an instruction panel should show reading progress along the top"),
      copy("长文预览要提示还剩多少内容", "a long preview should indicate how much remains"),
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
      copy("作品清单需要随滚动速度出现的速度感", "a work index should convey speed through quick scroll response"),
      copy("音乐列表要轻微呼应滚动节奏", "a music list should respond lightly to scrolling rhythm"),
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
      copy("作品集需要在纵向滚动中展示横向项目轨", "a portfolio should reveal a horizontal project rail during vertical scroll"),
      copy("文章章节要在滚动时切换配图", "an article chapter should shift its illustrations while scrolling"),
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
      copy("新品章节需要在滚动中揭开主视觉", "a launch chapter should unveil its hero visual while scrolling"),
      copy("专题封面要用幕帘过渡到正文图片", "a feature cover should transition to its article image through curtains"),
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
      copy("功能说明要在三步流程中标注当前阶段", "a feature tour should label the active stage across three steps"),
      copy("新手引导需要在说明区旁固定序号", "an onboarding guide should pin step numbers beside its notes"),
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
      copy("故事线需要用波浪线显示阅读进度", "a story page should show reading progress as a wavy path"),
      copy("步骤面板要在顶部绘制路径进度", "a step panel should trace path progress across its top"),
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
      copy("定价页需要在三档套餐间单选", "a pricing page should pick one of three plans"),
      copy("订阅设置要突出当前方案权益", "a subscription setting should highlight the active plan benefits"),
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
      copy("媒体卡片要在加载时避免突然跳出清晰图", "a media card should avoid a sharp image popping in abruptly"),
      copy("作品封面需要可重播的清晰化过渡", "a cover should offer a replayable sharpening transition"),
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
      copy("旅行页需要四个目的地分栏展示", "a travel page should showcase four destinations in one row"),
      copy("作品集要用分栏对比四个项目", "a portfolio should compare four projects in split panels"),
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
      copy("订阅表单需要在空输入框中显示邮箱标签", "a signup form should label an empty email field inside the box"),
      copy("登录页要用精简输入框呈现账号字段", "a sign-in page should present an account field with minimal chrome"),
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
