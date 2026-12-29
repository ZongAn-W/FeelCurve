import type { Locale } from "@/lib/i18n";

export type SearchCopy = Record<Locale, { title: string; description: string }>;

export const homeCopy: SearchCopy = {
  zh: {
    title: "FeelCurve 手感 · 免费前端动效库与 AI 动效提示词",
    description: "在线试玩按钮、文字、卡片和滚动动效，调整动画参数，查看源码，复制适用于 React、Vue、GSAP 等技术栈的中英文 AI 提示词。",
  },
  en: {
    title: "FeelCurve | Free UI Animation Library and AI Coding Prompts",
    description: "Try interactive button, text, card, and scroll animations. Adjust the motion, view the source, and copy AI coding prompts for React, Vue, GSAP, and more.",
  },
};

export const libraryCopy: SearchCopy = {
  zh: {
    title: "网页动效库 · 按钮悬停、文字入场与滚动视差 | FeelCurve",
    description: "按类别浏览网页微交互，在卡片里直接试用磁吸按钮、数字滚轴、滚动视差等效果。打开工作台调整参数，查看源码或复制 AI 提示词。",
  },
  en: {
    title: "UI Animation Examples for Buttons, Text, and Scrolling | FeelCurve",
    description: "Browse interactive examples by category. Try magnetic buttons, rolling digits, and parallax scrolling, then adjust the settings or copy a prompt.",
  },
};

export const effectCopy: Record<string, SearchCopy> = {
  "magnetic-button": {
    zh: {
      title: "磁吸按钮动效 · 鼠标跟随吸附效果在线演示与源码 | FeelCurve",
      description: "鼠标靠近时，按钮向指针移动，离开后弹回原位。试着调节吸附距离、弹簧刚度和阻尼，查看源码或复制带有当前参数的 AI 提示词。",
    },
    en: {
      title: "Magnetic Button Animation Demo and Source Code | FeelCurve",
      description: "Move the cursor near a button to pull it closer. Adjust the pull distance, stiffness, and damping, then view the source or copy an AI prompt.",
    },
  },
  "spotlight-card": {
    zh: {
      title: "光斑卡片 · 鼠标跟随发光与悬停高亮效果 | FeelCurve",
      description: "移动鼠标，观察光斑如何沿着卡片表面移动并点亮边框。改变光斑半径、亮度和倾斜角度，试出适合产品卡片的悬停效果。",
    },
    en: {
      title: "Spotlight Card with a Glow That Follows the Cursor | FeelCurve",
      description: "Move the pointer across the card to light up its surface and border. Adjust the glow radius, intensity, and tilt for a product card.",
    },
  },
  "staggered-text": {
    zh: {
      title: "文字逐字浮现动画 · 网页标题模糊淡入效果 | FeelCurve",
      description: "让标题从模糊到清晰，逐字向上浮现。切换按字或按词播放，调整间隔、上浮距离和初始模糊程度，预览整行文字的入场节奏。",
    },
    en: {
      title: "Staggered Text Reveal with a Blur Effect | FeelCurve",
      description: "Reveal a headline one letter or word at a time. Change the delay, starting blur, and vertical distance to see how they affect the entrance.",
    },
  },
  "liquid-glass-button": {
    zh: {
      title: "液态玻璃按钮 · 毛玻璃高光与按压回弹动效 | FeelCurve",
      description: "把鼠标移过半透明按钮，观察高光如何跟随指针。按下再松开，比较背景模糊、玻璃着色和回弹幅度对按钮外观的影响。",
    },
    en: {
      title: "Liquid Glass Button with Highlights and Spring Feedback | FeelCurve",
      description: "Move the pointer over a translucent button, then press and release it. Adjust the backdrop blur, tint, and bounce to customize the effect.",
    },
  },
  "submit-button": {
    zh: {
      title: "提交按钮动画 · 加载转圈、成功打勾与失败反馈 | FeelCurve",
      description: "点击提交，预览按钮从文字切到加载环再画出对勾的过程。可以模拟提交失败，也可以调整对勾绘制速度和成功状态的停留时间。",
    },
    en: {
      title: "Submit Button Animation with Loading, Success, and Error States | FeelCurve",
      description: "Try the spinner, watch a check mark draw itself, or simulate a failed submission. Set how quickly the check appears and how long it stays visible.",
    },
  },
  "jelly-toggle": {
    zh: {
      title: "果冻开关动画 · 拖动滑块拉伸与弹性回位 | FeelCurve",
      description: "点击或拖动开关，观察滑块如何随拖动距离拉长，松手后弹到一侧。调整拉伸比例和切换时长，比较轻点和拖动的手感。",
    },
    en: {
      title: "Jelly Toggle Switch with Drag and Stretch | FeelCurve",
      description: "Drag the switch to stretch the thumb, then let go to see it spring into place. Compare tap and drag behavior at different speeds and stretch ratios.",
    },
  },
  "hold-to-delete": {
    zh: {
      title: "长按确认删除按钮 · 环形进度与松手取消动画 | FeelCurve",
      description: "按住按钮让进度环走满，中途松开即可取消。用鼠标或键盘试试长按确认，调节按住时长、进度回退速度和圆环粗细。",
    },
    en: {
      title: "Hold to Delete Button with a Progress Ring | FeelCurve",
      description: "Hold the button to fill a progress ring or release early to cancel. Test keyboard input and adjust the hold time, reset speed, and ring thickness.",
    },
  },
  "animated-number": {
    zh: {
      title: "数字滚动动画 · 金额变化与数据计数器 | FeelCurve",
      description: "预览金额和统计数字从旧值连续变化到新值的效果。调整计数时长、小数位和千分位格式，看看数字在仪表盘里如何更新。",
    },
    en: {
      title: "Animated Number Counter for Dashboard Metrics | FeelCurve",
      description: "Watch a balance or metric count from its previous value to the next. Set the duration, decimal places, and thousands separators for your dashboard.",
    },
  },
  "digit-roller": {
    zh: {
      title: "数字滚轴动画 · 逐位翻滚的里程表效果 | FeelCurve",
      description: "每一位数字沿独立滚轴向上翻动，依次停在目标值。调整滚动圈数、总时长和各位启动间隔，比较同时滚动与逐位进位的效果。",
    },
    en: {
      title: "Rolling Digits and Odometer Animation | FeelCurve",
      description: "Spin each digit on its own reel. Set the minimum number of turns, total duration, and delay between digits, then try the carry effect.",
    },
  },
  "skeleton-shimmer": {
    zh: {
      title: "骨架屏加载动画 · 卡片占位与流光扫过效果 | FeelCurve",
      description: "预览内容加载时高光扫过占位块的效果。切换整张卡片或逐块扫光，调节高光强度、移动时长、圆角和各块之间的延迟。",
    },
    en: {
      title: "Skeleton Loading Animation with a Shimmer Effect | FeelCurve",
      description: "Sweep a highlight across the whole card or stagger it across individual placeholders. Tune the brightness, speed, corner radius, and delay.",
    },
  },
  "stagger-list": {
    zh: {
      title: "列表错落入场动画 · 列表项依次上浮出现 | FeelCurve",
      description: "让列表各行按顺序向上浮现。调节行间隔、上浮距离和单行动画时长，限制长列表的等待时间，预览新增一行时的效果。",
    },
    en: {
      title: "Staggered List Entrance Animation | FeelCurve",
      description: "Reveal rows in sequence and preview what happens when a new row appears. Set the rise distance, row duration, and maximum stagger delay.",
    },
  },
  "toast-exit": {
    zh: {
      title: "Toast 消息提示动画 · 浮层自动消失与列表补位 | FeelCurve",
      description: "预览短消息弹出、停留和自动消失的过程。分别设置入场和退场时长，调整移动距离，观察提示消失后其他消息如何补位。",
    },
    en: {
      title: "Toast Notification Exit and Stack Animation | FeelCurve",
      description: "Preview a toast appearing and disappearing, then watch nearby messages move into place. Set the entrance, hold, and exit times independently.",
    },
  },
  "nav-indicator": {
    zh: {
      title: "导航滑动指示条 · 标签切换下划线动画 | FeelCurve",
      description: "切换导航标签，观察下划线如何从当前项滑到下一项。调节滑动时长和指示条高度，试试弹性拉伸、微光和墨滴相连。",
    },
    en: {
      title: "Sliding Underline Animation for Navigation Tabs | FeelCurve",
      description: "Switch tabs to slide the underline between labels. Adjust its height and speed, then try elastic stretch, a subtle glow, or Ink Drops.",
    },
  },
  "modal-entrance": {
    zh: {
      title: "弹窗入场动画 · 遮罩淡入与面板缩放 | FeelCurve",
      description: "打开弹窗，比较背景遮罩和面板先后出现的效果。调整起始位置、缩放比例和关闭时长，预览对话框打开与收起的过程。",
    },
    en: {
      title: "Modal Entrance Animation with a Fading Backdrop | FeelCurve",
      description: "Open and close a dialog to compare panel and backdrop timing. Set the starting offset, scale, and exit duration.",
    },
  },
  "theme-reveal": {
    zh: {
      title: "深浅色主题切换动画 · 从点击位置扩散的圆形遮罩 | FeelCurve",
      description: "点击切换深色和浅色模式，看新主题从点击处向外铺开。调整圆形扩散时长，选择扩散起点，设置浏览器不支持该动画时的淡入效果。",
    },
    en: {
      title: "Circular Reveal for Dark and Light Mode | FeelCurve",
      description: "Switch between light and dark themes with a circle that expands from the click. Adjust its origin and duration, or configure a fade fallback.",
    },
  },
  "tilt-card": {
    zh: {
      title: "3D 倾斜卡片动效 · 鼠标悬停透视与分层视差 | FeelCurve",
      description: "移动指针转动卡片，观察前景和背景的相对位移。调节倾斜上限、透视距离和前景深度，再试试不同阻尼下的回弹效果。",
    },
    en: {
      title: "3D Tilt Card with Layered Hover Parallax | FeelCurve",
      description: "Move the cursor to tilt the card and shift the foreground against the background. Adjust perspective, layer depth, tilt limits, and spring damping.",
    },
  },
  "dock-magnification": {
    zh: {
      title: "Dock 图标放大动画 · 鼠标滑过工具栏的波浪效果 | FeelCurve",
      description: "将鼠标沿工具栏移动，靠近指针的图标会依次放大。调整最大倍率和影响半径，比较只突出当前图标和带动相邻图标的效果。",
    },
    en: {
      title: "Dock Magnification on Icon Hover | FeelCurve",
      description: "Move along the toolbar to enlarge nearby icons. Change the magnification and radius to highlight a single icon or include its neighbors.",
    },
  },
  "text-scramble": {
    zh: {
      title: "文字解码动画 · 随机字符逐渐变成标题 | FeelCurve",
      description: "预览随机字符快速跳动、逐个还原成标题的效果。调整字符变化频率、随机字符占比和解码时长，控制整句话多久能读清。",
    },
    en: {
      title: "Text Scramble and Decode Animation | FeelCurve",
      description: "Turn a string of changing symbols into a readable headline. Set how often characters change, how many scramble, and how long the reveal takes.",
    },
  },
  "like-burst": {
    zh: {
      title: "点赞爱心动画 · 点击回弹与粒子爆发效果 | FeelCurve",
      description: "点击爱心，观察图标弹起、两圈粒子向外散开和点赞数更新。调节粒子数量、扩散半径、弹跳高度和动画时长。",
    },
    en: {
      title: "Like Button with a Heart and Particle Burst | FeelCurve",
      description: "Click the heart to update the count and send two rings of particles outward. Tune the particle count, burst radius, bounce height, and duration.",
    },
  },
  "swipe-stack": {
    zh: {
      title: "堆叠卡片滑动动画 · 拖拽切换与松手回弹 | FeelCurve",
      description: "拖动顶层卡片，试试轻拖回弹与快速甩到下一张的区别。调整卡片间距、后层缩放、切换距离和速度，预览相册翻页效果。",
    },
    en: {
      title: "Swipeable Card Stack with Spring Feedback | FeelCurve",
      description: "Drag the top card a short distance or flick it away. Adjust the spacing, scale, and swipe thresholds to customize a gallery.",
    },
  },
  "scroll-text-reveal": {
    zh: {
      title: "滚动文字点亮动画 · 文字随页面滚动逐渐清晰 | FeelCurve",
      description: "滚动阅读一段文字，看字句随进度逐渐变亮。调节初始透明度、模糊程度和过渡宽度，控制同时点亮多少字。",
    },
    en: {
      title: "Text Reveal on Scroll with Progressive Highlighting | FeelCurve",
      description: "Scroll through a paragraph to bring its words into focus. Set the initial opacity, blur, and transition width to control how much text lights up at once.",
    },
  },
  "scroll-card-stack": {
    zh: {
      title: "滚动卡片层叠动画 · 网页卡片依次覆盖效果 | FeelCurve",
      description: "向下滚动，让下一张卡片盖住上一张。调整卡片间距、后层缩放和滚动距离，预览作品集或分步介绍里的叠放效果。",
    },
    en: {
      title: "Stacking Cards on Scroll | FeelCurve",
      description: "Scroll to layer each card over the previous one. Set the spacing, background scale, and scroll distance for a portfolio or a step-by-step guide.",
    },
  },
  "scroll-parallax": {
    zh: {
      title: "多层滚动视差动画 · 网页前景与背景差速移动 | FeelCurve",
      description: "滚动页面，观察近景和远景以不同速度移动。调节速度比、最大位移和跟随延迟，预览风景插画或产品首屏的纵深效果。",
    },
    en: {
      title: "Multilayer Parallax Scrolling Demo | FeelCurve",
      description: "Scroll to move the foreground and background at different speeds. Adjust their speed ratio, travel distance, and delay to add depth to a hero image.",
    },
  },
  "scroll-image-zoom": {
    zh: {
      title: "滚动缩放图片动画 · 从圆角缩略图放大到全幅 | FeelCurve",
      description: "滚动时图片逐步放大，圆角随之收起。调整起始比例、圆角和滚动距离，比较产品大图或摄影作品从缩略图展开的过程。",
    },
    en: {
      title: "Scroll to Zoom from a Thumbnail to a Full-Width Image | FeelCurve",
      description: "Expand a rounded thumbnail into a full-width image as you scroll. Tune the starting scale, corner radius, and scroll distance for a photo or product shot.",
    },
  },
  "auto-hide-nav": {
    zh: {
      title: "隐藏式导航栏动效 · 下滚隐藏、上滚显示 | FeelCurve",
      description: "向下滚动收起顶部导航，向上滚动让它重新出现。设置触发距离以忽略小幅滚动，分别调整收起和显示的速度。",
    },
    en: {
      title: "Auto-Hide Navigation Bar on Scroll | FeelCurve",
      description: "Scroll down to hide the header and up to bring it back. Set a threshold to ignore small movements and choose separate hide and reveal durations.",
    },
  },
  "elastic-slider": {
    zh: {
      title: "弹性滑块 · 音量调节与边缘回弹 | FeelCurve",
      description: "拖动音量滑块，试试拉过端点时的阻力。调整最大拉伸距离和回弹时长，查看实现源码并复制提示词。",
    },
    en: {
      title: "Elastic Volume Slider with Edge Resistance | FeelCurve",
      description: "Pull the volume slider past its limits. Tune the stretch and return duration, inspect the React source, and copy a prompt for your stack.",
    },
  },
  "pull-to-refresh": {
    zh: {
      title: "下拉刷新 · 列表手势与刷新反馈 | FeelCurve",
      description: "在列表顶部下拉并松手，试试不同的触发距离和复位时长。查看如何处理取消手势、重复刷新和键盘操作。",
    },
    en: {
      title: "Pull to Refresh for Scrollable Lists | FeelCurve",
      description: "Try a pull gesture at the top of a list. Tune the threshold and return duration and see how to handle cancellations and repeated requests.",
    },
  },
  "magnetic-knob": {
    zh: {
      title: "磁吸旋钮 · 旋转选档与吸附动画 | FeelCurve",
      description: "旋转增益旋钮，观察指针如何吸到最近一档。调整刻度跨度与吸附时长，复制支持键盘调节的旋钮提示词。",
    },
    en: {
      title: "Magnetic Knob with Snap Points | FeelCurve",
      description: "Turn the gain knob to preview a level and release to snap to a tick. Adjust the sweep and snap duration and copy a keyboard-accessible dial prompt.",
    },
  },
  "range-slider": {
    zh: {
      title: "双环区间 · 双手柄价格滑块 | FeelCurve",
      description: "分别拖动价格上下限，试试不同的最小间距和价格步长。查看两个手柄的键盘操作和边界处理源码。",
    },
    en: {
      title: "Dual-Handle Price Range Slider | FeelCurve",
      description: "Set a minimum gap and step size for a price range. Try both handles, test keyboard controls, and inspect how each limit constrains the other.",
    },
  },
  "drag-stepper": {
    zh: {
      title: "拖动加减计数器 · 预览并调整数量 | FeelCurve",
      description: "左右拖动数字预览新数量，松手确认，拖回中间撤销。试试不同的触发距离、回中时长和数值步长，复制适合购物车的交互提示词。",
    },
    en: {
      title: "Drag Stepper for Quantity Controls | FeelCurve",
      description: "Drag to preview a quantity, release to confirm, or pull back to cancel. Tune the threshold, return duration, and step size for a shopping cart.",
    },
  },
  "cart-updates": {
    zh: { title: "购物车数量更新 · 交互演示与源码 | FeelCurve", description: "点按加减同步更新合计，数量归零时只留加号。调节展开宽度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Cart Updates Demo and Source Code | FeelCurve", description: "Adjust an item to update the total and collapse empty rows to a plus button. Adjust open width and transition duration, then inspect the code and prompt." },
  },
  "color-fan": {
    zh: { title: "纸扇色卡 · 交互演示与源码 | FeelCurve", description: "点一张色卡，纸扇绕底部展开，选中的颜色抬起。调节展开角度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Swatch Fan Demo and Source Code | FeelCurve", description: "Pick a swatch to lift it above a fan of colors. Adjust fan angle and transition duration, then inspect the code and prompt." },
  },
  "hue-wheel": {
    zh: { title: "色相圆环 · 交互演示与源码 | FeelCurve", description: "沿圆环拖动，中心色块和角度一起变化。调节环宽和过渡时长，查看组件源码与提示词。" },
    en: { title: "Hue Wheel Demo and Source Code | FeelCurve", description: "Drag around the ring to change the center color and angle. Adjust ring width and transition duration, then inspect the code and prompt." },
  },
  "rgb-mixer": {
    zh: { title: "三色混合器 · 交互演示与源码 | FeelCurve", description: "拖动三条滑轨，色块和十六进制色号同步更新。调节键盘步长和过渡时长，查看组件源码与提示词。" },
    en: { title: "RGB Mixer Demo and Source Code | FeelCurve", description: "Move three sliders to mix a color and update its hex code. Adjust keyboard step and transition duration, then inspect the code and prompt." },
  },
  "image-magnifier": {
    zh: { title: "图片放大镜 · 交互演示与源码 | FeelCurve", description: "拖动圆形镜片，放大局部并读取中心色号。调节放大倍率和过渡时长，查看组件源码与提示词。" },
    en: { title: "Image Magnifier Demo and Source Code | FeelCurve", description: "Drag a lens to magnify a detail and sample its center. Adjust magnification and transition duration, then inspect the code and prompt." },
  },
  "mood-slider": {
    zh: { title: "心情滑块 · 交互演示与源码 | FeelCurve", description: "拖动评分滑块，表情从皱眉变成微笑。调节嘴角弧度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Mood Slider Demo and Source Code | FeelCurve", description: "Slide the rating to turn a frown into a smile. Adjust smile depth and transition duration, then inspect the code and prompt." },
  },
  "month-picker": {
    zh: { title: "翻月日历 · 交互演示与源码 | FeelCurve", description: "点箭头翻月，选中的日期在返回时重新亮起。调节翻月距离和过渡时长，查看组件源码与提示词。" },
    en: { title: "Month Picker Demo and Source Code | FeelCurve", description: "Page through months and return to the highlighted date. Adjust slide distance and transition duration, then inspect the code and prompt." },
  },
  "spring-checkbox": {
    zh: { title: "弹性复选框 · 交互演示与源码 | FeelCurve", description: "勾选任务时方框收缩回弹，对勾随笔画出现。调节收缩幅度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Spring Checkbox Demo and Source Code | FeelCurve", description: "Check a task to bounce the box and draw the checkmark. Adjust compression and transition duration, then inspect the code and prompt." },
  },
  "ring-timer": {
    zh: { title: "环形计时器 · 交互演示与源码 | FeelCurve", description: "转动外圈设定时长，按中央按钮开始或暂停。调节分钟步长和过渡时长，查看组件源码与提示词。" },
    en: { title: "Ring Timer Demo and Source Code | FeelCurve", description: "Turn the dial to set a timer and press the center to start or pause. Adjust minute step and transition duration, then inspect the code and prompt." },
  },
  "pull-cord-switch": {
    zh: { title: "拉绳灯开关 · 交互演示与源码 | FeelCurve", description: "向下拉灯绳，达到距离后松手切换灯光。调节触发距离和过渡时长，查看组件源码与提示词。" },
    en: { title: "Pull Cord Switch Demo and Source Code | FeelCurve", description: "Pull down and release past the threshold to toggle the lamp. Adjust pull threshold and transition duration, then inspect the code and prompt." },
  },
  "verification-code-input": {
    zh: { title: "验证码输入框 · 交互演示与源码 | FeelCurve", description: "输入数字时焦点框前移，第六位填满后依次上跳。调节完成抬升和过渡时长，查看组件源码与提示词。" },
    en: { title: "Verification Code Input Demo and Source Code | FeelCurve", description: "Type digits to advance the highlight and lift all six on completion. Adjust digit lift and transition duration, then inspect the code and prompt." },
  },
  "holographic-card": {
    zh: { title: "全息镭射卡片 · 交互演示与源码 | FeelCurve", description: "横移指针，彩色反光扫过卡面，圆章反向转动。调节反光强度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Holographic Card Demo and Source Code | FeelCurve", description: "Move across the pass to sweep the foil and rotate its seal in reverse. Adjust glare opacity and transition duration, then inspect the code and prompt." },
  },
  "trend-inspector": {
    zh: { title: "趋势图查数 · 交互演示与源码 | FeelCurve", description: "沿折线横拖，标记吸附到最近一天并显示读数。调节标记半径和过渡时长，查看组件源码与提示词。" },
    en: { title: "Trend Inspector Demo and Source Code | FeelCurve", description: "Drag across the line to inspect the nearest daily value. Adjust marker radius and transition duration, then inspect the code and prompt." },
  },
  "character-counter": {
    zh: { title: "多行字数反馈 · 交互演示与源码 | FeelCurve", description: "输入文字时进度条增长，超过上限显示超出的字数。调节字数上限和过渡时长，查看组件源码与提示词。" },
    en: { title: "Character Counter Demo and Source Code | FeelCurve", description: "Type to fill a meter and see how many characters exceed the limit. Adjust character limit and transition duration, then inspect the code and prompt." },
  },
  "expandable-status-pill": {
    zh: { title: "展开式通知胶囊 · 交互演示与源码 | FeelCurve", description: "点开未读胶囊，逐条查看消息，已读后数量递减。调节展开宽度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Expandable Status Pill Demo and Source Code | FeelCurve", description: "Expand the pill to read messages and lower the unread count. Adjust open width and transition duration, then inspect the code and prompt." },
  },
  "image-comparison": {
    zh: { title: "图片对比滑块 · 交互演示与源码 | FeelCurve", description: "拖动分界线，在彩色原图和黑白版本之间滑动对比。调节手柄直径和过渡时长，查看组件源码与提示词。" },
    en: { title: "Image Comparison Slider Demo and Source Code | FeelCurve", description: "Drag the divider to compare a color image with its grayscale version. Adjust handle diameter and transition duration, then inspect the code and prompt." },
  },
  "radial-menu": {
    zh: { title: "径向菜单 · 交互演示与源码 | FeelCurve", description: "点开加号，四个素材入口沿圆周向外展开。调节展开半径和过渡时长，查看组件源码与提示词。" },
    en: { title: "Radial Menu Demo and Source Code | FeelCurve", description: "Press plus to spread four media choices around a circle. Adjust menu radius and transition duration, then inspect the code and prompt." },
  },
  "expandable-card": {
    zh: { title: "卡片展开详情 · 交互演示与源码 | FeelCurve", description: "点按封面，卡片横向展开，标题移到简介上方。调节详情宽度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Expandable Card Demo and Source Code | FeelCurve", description: "Press the cover to widen the card and move its title above the summary. Adjust detail width and transition duration, then inspect the code and prompt." },
  },
  "directional-reveal": {
    zh: { title: "方向揭幕 · 交互演示与源码 | FeelCurve", description: "从哪一侧移入，说明层就从哪一侧滑入。调节遮罩行程和过渡时长，查看组件源码与提示词。" },
    en: { title: "Directional Reveal Demo and Source Code | FeelCurve", description: "Enter from any edge to slide the caption in from that side. Adjust mask travel and transition duration, then inspect the code and prompt." },
  },
  "expanding-search": {
    zh: { title: "搜索框展开 · 交互演示与源码 | FeelCurve", description: "点放大镜展开输入框，关闭后恢复为图标。调节展开宽度和过渡时长，查看组件源码与提示词。" },
    en: { title: "Expanding Search Demo and Source Code | FeelCurve", description: "Select the magnifier to expand a field and close it to restore the icon. Adjust open width and transition duration, then inspect the code and prompt." },
  },
};
