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
  "spring-bottom-sheet": {
    zh: { title: "弹性底部抽屉 动效演示与源码 | FeelCurve", description: "拖动把手在三种停靠高度间移动，松手后吸附到最近一档。调节吸附档数和弹簧刚度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Spring Bottom Sheet Demo and Source Code | FeelCurve", description: "Drag the handle between three stops and release to settle on the nearest one. Adjust snap stops and spring stiffness, then inspect the live demo, source code, and AI prompt." },
  },
  "reorder-list": {
    zh: { title: "列表拖拽排序 动效演示与源码 | FeelCurve", description: "拖动条目把手，其余条目让位，松手后保持新顺序。调节条目数量和条目间距，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Drag to Reorder List Demo and Source Code | FeelCurve", description: "Drag a row handle to make room and release to keep the new order. Adjust item count and row gap, then inspect the live demo, source code, and AI prompt." },
  },
  "accordion": {
    zh: { title: "手风琴展开 动效演示与源码 | FeelCurve", description: "点按标题展开不定高内容，后续条目平滑下移。调节条目数量和过渡时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Accordion Disclosure Demo and Source Code | FeelCurve", description: "Press a header to reveal variable-height content and push later rows down smoothly. Adjust item count and transition duration, then inspect the live demo, source code, and AI prompt." },
  },
  "spring-carousel": {
    zh: { title: "弹性轮播 动效演示与源码 | FeelCurve", description: "横向拖动卡片，松手后带着惯性吸附到最近一张。调节卡片数量和卡片间距，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Spring Carousel Demo and Source Code | FeelCurve", description: "Drag cards sideways and release to glide with momentum into the nearest snap. Adjust card count and card gap, then inspect the live demo, source code, and AI prompt." },
  },
  "copy-confirmation": {
    zh: { title: "复制成功变形 动效演示与源码 | FeelCurve", description: "点按复制后图标变成对勾，短暂停留再回到复制图标。调节对勾停留和变形时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Copy Confirmation Button Demo and Source Code | FeelCurve", description: "Press copy to morph the icon into a check, hold briefly, then return to copy. Adjust check hold and morph duration, then inspect the live demo, source code, and AI prompt." },
  },
  "upload-progress": {
    zh: { title: "文件上传进度 动效演示与源码 | FeelCurve", description: "点按上传后圆环填满，结束时切换到完成图标。调节圆环尺寸和进度时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Upload Progress Ring Demo and Source Code | FeelCurve", description: "Press upload to fill a progress ring, then switch to a completion icon. Adjust ring size and progress duration, then inspect the live demo, source code, and AI prompt." },
  },
  "input-error-shake": {
    zh: { title: "输入错误抖动 动效演示与源码 | FeelCurve", description: "提交无效内容时输入框横向抖动，并保留原值和光标位置。调节抖动次数和抖动幅度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Input Error Shake Demo and Source Code | FeelCurve", description: "Submit invalid text to shake the field sideways while keeping its value and caret. Adjust shake swings and shake amplitude, then inspect the live demo, source code, and AI prompt." },
  },
  "fly-to-cart": {
    zh: { title: "购物车飞入 动效演示与源码 | FeelCurve", description: "点按商品卡片，小缩略图沿弧线飞进右下角购物车。调节飞行时长和弧线高度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Fly to Cart Demo and Source Code | FeelCurve", description: "Press a product card to send a thumbnail along an arc into the cart at lower right. Adjust flight duration and arc height, then inspect the live demo, source code, and AI prompt." },
  },
  "gooey-menu": {
    zh: { title: "液态融合菜单 动效演示与源码 | FeelCurve", description: "点按主按钮，子按钮从底形中拉丝分离并排开。调节展开时长和融合模糊，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Gooey Menu Demo and Source Code | FeelCurve", description: "Press the main button to stretch and separate three sub-buttons from its base. Adjust open duration and gooey blur, then inspect the live demo, source code, and AI prompt." },
  },
  "moving-border-button": {
    zh: { title: "流光边框按钮 动效演示与源码 | FeelCurve", description: "悬停、聚焦或点按时，一束光沿按钮边框持续绕行。调节绕行周期和边框厚度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Moving Border Button Demo and Source Code | FeelCurve", description: "Hover, focus, or press to send a beam of light continuously around the button border. Adjust orbit period and border thickness, then inspect the live demo, source code, and AI prompt." },
  },
  "mesh-gradient": {
    zh: { title: "流体渐变背景 动效演示与源码 | FeelCurve", description: "多团色块缓慢漂移并彼此融合，点按画面暂停或继续。调节漂移周期和色块缩放，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Mesh Gradient Backdrop Demo and Source Code | FeelCurve", description: "Several color clouds drift and blend slowly. Tap the panel to pause or resume. Adjust drift period and color scale, then inspect the live demo, source code, and AI prompt." },
  },
  "aurora-background": {
    zh: { title: "极光背景 动效演示与源码 | FeelCurve", description: "几层半透明光带缓慢起伏，横向拖动可改变光带倾斜方向。调节流动周期和光带层数，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Aurora Background Demo and Source Code | FeelCurve", description: "Layered translucent light bands ripple slowly. Drag sideways to tilt their direction. Adjust flow period and band count, then inspect the live demo, source code, and AI prompt." },
  },
  "particle-network": {
    zh: { title: "粒子连线背景 动效演示与源码 | FeelCurve", description: "粒子在画布中漂移，靠近的粒子自动连线，指针经过时轻轻推开。调节粒子数量和连线距离，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Particle Network Demo and Source Code | FeelCurve", description: "Particles drift across the canvas, nearby points connect, and a passing pointer nudges them aside. Adjust particle count and link distance, then inspect the live demo, source code, and AI prompt." },
  },
  "spotlight-grid": {
    zh: { title: "鼠标聚光网格 动效演示与源码 | FeelCurve", description: "指针附近的网格点依次点亮，移开后逐渐复原。调节网格间距和聚光半径，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Spotlight Grid Demo and Source Code | FeelCurve", description: "Grid dots light up near the pointer and fade back after it leaves. Adjust grid cell and spotlight radius, then inspect the live demo, source code, and AI prompt." },
  },
  "ripple-distortion": {
    zh: { title: "水波扰动背景 动效演示与源码 | FeelCurve", description: "点按底图产生向外扩散的波纹，局部图像随之折射并衰减。调节同时波纹和最大振幅，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Ripple Distortion Backdrop Demo and Source Code | FeelCurve", description: "Tap the artwork to send ripples outward, bending slices of the image before calming again. Adjust active ripples and peak amplitude, then inspect the live demo, source code, and AI prompt." },
  },
  "slide-to-confirm": {
    zh: { title: "滑动确认按钮 动效演示与源码 | FeelCurve", description: "拖动手柄越过阈值完成确认，提前松手则弹回起点。调节确认阈值和回弹时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Slide to Confirm Demo and Source Code | FeelCurve", description: "Drag the handle past the threshold to confirm. Releasing earlier springs it back. Adjust confirm threshold and return duration, then inspect the live demo, source code, and AI prompt." },
  },
  "adaptive-dropdown": {
    zh: { title: "自适应导航下拉菜单 动效演示与源码 | FeelCurve", description: "点按另一项导航，下拉面板移动到它下方并适配内容宽度。调节导航项数量和面板宽度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Adaptive Dropdown Menu Demo and Source Code | FeelCurve", description: "Press another nav item to slide the dropdown beneath it and fit the content width. Adjust nav item count and panel width, then inspect the live demo, source code, and AI prompt." },
  },
  "animated-tag-input": {
    zh: { title: "标签输入与删除 动效演示与源码 | FeelCurve", description: "输入后按 Enter 添加标签，删除时其余标签平滑补位。调节标签上限和入场时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Animated Tag Input Demo and Source Code | FeelCurve", description: "Type and press Enter to add a tag. Removed tags close the gap smoothly. Adjust tag limit and enter duration, then inspect the live demo, source code, and AI prompt." },
  },
  "particle-text": {
    zh: { title: "文字粒子聚散 动效演示与源码 | FeelCurve", description: "粒子聚成文字，点按后向外散开，再在 gatherMs 内重新归位。调节粒子数量和聚合时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Particle Text Demo and Source Code | FeelCurve", description: "Particles form a word, scatter outward on tap, and regroup within gatherMs. Adjust particle count and gather duration, then inspect the live demo, source code, and AI prompt." },
  },
  "variable-font-hover": {
    zh: { title: "可变字体跟随 动效演示与源码 | FeelCurve", description: "指针靠近时附近字符逐渐变粗变宽，移开后恢复原字重。调节最大字重和最大字宽，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Variable Font Hover Demo and Source Code | FeelCurve", description: "Characters near the pointer grow heavier and wider, then return to their original weight. Adjust peak weight and peak width, then inspect the live demo, source code, and AI prompt." },
  },
  "elastic-tabs": {
    zh: { title: "弹性标签指示条 动效演示与源码 | FeelCurve", description: "切换标签时指示条先拉长再回弹，停在新的选中项下方。调节移动时长和拉伸量，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Elastic Tabs Demo and Source Code | FeelCurve", description: "Switching tabs stretches the indicator before it rebounds under the new active label. Adjust move duration and stretch, then inspect the live demo, source code, and AI prompt." },
  },
  "segmented-slider": {
    zh: { title: "分段滑块 动效演示与源码 | FeelCurve", description: "拖动滑块后松手会自动吸附到最近的分段中心。调节吸附时长和分段数量，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Segmented Slider Demo and Source Code | FeelCurve", description: "Drag the knob and release to snap it to the nearest segment center. Adjust snap duration and segment count, then inspect the live demo, source code, and AI prompt." },
  },
  "draw-checkbox": {
    zh: { title: "描边勾选复选框 动效演示与源码 | FeelCurve", description: "点按时方框轻弹，勾号沿路径逐步画出，取消时倒序收回。调节方框边长和描边时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Drawn Checkbox Demo and Source Code | FeelCurve", description: "Tap to bounce the box while the check draws along its path, then reverses on untick. Adjust box size and draw duration, then inspect the live demo, source code, and AI prompt." },
  },
  "radial-progress": {
    zh: { title: "环形进度 动效演示与源码 | FeelCurve", description: "点按进度环推进一格，弧线沿圆周平滑增长，圆心数字同步更新。调节圆环直径和描边宽度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Radial Progress Demo and Source Code | FeelCurve", description: "Tap the ring to advance a step as the arc grows smoothly and the center number follows. Adjust ring diameter and stroke width, then inspect the live demo, source code, and AI prompt." },
  },
  "corner-peel": {
    zh: { title: "贴纸卷角 动效演示与源码 | FeelCurve", description: "拖动右下角向内掀起卷角，松手后回弹或翻到背面。调节卷角尺寸和翻面行程，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Corner Peel Demo and Source Code | FeelCurve", description: "Drag the lower right corner inward to peel it, then release to return or flip to the back. Adjust corner size and peel travel, then inspect the live demo, source code, and AI prompt." },
  },
  "swipe-to-delete": {
    zh: { title: "左滑删除行 动效演示与源码 | FeelCurve", description: "向左拖出删除按钮，超过阈值松手确认，未到阈值自动回弹。调节确认阈值和行高度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Swipe to Delete Row Demo and Source Code | FeelCurve", description: "Drag left to expose delete. Past the threshold it stays open. Before it, the row springs back. Adjust confirm threshold and row height, then inspect the live demo, source code, and AI prompt." },
  },
  "cursor-trail": {
    zh: { title: "指针拖尾 动效演示与源码 | FeelCurve", description: "移动指针留下粒子或图片拖尾。调节数量、间距、旋转和淡出时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Pointer Trail Demo and Source Code | FeelCurve", description: "Leave a trail of dots or images as you move. Adjust spacing, rotation, size, and lifetime, then inspect the live demo, source code, and AI prompt." },
  },
  "flip-card-reveal": {
    zh: { title: "点击翻面卡片 动效演示与源码 | FeelCurve", description: "点按卡片向前翻转 180°，背面信息滑入，再点一次翻回。调节翻转时长和透视距离，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Flip Card Reveal Demo and Source Code | FeelCurve", description: "Tap a card to flip it 180 degrees and reveal the back, then tap again to turn it over. Adjust flip duration and perspective, then inspect the live demo, source code, and AI prompt." },
  },
  "confetti-burst": {
    zh: { title: "彩纸爆发 动效演示与源码 | FeelCurve", description: "点按按钮从舞台中心喷出彩纸，受重力下落并在落地前淡出。调节彩纸数量和散开范围，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Confetti Burst Demo and Source Code | FeelCurve", description: "Press the button to launch confetti from the stage center, then watch pieces fall and fade. Adjust piece count and spread, then inspect the live demo, source code, and AI prompt." },
  },
  "progress-steps": {
    zh: { title: "步骤条推进 动效演示与源码 | FeelCurve", description: "点按下一步，连接线从左向右画出，当前节点放大并显示勾号。调节步骤数量和连线时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Progress Steps Demo and Source Code | FeelCurve", description: "Press next to draw the connector rightward, enlarge the active node, and show a check. Adjust step count and line duration, then inspect the live demo, source code, and AI prompt." },
  },
  "gradient-text-sweep": {
    zh: { title: "渐变扫光文字 动效演示与源码 | FeelCurve", description: "指针经过标题时一条高亮带从左向右扫过，移开后回到初始色。调节扫光时长和渐变角度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Gradient Text Sweep Demo and Source Code | FeelCurve", description: "A highlight band sweeps across the headline on hover and settles back to its base color when the pointer leaves. Adjust sweep duration and gradient angle, then inspect the live demo, source code, and AI prompt." },
  },
  "typewriter-dialog": {
    zh: { title: "打字机对话 动效演示与源码 | FeelCurve", description: "点按对话气泡先退格清空，再逐字打出下一句并保留闪烁光标。调节单字时长和退格时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Typewriter Dialog Demo and Source Code | FeelCurve", description: "Press the dialog bubble to erase the current line and type the next one beside a blinking caret. Adjust type speed and delete speed, then inspect the live demo, source code, and AI prompt." },
  },
  "split-flap-board": {
    zh: { title: "翻页字牌 动效演示与源码 | FeelCurve", description: "点按字牌从中间裂开翻到下一行文字，每个字符依次落位。调节翻转时长和字符间隔，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Split-Flap Board Demo and Source Code | FeelCurve", description: "Press the board to split its tiles at the middle and flip to the next line one character at a time. Adjust flip duration and character stagger, then inspect the live demo, source code, and AI prompt." },
  },
  "clip-reveal-headline": {
    zh: { title: "拖动分割标题 动效演示与源码 | FeelCurve", description: "在标题上左右拖动，分割线两侧显示不同配色的同一句话。调节初始分割和分割线宽，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Drag Clip Headline Demo and Source Code | FeelCurve", description: "Drag across the headline to compare two color treatments of the same phrase on either side of a divider. Adjust initial split and divider width, then inspect the live demo, source code, and AI prompt." },
  },
  "cursor-invert-text": {
    zh: { title: "指针反色文字 动效演示与源码 | FeelCurve", description: "指针滑过标题时圆形区域把文字和底色一起反相，移开后恢复。调节圆形半径和边缘柔化，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Cursor Invert Text Demo and Source Code | FeelCurve", description: "A circular area inverts the headline and its backdrop as the pointer passes, then fades after it leaves. Adjust circle radius and edge softness, then inspect the live demo, source code, and AI prompt." },
  },
  "moving-underline-links": {
    zh: { title: "滑动下划线链接 动效演示与源码 | FeelCurve", description: "在三项链接间移动指针或焦点，下划线会从旧项滑向新项。调节下划线粗细和滑动时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Moving Underline Links Demo and Source Code | FeelCurve", description: "Hover or focus among three links and a single underline slides from the old item to the new one. Adjust underline thickness and slide duration, then inspect the live demo, source code, and AI prompt." },
  },
  "rotating-word-slot": {
    zh: { title: "轮换词槽 动效演示与源码 | FeelCurve", description: "词槽按固定间隔向上滑出旧词并滑入新词，悬停或点按可暂停轮换。调节停留时长和滑动时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Rotating Word Slot Demo and Source Code | FeelCurve", description: "A fixed-height slot slides out the old word and slides in the next, and hovering or pressing pauses the cycle. Adjust hold time and slide duration, then inspect the live demo, source code, and AI prompt." },
  },
  "text-sticker-highlight": {
    zh: { title: "荧光笔高亮 动效演示与源码 | FeelCurve", description: "悬停或聚焦短语时，半透明高亮色块从左到右刷过文字底部。调节刷过时长和高亮高度，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Marker Highlight Demo and Source Code | FeelCurve", description: "Hover or focus the phrase and a translucent marker sweep passes behind its lower half. Adjust reveal duration and marker height, then inspect the live demo, source code, and AI prompt." },
  },
  "spring-tooltip": {
    zh: { title: "弹性跟随提示 动效演示与源码 | FeelCurve", description: "在三个图标按钮间移动指针或焦点，提示气泡带着箭头跟到当前按钮上方。调节气泡间距和移动时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Spring Tooltip Demo and Source Code | FeelCurve", description: "Hover or focus among three icon buttons and a tooltip with an arrow follows the active button. Adjust tooltip offset and move duration, then inspect the live demo, source code, and AI prompt." },
  },
  "masonry-filter": {
    zh: { title: "筛选重排卡片墙 动效演示与源码 | FeelCurve", description: "点按分类后，保留的卡片平滑移到新位置，隐藏的卡片缩小淡出。调节卡片数量和重排时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Filtered Card Wall Demo and Source Code | FeelCurve", description: "Press a category and matching cards glide to new slots while hidden cards shrink and fade. Adjust card count and reorder duration, then inspect the live demo, source code, and AI prompt." },
  },
  "scroll-progress-line": {
    zh: { title: "滚动进度线 动效演示与源码 | FeelCurve", description: "在可滚动面板中向下滚动，顶部进度线按阅读比例从左向右填充。调节进度线粗细和平滑系数，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Scroll Progress Line Demo and Source Code | FeelCurve", description: "Scroll a panel and a progress line along its top fills from left to right with reading position. Adjust line height and smoothing, then inspect the live demo, source code, and AI prompt." },
  },
  "scroll-velocity-skew": {
    zh: { title: "滚动速度倾斜 动效演示与源码 | FeelCurve", description: "快速滚动列表时行内容随速度轻微倾斜，停下后回正。调节最大倾斜和速度衰减，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Scroll Velocity Skew Demo and Source Code | FeelCurve", description: "Fast scrolling tilts list rows slightly in proportion to speed, and they straighten after stopping. Adjust max tilt and velocity damping, then inspect the live demo, source code, and AI prompt." },
  },
  "scroll-gallery-drift": {
    zh: { title: "滚动驱动横向画廊 动效演示与源码 | FeelCurve", description: "上下滚动纵向面板时，下方卡片轨道按滚动进度横向平移。调节横移比例和卡片间距，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Scroll-Driven Gallery Drift Demo and Source Code | FeelCurve", description: "Scroll a vertical panel and its horizontal card track drifts in proportion to progress. Adjust drift ratio and card gap, then inspect the live demo, source code, and AI prompt." },
  },
  "scroll-curtain-reveal": {
    zh: { title: "滚动开幕帘 动效演示与源码 | FeelCurve", description: "向下滚动时左右两片幕帘向两侧分开，露出后面的图像与标题。调节幕帘片数和最大开缝，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Scroll Curtain Reveal Demo and Source Code | FeelCurve", description: "Scroll down and two curtain panels part sideways to reveal the image and title behind them. Adjust curtain panels and max opening, then inspect the live demo, source code, and AI prompt." },
  },
  "scroll-number-steps": {
    zh: { title: "滚动数字步骤 动效演示与源码 | FeelCurve", description: "滚动经过说明段时，侧边大数字在段落交界处翻到下一个序号。调节步骤数量和切换阈值，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Scroll-Linked Numbered Steps Demo and Source Code | FeelCurve", description: "Scroll through explanatory sections and a large side number rolls to the next index at each boundary. Adjust step count and switch threshold, then inspect the live demo, source code, and AI prompt." },
  },
  "scroll-squiggle-progress": {
    zh: { title: "波浪路径进度 动效演示与源码 | FeelCurve", description: "滚动面板时，一条波浪线从起点沿路径逐渐画出，线头的小圆点跟随端点。调节波浪振幅和波长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Squiggle Path Progress Demo and Source Code | FeelCurve", description: "Scroll the panel and a wavy line draws from its start while a small dot rides the current endpoint. Adjust wave amplitude and wavelength, then inspect the live demo, source code, and AI prompt." },
  },
  "animated-plan-cards": {
    zh: { title: "套餐单选卡片 动效演示与源码 | FeelCurve", description: "点选套餐时选中卡片轻微上浮并展开权益，其他卡片回到未选中态。调节卡片数量和展开时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Animated Plan Cards Demo and Source Code | FeelCurve", description: "Selecting a plan lifts its card and opens its benefits while the other cards settle back. Adjust card count and expand duration, then inspect the live demo, source code, and AI prompt." },
  },
  "progressive-image-blur": {
    zh: { title: "渐进清晰图片 动效演示与源码 | FeelCurve", description: "点按重新加载预览，图片从模糊色块在指定时长内逐渐聚焦清晰。调节初始模糊和清晰时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Progressive Image Blur Demo and Source Code | FeelCurve", description: "Press reload and the preview sharpens from a blurred block to a clear image over the chosen duration. Adjust initial blur and reveal duration, then inspect the live demo, source code, and AI prompt." },
  },
  "expanding-panels": {
    zh: { title: "伸展图文面板 动效演示与源码 | FeelCurve", description: "悬停或点按另一块面板时，它平滑变宽并在底部露出说明，其他面板收窄。调节面板数量和展开时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Expanding Image Panels Demo and Source Code | FeelCurve", description: "Hover or press a panel to widen it and reveal its caption along the bottom while the others narrow. Adjust panel count and expand duration, then inspect the live demo, source code, and AI prompt." },
  },
  "infinite-marquee": {
    zh: { title: "无限文字跑马灯 动效演示与源码 | FeelCurve", description: "文字循环向左移动，点按暂停或继续。调节词间距和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Infinite Marquee Demo and Source Code | FeelCurve", description: "Text moves left in a loop, and a tap pauses or resumes it. Adjust word gap and cycle duration, then explore the source code and AI prompt." },
  },
  "pixel-dissolve": {
    zh: { title: "图片像素消散 动效演示与源码 | FeelCurve", description: "点按图片让像素块散开，再点一次拼回原图。调节扩散距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Pixel Dissolve Demo and Source Code | FeelCurve", description: "Tap to scatter the image into tiles and tap again to rebuild it. Adjust scatter distance and duration, then explore the source code and AI prompt." },
  },
  "ring-gallery": {
    zh: { title: "3D 环形画廊 动效演示与源码 | FeelCurve", description: "横拖图片环，松手后最近的图片转到正面。调节环绕半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "3D Ring Gallery Demo and Source Code | FeelCurve", description: "Drag the ring sideways and release to center the nearest picture. Adjust ring radius and duration, then explore the source code and AI prompt." },
  },
  "hanging-badge": {
    zh: { title: "悬挂工牌 动效演示与源码 | FeelCurve", description: "横拖工牌再松手，工牌绕挂点来回摆动。调节摆角上限和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Hanging Badge Demo and Source Code | FeelCurve", description: "Drag the badge sideways and release it to swing from the pin. Adjust maximum swing and duration, then explore the source code and AI prompt." },
  },
  "spring-rope": {
    zh: { title: "弹性绳索 动效演示与源码 | FeelCurve", description: "上下拉动绳结，松手后绳索往复振荡。调节拉伸上限和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Spring Rope Demo and Source Code | FeelCurve", description: "Pull the knot vertically and release it to set the string vibrating. Adjust stretch limit and duration, then explore the source code and AI prompt." },
  },
  "bubble-collisions": {
    zh: { title: "物理碰撞气泡 动效演示与源码 | FeelCurve", description: "拖动中央气泡，周围气泡被挤开后再归位。调节气泡半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Bubble Collisions Demo and Source Code | FeelCurve", description: "Drag the center bubble to push nearby bubbles aside before they return. Adjust bubble radius and duration, then explore the source code and AI prompt." },
  },
  "expandable-bento-grid": {
    zh: { title: "Bento 网格展开 动效演示与源码 | FeelCurve", description: "点按区块放大所在行列，再点一次还原。调节展开权重和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Expandable Bento Grid Demo and Source Code | FeelCurve", description: "Tap a tile to enlarge its row and column, then tap again to reset. Adjust expansion ratio and duration, then explore the source code and AI prompt." },
  },
  "horizontal-scroll-gallery": {
    zh: { title: "纵向滚动转横向画廊 动效演示与源码 | FeelCurve", description: "纵向滚动时，三张风景图依次从右侧移入。调节画面间距和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Horizontal Scroll Gallery Demo and Source Code | FeelCurve", description: "Scroll down to pull three landscapes into view from the right. Adjust frame gap and scroll distance, then explore the source code and AI prompt." },
  },
  "scroll-path-drawing": {
    zh: { title: "滚动路径绘制 动效演示与源码 | FeelCurve", description: "滚动时沿曲线描线，回滚时逐段擦除。调节线宽和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Scroll Path Drawing Demo and Source Code | FeelCurve", description: "Scroll to trace the curve and reverse to erase it. Adjust stroke width and scroll distance, then explore the source code and AI prompt." },
  },
  "page-wipe": {
    zh: { title: "遮罩页面转场 动效演示与源码 | FeelCurve", description: "点按换页，色块遮住画面后向另一侧退场。调节遮罩停留和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Page Wipe Demo and Source Code | FeelCurve", description: "Tap to switch pages behind a color panel that exits on the opposite side. Adjust cover hold and duration, then explore the source code and AI prompt." },
  },
  "kanban-drag-drop": {
    zh: { title: "看板跨列拖拽 动效演示与源码 | FeelCurve", description: "拖动任务跨过中线，松手后任务落入另一列。调节抬升距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Kanban Drag and Drop Demo and Source Code | FeelCurve", description: "Drag a task past the midpoint and release to move it to the other column. Adjust lift distance and duration, then explore the source code and AI prompt." },
  },
  "icon-morph": {
    zh: { title: "图标形态切换 动效演示与源码 | FeelCurve", description: "点按菜单图标，三条横线合成关闭符号。调节交叉角度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Icon Morph Demo and Source Code | FeelCurve", description: "Tap the menu icon to fold three lines into a close symbol. Adjust cross angle and duration, then explore the source code and AI prompt." },
  },
  "notification-bell": {
    zh: { title: "订阅铃铛 动效演示与源码 | FeelCurve", description: "开启提醒时铃铛左右摇动，关闭后提示点消失。调节摇摆角度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Notification Bell Demo and Source Code | FeelCurve", description: "Turn alerts on to ring the bell and off to remove the dot. Adjust swing angle and duration, then explore the source code and AI prompt." },
  },
  "paper-plane-send": {
    zh: { title: "发送纸飞机 动效演示与源码 | FeelCurve", description: "点按发送，纸飞机向右上方飞出后归位。调节飞行距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Paper Plane Send Demo and Source Code | FeelCurve", description: "Press Send to launch a paper plane up and to the right before it returns. Adjust flight distance and duration, then explore the source code and AI prompt." },
  },
  "click-ripple": {
    zh: { title: "点击水波纹 动效演示与源码 | FeelCurve", description: "点按按钮，圆形波纹从落点向外扩散。调节波纹直径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Click Ripple Demo and Source Code | FeelCurve", description: "Tap to spread a circular ripple from the contact point. Adjust ripple diameter and duration, then explore the source code and AI prompt." },
  },
  "bookmark-toggle": {
    zh: { title: "收藏书签 动效演示与源码 | FeelCurve", description: "点按书签，图标向上弹起并切换填色。调节弹起距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Bookmark Toggle Demo and Source Code | FeelCurve", description: "Tap the bookmark to pop it upward and toggle the fill. Adjust pop height and duration, then explore the source code and AI prompt." },
  },
  "exploded-card": {
    zh: { title: "卡片拆解 动效演示与源码 | FeelCurve", description: "点按卡片，底色、图案和边框沿斜轴分离。调节分层距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Exploded Card Demo and Source Code | FeelCurve", description: "Tap the card to separate its base, artwork, and frame along a diagonal. Adjust layer spacing and duration, then explore the source code and AI prompt." },
  },
  "floating-drag-card": {
    zh: { title: "卡片悬浮跟随 动效演示与源码 | FeelCurve", description: "拖动便签时卡片随方向倾斜，松手后回到中心。调节倾斜上限和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Floating Drag Card Demo and Source Code | FeelCurve", description: "Drag the note to tilt it in the direction of travel and release to recenter. Adjust tilt limit and duration, then explore the source code and AI prompt." },
  },
  "card-shuffle": {
    zh: { title: "卡片洗牌 动效演示与源码 | FeelCurve", description: "点按牌堆，顶牌滑到侧面再插入底部。调节抽出距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Card Shuffle Demo and Source Code | FeelCurve", description: "Tap the deck to slide the top card out and tuck it underneath. Adjust slide distance and duration, then explore the source code and AI prompt." },
  },
  "shared-element-transition": {
    zh: { title: "共享元素切换 动效演示与源码 | FeelCurve", description: "点按缩略图，同一张图移动并放大为封面。调节缩略图宽度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Shared Element Transition Demo and Source Code | FeelCurve", description: "Tap a thumbnail to move and enlarge it into the cover. Adjust thumbnail width and duration, then explore the source code and AI prompt." },
  },
  "text-on-path": {
    zh: { title: "文字路径环绕 动效演示与源码 | FeelCurve", description: "文字沿圆周旋转，点按可暂停或继续。调节文字半径和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Text on a Path Demo and Source Code | FeelCurve", description: "Letters rotate around a circle until you tap to pause or resume. Adjust text radius and cycle duration, then explore the source code and AI prompt." },
  },
  "falling-letters": {
    zh: { title: "文字重力掉落 动效演示与源码 | FeelCurve", description: "点按单词，字母依次掉落并在底部弹起。调节下落距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Falling Letters Demo and Source Code | FeelCurve", description: "Tap a word to drop its letters in sequence and bounce them off the baseline. Adjust drop distance and duration, then explore the source code and AI prompt." },
  },
  "text-repulsion": {
    zh: { title: "鼠标文字排斥 动效演示与源码 | FeelCurve", description: "划过文字，靠近指针的字符向两侧让开。调节排斥距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Text Repulsion Demo and Source Code | FeelCurve", description: "Move across the word to push nearby characters aside. Adjust repulsion distance and duration, then explore the source code and AI prompt." },
  },
  "starfield-warp": {
    zh: { title: "星轨穿梭 动效演示与源码 | FeelCurve", description: "星轨从中心向外加速，点按暂停或继续。调节星点数量和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Starfield Warp Demo and Source Code | FeelCurve", description: "Star trails accelerate outward until you tap to pause or resume. Adjust star count and cycle duration, then explore the source code and AI prompt." },
  },
  "floating-bokeh": {
    zh: { title: "漂浮光斑 动效演示与源码 | FeelCurve", description: "光斑沿不同轨迹漂移，点按可定格。调节柔焦半径和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Floating Bokeh Demo and Source Code | FeelCurve", description: "Soft lights drift along distinct paths and freeze on tap. Adjust soft focus and cycle duration, then explore the source code and AI prompt." },
  },
  "animated-contours": {
    zh: { title: "流动等高线 动效演示与源码 | FeelCurve", description: "多条等高线连续起伏，点按可停住画面。调节起伏高度和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Animated Contours Demo and Source Code | FeelCurve", description: "Contour lines undulate together and stop on tap. Adjust wave height and cycle duration, then explore the source code and AI prompt." },
  },
  "particle-vortex": {
    zh: { title: "交互粒子漩涡 动效演示与源码 | FeelCurve", description: "移动指针改变漩涡中心，点按暂停旋转。调节粒子数量和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Particle Vortex Demo and Source Code | FeelCurve", description: "Move the pointer to steer the vortex and tap to pause rotation. Adjust particle count and cycle duration, then explore the source code and AI prompt." },
  },
  "collapsible-sidebar": {
    zh: { title: "折叠侧边栏 动效演示与源码 | FeelCurve", description: "点按侧栏开关，文字收起后只保留图标。调节展开宽度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Collapsible Sidebar Demo and Source Code | FeelCurve", description: "Press the sidebar control to hide labels and leave the icons in place. Adjust open width and duration, then explore the source code and AI prompt." },
  },
  "raised-tab-bar": {
    zh: { title: "底部导航凸起 动效演示与源码 | FeelCurve", description: "点按底部导航，选中的图标抬起并带动底色移动。调节抬升距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Raised Tab Bar Demo and Source Code | FeelCurve", description: "Select a tab to lift its icon and move the highlight underneath. Adjust lift distance and duration, then explore the source code and AI prompt." },
  },
  "floating-toolbar": {
    zh: { title: "悬浮操作栏 动效演示与源码 | FeelCurve", description: "点按选中图片，悬浮工具栏从下方升起。调节工具间距和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Floating Toolbar Demo and Source Code | FeelCurve", description: "Select the picture to bring up a floating toolbar. Adjust tool gap and duration, then explore the source code and AI prompt." },
  },
  "number-stepper": {
    zh: { title: "数字步进器 动效演示与源码 | FeelCurve", description: "点按加减号，数字按增减方向滚入。调节数值步长和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Number Stepper Demo and Source Code | FeelCurve", description: "Press plus or minus to roll the next number in from the matching direction. Adjust step size and duration, then explore the source code and AI prompt." },
  },
  "password-visibility": {
    zh: { title: "密码显示切换 动效演示与源码 | FeelCurve", description: "点按眼睛图标，在圆点与示例文字间切换。调节图标转角和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Password Visibility Toggle Demo and Source Code | FeelCurve", description: "Press the eye to switch between dots and sample text. Adjust icon rotation and duration, then explore the source code and AI prompt." },
  },
  "star-rating": {
    zh: { title: "星级评分 动效演示与源码 | FeelCurve", description: "划过星星预览分数，点按后星星逐颗亮起。调节错落间隔和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Star Rating Demo and Source Code | FeelCurve", description: "Hover to preview a rating and press to light up the stars in order. Adjust star delay and duration, then explore the source code and AI prompt." },
  },
  "image-blinds": {
    zh: { title: "图片百叶窗切换 动效演示与源码 | FeelCurve", description: "点按图片，竖条依次翻到下一张风景。调节条带数量和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Image Blinds Demo and Source Code | FeelCurve", description: "Tap the image to flip vertical strips to the next scene. Adjust strip count and duration, then explore the source code and AI prompt." },
  },
  "vinyl-player": {
    zh: { title: "黑胶唱片播放器 动效演示与源码 | FeelCurve", description: "点按唱片，唱臂落下，唱片加速旋转，再点一次停转。调节唱臂转角和单圈时长，查看组件源码与 AI 提示词。" },
    en: { title: "Vinyl Player Demo and Source Code | FeelCurve", description: "Tap to lower the arm and spin up the record, then tap again to brake. Adjust arm rotation and cycle duration, then explore the source code and AI prompt." },
  },
  "hover-zoom": {
    zh: { title: "图片悬停变焦 动效演示与源码 | FeelCurve", description: "移入图片放大整幅画面，焦点跟随指针。调节放大比例和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Hover Zoom Demo and Source Code | FeelCurve", description: "Hover to enlarge the full picture around the pointer. Adjust zoom scale and duration, then explore the source code and AI prompt." },
  },
  "scroll-story": {
    zh: { title: "滚动分镜切换 动效演示与源码 | FeelCurve", description: "滚动到下一段时，配图和章节名称同步更换。调节淡化区间和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Scroll Story Demo and Source Code | FeelCurve", description: "Scroll to change the landscape and chapter title together. Adjust fade window and scroll distance, then explore the source code and AI prompt." },
  },
  "page-slide": {
    zh: { title: "双向推入转场 动效演示与源码 | FeelCurve", description: "点按进入下一页，当前页缩小滑出，返回时反向播放。调节退场比例和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Page Slide Demo and Source Code | FeelCurve", description: "Tap to slide in a new page as the old one shrinks and reverse on return. Adjust exit scale and duration, then explore the source code and AI prompt." },
  },
  "scroll-focus": {
    zh: { title: "滚动景深模糊 动效演示与源码 | FeelCurve", description: "滚动时中间的画面变清晰，远处的画面逐渐模糊。调节模糊上限和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Scroll Focus Demo and Source Code | FeelCurve", description: "Scroll to focus the center image while distant images blur. Adjust maximum blur and scroll distance, then explore the source code and AI prompt." },
  },
  "collapsing-header": {
    zh: { title: "滚动缩小标题栏 动效演示与源码 | FeelCurve", description: "向下滚动时，大标题缩进顶栏，回滚时展开。调节标题字号和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Collapsing Header Demo and Source Code | FeelCurve", description: "Scroll down to shrink a large heading into the top bar and back up to expand it. Adjust heading size and scroll distance, then explore the source code and AI prompt." },
  },
  "reading-progress-ring": {
    zh: { title: "滚动进度环 动效演示与源码 | FeelCurve", description: "滚动时圆环逐渐闭合，中心显示阅读百分比。调节环形线宽和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Reading Progress Ring Demo and Source Code | FeelCurve", description: "Scroll to fill a ring around the reading percentage. Adjust ring width and scroll distance, then explore the source code and AI prompt." },
  },
  "skeleton-to-content": {
    zh: { title: "加载完成过渡 动效演示与源码 | FeelCurve", description: "点按加载占位，头像和文字依次浮现。调节行间延迟和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Skeleton to Content Demo and Source Code | FeelCurve", description: "Tap the placeholders to reveal the portrait and text in sequence. Adjust row delay and duration, then explore the source code and AI prompt." },
  },
  "undo-delete": {
    zh: { title: "可撤销删除 动效演示与源码 | FeelCurve", description: "删除时条目滑出收起，点按撤销后在原位恢复。调节滑出距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Undo Delete Demo and Source Code | FeelCurve", description: "Delete to slide out a row and collapse it, then undo to restore it in place. Adjust exit distance and duration, then explore the source code and AI prompt." },
  },
  "folding-breadcrumb": {
    zh: { title: "折叠面包屑 动效演示与源码 | FeelCurve", description: "点开省略号，选择上级目录让路径缩短。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Folding Breadcrumb Demo and Source Code | FeelCurve", description: "Expand the hidden path and choose a parent to shorten it. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "date-range-picker": {
    zh: { title: "日期区间选择 动效演示与源码 | FeelCurve", description: "依次点两个日期，色带连起首尾。调节圆角半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Date Range Picker Demo and Source Code | FeelCurve", description: "Pick two dates to connect them with a band. Adjust corner radius and duration, then explore the source code and AI prompt." },
  },
  "time-adjuster": {
    zh: { title: "时分微调器 动效演示与源码 | FeelCurve", description: "点按箭头，时分数字分别滚动。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Time Adjuster Demo and Source Code | FeelCurve", description: "Tap an arrow to roll hours or minutes independently. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "file-dropzone": {
    zh: { title: "文件拖放区 动效演示与源码 | FeelCurve", description: "拖入文件或点按添加示例，文件名浮入列表。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "File Drop Zone Demo and Source Code | FeelCurve", description: "Drop a file or tap to add a sample and reveal its name. Adjust lift and duration, then explore the source code and AI prompt." },
  },
  "status-badges": {
    zh: { title: "状态徽标切换 动效演示与源码 | FeelCurve", description: "点选徽标，状态点和下一步提示一起切换。调节标记直径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Status Badges Demo and Source Code | FeelCurve", description: "Choose a badge to change the dot and next action. Adjust marker diameter and duration, then explore the source code and AI prompt." },
  },
  "sortable-table": {
    zh: { title: "表格排序换位 动效演示与源码 | FeelCurve", description: "点列表头，整行滑到新的排名。调节圆角半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Sortable Table Demo and Source Code | FeelCurve", description: "Press a column heading to slide rows into rank order. Adjust corner radius and duration, then explore the source code and AI prompt." },
  },
  "folder-tree": {
    zh: { title: "文件目录树 动效演示与源码 | FeelCurve", description: "展开目录，点选文件让高亮移到对应行。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Folder Tree Demo and Source Code | FeelCurve", description: "Open a folder and select a file to move the highlight. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "split-resizer": {
    zh: { title: "双栏宽度调节 动效演示与源码 | FeelCurve", description: "拖动分隔线，左右两栏同步伸缩。调节线条粗细和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Split Resizer Demo and Source Code | FeelCurve", description: "Drag the divider to resize both panes. Adjust line width and duration, then explore the source code and AI prompt." },
  },
  "shortcut-recorder": {
    zh: { title: "快捷键录制 动效演示与源码 | FeelCurve", description: "聚焦录制框，按下组合键让键帽依次出现。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Shortcut Recorder Demo and Source Code | FeelCurve", description: "Focus the recorder and press a chord to reveal keycaps. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "split-save": {
    zh: { title: "分区保存按钮 动效演示与源码 | FeelCurve", description: "点主键保存，展开箭头选择另存方式。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Split Save Button Demo and Source Code | FeelCurve", description: "Save directly or open the arrow menu for other options. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "period-bars": {
    zh: { title: "周期柱状图 动效演示与源码 | FeelCurve", description: "切换周期，柱高和合计一起更新。调节柱高上限和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Period Bars Demo and Source Code | FeelCurve", description: "Switch periods to resize the bars and update the total. Adjust maximum height and duration, then explore the source code and AI prompt." },
  },
  "command-palette": {
    zh: { title: "多状态命令面板 动效演示与源码 | FeelCurve", description: "输入关键词筛选命令，用方向键移动高亮并回车执行。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Command Palette Demo and Source Code | FeelCurve", description: "Filter commands and use arrow keys and Enter to run one. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "light-pad": {
    zh: { title: "色温亮度盘 动效演示与源码 | FeelCurve", description: "在色盘上拖动，横向调色温，纵向调亮度。调节标记直径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Light Pad Demo and Source Code | FeelCurve", description: "Drag across the pad for warmth and vertically for brightness. Adjust marker diameter and duration, then explore the source code and AI prompt." },
  },
  "revision-diff": {
    zh: { title: "修订对比 动效演示与源码 | FeelCurve", description: "切换对比方式，删改文字从行内排到两侧。调节栏间距和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Revision Diff Demo and Source Code | FeelCurve", description: "Switch views to move inline edits into separate columns. Adjust column gap and duration, then explore the source code and AI prompt." },
  },
  "gantt-schedule": {
    zh: { title: "甘特排期图 动效演示与源码 | FeelCurve", description: "选择任务条，条形展开并显示起止日期。调节圆角半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Gantt Schedule Demo and Source Code | FeelCurve", description: "Pick a task bar to emphasize it and read its dates. Adjust corner radius and duration, then explore the source code and AI prompt." },
  },
  "comment-feed": {
    zh: { title: "批注跟进 动效演示与源码 | FeelCurve", description: "输入批注并回车，新消息从下方浮入。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Comment Feed Demo and Source Code | FeelCurve", description: "Type a comment and press Enter to bring it in from below. Adjust lift and duration, then explore the source code and AI prompt." },
  },
  "radar-profile": {
    zh: { title: "四维雷达图 动效演示与源码 | FeelCurve", description: "切换样本，四个顶点沿各自的轴移动。调节线条粗细和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Radar Profile Demo and Source Code | FeelCurve", description: "Change samples to move four vertices along their axes. Adjust line width and duration, then explore the source code and AI prompt." },
  },
  "waveform-seek": {
    zh: { title: "波形定位播放 动效演示与源码 | FeelCurve", description: "点播放让波形逐段亮起，拖动可跳转。调节柱高上限和循环时长，查看组件源码与 AI 提示词。" },
    en: { title: "Waveform Seek Demo and Source Code | FeelCurve", description: "Play to light the waveform in sequence or drag to seek. Adjust maximum height and cycle duration, then explore the source code and AI prompt." },
  },
  "multi-select-menu": {
    zh: { title: "多选下拉框 动效演示与源码 | FeelCurve", description: "展开选单，勾选多项让汇总数字更新。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Multi-Select Menu Demo and Source Code | FeelCurve", description: "Open the list and check several items to update the count. Adjust lift and duration, then explore the source code and AI prompt." },
  },
  "event-timeline": {
    zh: { title: "日程时间线 动效演示与源码 | FeelCurve", description: "点时间节点，进度线延伸到对应记录。调节标记直径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Event Timeline Demo and Source Code | FeelCurve", description: "Pick a time to extend the line to that event. Adjust marker diameter and duration, then explore the source code and AI prompt." },
  },
  "uptime-history": {
    zh: { title: "设备运行记录 动效演示与源码 | FeelCurve", description: "切换设备，再点日期柱查看在线率。调节柱高上限和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Uptime History Demo and Source Code | FeelCurve", description: "Switch devices and select a daily bar to inspect uptime. Adjust maximum height and duration, then explore the source code and AI prompt." },
  },
  "page-jump": {
    zh: { title: "快速跳页 动效演示与源码 | FeelCurve", description: "输入页码并确认，页标滑到新位置。调节标记直径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Page Jump Demo and Source Code | FeelCurve", description: "Enter a page number to slide the marker into place. Adjust marker diameter and duration, then explore the source code and AI prompt." },
  },
  "transfer-list": {
    zh: { title: "双栏移选器 动效演示与源码 | FeelCurve", description: "选中条目并点箭头，条目移到另一栏。调节栏间距和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Transfer List Demo and Source Code | FeelCurve", description: "Select rows and use the arrow to move them across. Adjust column gap and duration, then explore the source code and AI prompt." },
  },
  "gallery-lightbox": {
    zh: { title: "相册灯箱 动效演示与源码 | FeelCurve", description: "点缩略图打开灯箱，切换照片后再点图放大。调节放大比例和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Gallery Lightbox Demo and Source Code | FeelCurve", description: "Open a thumbnail, browse the gallery, and tap to zoom. Adjust zoom and duration, then explore the source code and AI prompt." },
  },
  "rating-distribution": {
    zh: { title: "星级分布 动效演示与源码 | FeelCurve", description: "点一档星级突出对应条形，再点恢复总览。调节线条粗细和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Rating Distribution Demo and Source Code | FeelCurve", description: "Select a rating to emphasize its bar and tap again for totals. Adjust line width and duration, then explore the source code and AI prompt." },
  },
  "avatar-group": {
    zh: { title: "协作头像组 动效演示与源码 | FeelCurve", description: "点头像或按方向键，当前成员浮起并显示分工。调节重叠宽度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Avatar Group Demo and Source Code | FeelCurve", description: "Choose an avatar or use arrow keys to raise it and reveal the role. Adjust overlap and duration, then explore the source code and AI prompt." },
  },
  "reply-thread": {
    zh: { title: "嵌套回复树 动效演示与源码 | FeelCurve", description: "展开子回复，再输入文字把回复挂到原文下。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Reply Thread Demo and Source Code | FeelCurve", description: "Expand a thread and add a reply beneath its parent. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "unit-converter": {
    zh: { title: "双向单位换算 动效演示与源码 | FeelCurve", description: "编辑任一侧长度，另一侧的结果随之跳动。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Unit Converter Demo and Source Code | FeelCurve", description: "Edit either length to animate the converted result. Adjust lift and duration, then explore the source code and AI prompt." },
  },
  "multi-step-form": {
    zh: { title: "多步骤表单 动效演示与源码 | FeelCurve", description: "逐步选择偏好，前进和返回时内容反向滑动。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Multi-Step Form Demo and Source Code | FeelCurve", description: "Choose preferences and slide in opposite directions on forward and back. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "permission-matrix": {
    zh: { title: "权限矩阵 动效演示与源码 | FeelCurve", description: "逐格勾选或整列切换，统计数字同步变化。调节标记直径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Permission Matrix Demo and Source Code | FeelCurve", description: "Toggle a cell or an entire column to update the total. Adjust marker diameter and duration, then explore the source code and AI prompt." },
  },
  "storage-quota": {
    zh: { title: "分段存储配额 动效演示与源码 | FeelCurve", description: "点容量图例，对应色段抬起并显示占用。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Storage Quota Demo and Source Code | FeelCurve", description: "Pick a legend item to lift its segment and show usage. Adjust lift and duration, then explore the source code and AI prompt." },
  },
  "highlight-search": {
    zh: { title: "文内高亮检索 动效演示与源码 | FeelCurve", description: "输入关键词，匹配文字逐处亮起。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Highlight Search Demo and Source Code | FeelCurve", description: "Type a query to illuminate matching phrases. Adjust lift and duration, then explore the source code and AI prompt." },
  },
  "empty-library": {
    zh: { title: "空档案引导 动效演示与源码 | FeelCurve", description: "载入示例，空文件夹展开成两份档案。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Empty Library Demo and Source Code | FeelCurve", description: "Load samples to unfold an empty folder into two records. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "scene-presets": {
    zh: { title: "场景联动开关 动效演示与源码 | FeelCurve", description: "选择场景联动开关，手动修改后显示自定义。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Scene Presets Demo and Source Code | FeelCurve", description: "Choose a scene to change switches together and edit one to customize. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "composition-grid": {
    zh: { title: "画幅构图参考板 动效演示与源码 | FeelCurve", description: "切换画幅和网格，辅助线滑到新的构图位置。调节线条粗细和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Composition Grid Demo and Source Code | FeelCurve", description: "Switch ratios and grids to slide guides into place. Adjust line width and duration, then explore the source code and AI prompt." },
  },
  "edge-dock": {
    zh: { title: "靠边悬浮键 动效演示与源码 | FeelCurve", description: "横拖悬浮键，松手后滑到最近一侧。调节边缘留白和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Edge Dock Demo and Source Code | FeelCurve", description: "Drag sideways and release to dock at the nearer edge. Adjust edge inset and duration, then explore the source code and AI prompt." },
  },
  "view-flip": {
    zh: { title: "视图翻面键 动效演示与源码 | FeelCurve", description: "点翻面键，内容在列表和网格之间换位。调节圆角半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "View Flip Demo and Source Code | FeelCurve", description: "Flip the control to rearrange a list into a grid. Adjust corner radius and duration, then explore the source code and AI prompt." },
  },
  "hold-to-like": {
    zh: { title: "长按连赞 动效演示与源码 | FeelCurve", description: "按住爱心连续加赞，松手停在当前数。调节连赞间隔和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Hold to Like Demo and Source Code | FeelCurve", description: "Hold the heart to add likes and release to stop. Adjust repeat interval and duration, then explore the source code and AI prompt." },
  },
  "aperture-control": {
    zh: { title: "镜头光圈 动效演示与源码 | FeelCurve", description: "拖动光圈刻度，叶片转动并改变进光孔径。调节旋转角度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Lens Aperture Demo and Source Code | FeelCurve", description: "Slide the aperture scale to rotate blades and resize the opening. Adjust rotation and duration, then explore the source code and AI prompt." },
  },
  "sunrise-clock": {
    zh: { title: "日出时钟 动效演示与源码 | FeelCurve", description: "向上拖动升起太阳，让时钟走到正午。调节移动距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Sunrise Clock Demo and Source Code | FeelCurve", description: "Drag upward to raise the sun and advance to noon. Adjust travel and duration, then explore the source code and AI prompt." },
  },
  "radar-sweep": {
    zh: { title: "雷达扫描 动效演示与源码 | FeelCurve", description: "点按暂停扫描，光束经过目标时亮点增强。调节光束角度和循环时长，查看组件源码与 AI 提示词。" },
    en: { title: "Radar Sweep Demo and Source Code | FeelCurve", description: "Tap to pause the sweep that lights each target as it passes. Adjust beam angle and cycle duration, then explore the source code and AI prompt." },
  },
  "mute-memory": {
    zh: { title: "静音记忆滑杆 动效演示与源码 | FeelCurve", description: "调节音量后静音，再点恢复上次音量。调节线条粗细和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Volume Memory Demo and Source Code | FeelCurve", description: "Set the volume, mute it, and tap again to restore it. Adjust line width and duration, then explore the source code and AI prompt." },
  },
  "decibel-meter": {
    zh: { title: "分贝指针表 动效演示与源码 | FeelCurve", description: "拖动增益，指针摆入红区后亮起峰值灯。调节表盘角度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Decibel Meter Demo and Source Code | FeelCurve", description: "Slide the gain to swing the needle and light the peak warning. Adjust dial arc and duration, then explore the source code and AI prompt." },
  },
  "gaze-tracking": {
    zh: { title: "目光追踪 动效演示与源码 | FeelCurve", description: "移动指针，两只眼睛跟随目标，移出后回正。调节追踪半径和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Gaze Tracking Demo and Source Code | FeelCurve", description: "Move the pointer to direct both eyes and leave to recenter. Adjust tracking radius and duration, then explore the source code and AI prompt." },
  },
  "tear-off-ticket": {
    zh: { title: "撕取票根 动效演示与源码 | FeelCurve", description: "向右拉动票根，沿齿孔撕开入场券。调节撕取距离和过渡时长，查看组件源码与 AI 提示词。" },
    en: { title: "Tear-Off Ticket Demo and Source Code | FeelCurve", description: "Pull right to tear the stub along the perforations. Adjust tear distance and duration, then explore the source code and AI prompt." },
  },
  "crosshair-reveal": {
    zh: { title: "十字线揭图 动效演示与源码 | FeelCurve", description: "拖动十字线，给左上角的线稿上色。调节网格间距和吸附时长，查看组件源码与 AI 提示词。" },
    en: { title: "Crosshair Reveal Demo and Source Code | FeelCurve", description: "Drag the crosshair to color the drawing from the upper left. Adjust grid spacing and duration, then explore the source code and AI prompt." },
  },
  "scroll-minimap": {
    zh: { title: "滚动小地图 动效演示与源码 | FeelCurve", description: "滚动图集查看当前位置，点缩略图跳转。调节地图宽度和跳转时长，查看组件源码与 AI 提示词。" },
    en: { title: "Scroll Minimap Demo and Source Code | FeelCurve", description: "Scroll to track your position or select a thumbnail to jump. Adjust map width and duration, then explore the source code and AI prompt." },
  },
  "prismatic-headline": {
    zh: { title: "棱镜流体标题 动效演示与源码 | FeelCurve", description: "划过标题，彩色流纹沿笔画铺开再褪去。调节上色半径和渐隐时长，查看组件源码与 AI 提示词。" },
    en: { title: "Prismatic Headline Demo and Source Code | FeelCurve", description: "Sweep across the headline to fill the letters with fading ribbons of color. Adjust color radius and duration, then explore the source code and AI prompt." },
  },
  "hanging-gallery": {
    zh: { title: "悬挂画廊 动效演示与源码 | FeelCurve", description: "左右拖动换画，松手后画片绕各自的挂点摆动。调节最大摆角和回摆时长，查看组件源码与 AI 提示词。" },
    en: { title: "Hanging Gallery Demo and Source Code | FeelCurve", description: "Drag to change prints and release to let them swing from their pins. Adjust swing angle and duration, then explore the source code and AI prompt." },
  },
  "noise-dissolve": {
    zh: { title: "噪声溶解 动效演示与源码 | FeelCurve", description: "点按画面，昼夜沿不规则边缘从触点交替展开。调节边缘起伏和溶解时长，查看组件源码与 AI 提示词。" },
    en: { title: "Noise Dissolve Demo and Source Code | FeelCurve", description: "Tap to switch between day and night along a rippling edge. Adjust edge roughness and duration, then explore the source code and AI prompt." },
  },
  "disc-carousel": {
    zh: { title: "唱片轮播 动效演示与源码 | FeelCurve", description: "横拖唱片，两侧的唱片旋转到正面。调节盘面倾角和归位时长，查看组件源码与 AI 提示词。" },
    en: { title: "Disc Carousel Demo and Source Code | FeelCurve", description: "Drag across the records to spin a side disc into view. Adjust disc tilt and duration, then explore the source code and AI prompt." },
  },
  "voxel-burst": {
    zh: { title: "蓄力方块 动效演示与源码 | FeelCurve", description: "按住方块蓄力，等小方块散开再聚回原位。调节蓄力时长和迸发时长，查看组件源码与 AI 提示词。" },
    en: { title: "Voxel Burst Demo and Source Code | FeelCurve", description: "Hold the cube to scatter its pieces and watch them reassemble. Adjust charge time and duration, then explore the source code and AI prompt." },
  },
  "fractured-type": {
    zh: { title: "裂纹标题 动效演示与源码 | FeelCurve", description: "划过标题让笔画沿裂纹分开，点按固定。调节裂纹宽度和过渡时长，查看组件源码与 AI 提示词。" },
    en: { title: "Fractured Type Demo and Source Code | FeelCurve", description: "Hover to split the lettering along a jagged seam and tap to pin it. Adjust split gap and duration, then explore the source code and AI prompt." },
  },
  "curtain-menu": {
    zh: { title: "幕布预览菜单 动效演示与源码 | FeelCurve", description: "展开幕布菜单，移到选项上预览目的地。调节选项间隔和开合时长，查看组件源码与 AI 提示词。" },
    en: { title: "Curtain Menu Demo and Source Code | FeelCurve", description: "Open the curtain menu and hover over a destination to preview it. Adjust item delay and duration, then explore the source code and AI prompt." },
  },
  "scissor-reveal": {
    zh: { title: "剪纸揭幕 动效演示与源码 | FeelCurve", description: "向右拖动剪刀，剪开纸封露出花束。调节剪开门槛和揭幕时长，查看组件源码与 AI 提示词。" },
    en: { title: "Scissor Reveal Demo and Source Code | FeelCurve", description: "Drag the scissors to the right to uncover a bouquet. Adjust cut threshold and duration, then explore the source code and AI prompt." },
  },
  "scroll-refraction": {
    zh: { title: "滚动边缘折射 动效演示与源码 | FeelCurve", description: "上下滚动画卷，经过边缘的图像折射出彩边。调节色散距离和滚动行程，查看组件源码与 AI 提示词。" },
    en: { title: "Scroll Refraction Demo and Source Code | FeelCurve", description: "Scroll the prints to bend and separate colors along the edges. Adjust color separation and scroll distance, then explore the source code and AI prompt." },
  },
  "type-pressure": {
    zh: { title: "字面受压 动效演示与源码 | FeelCurve", description: "沿文字移动，靠近指针的字被压扁。调节压缩幅度和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Type Pressure Demo and Source Code | FeelCurve", description: "Move along the line to compress letters near the pointer. Adjust compression and duration, then explore the source code and AI prompt." },
  },
  "bulk-action-bar": {
    zh: { title: "多选批量操作栏 动效演示与源码 | FeelCurve", description: "选中条目后操作栏升起，清空选择后落下。调节上浮距离和动画时长，查看组件源码与 AI 提示词。" },
    en: { title: "Bulk Action Bar Demo and Source Code | FeelCurve", description: "Select rows to raise an action bar and clear the selection to lower it. Adjust rise distance and duration, then explore the source code and AI prompt." },
  },
  "floating-label-input": {
    zh: { title: "浮动标签输入框 动效演示与源码 | FeelCurve", description: "聚焦输入框时标签向上浮起并缩小，输入内容后保持浮动，清空失焦后落回原位。调节上浮距离和浮动时长，查看可交互演示、组件源码与 AI 提示词。" },
    en: { title: "Floating Label Input Demo and Source Code | FeelCurve", description: "Focusing lifts and shrinks the label, typing keeps it up, and clearing then blurring drops it back. Adjust lift distance and float duration, then inspect the live demo, source code, and AI prompt." },
  },
};
