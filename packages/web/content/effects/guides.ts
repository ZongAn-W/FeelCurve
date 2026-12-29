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
};
