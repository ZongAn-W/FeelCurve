export type AdminLocale = "zh" | "en";
export type LText = { zh: string; en: string };

export function pick(locale: AdminLocale, text: LText): string {
  return text[locale];
}

export function L(locale: AdminLocale, zh: string, en: string): string {
  return locale === "zh" ? zh : en;
}

export const RANGE_PRESETS: { id: string; label: LText }[] = [
  { id: "today", label: { zh: "今天", en: "Today" } },
  { id: "yesterday", label: { zh: "昨天", en: "Yesterday" } },
  { id: "7d", label: { zh: "最近 7 天", en: "Last 7 days" } },
  { id: "14d", label: { zh: "最近 14 天", en: "Last 14 days" } },
  { id: "30d", label: { zh: "最近 30 天", en: "Last 30 days" } },
  { id: "90d", label: { zh: "最近 90 天", en: "Last 90 days" } },
  { id: "thisMonth", label: { zh: "本月", en: "This month" } },
  { id: "lastMonth", label: { zh: "上月", en: "Last month" } },
  { id: "all", label: { zh: "全部时间", en: "All time" } },
  { id: "custom", label: { zh: "自定义", en: "Custom" } },
];

export const METRIC_LABELS: Record<string, LText> = {
  pv: { zh: "页面浏览量", en: "Page views" },
  uv: { zh: "独立访客", en: "Unique visitors" },
  rawUsage: { zh: "原始使用次数", en: "Raw usage" },
  effectiveUsage: { zh: "有效使用次数", en: "Effective usage" },
  webCopies: { zh: "网页复制", en: "Web copies" },
  webRaw: { zh: "网页复制原始", en: "Web copies raw" },
  webEffective: { zh: "网页复制有效", en: "Web copies effective" },
  mcpGets: { zh: "MCP 获取", en: "MCP fetches" },
  mcpRaw: { zh: "MCP 获取原始", en: "MCP fetches raw" },
  mcpEffective: { zh: "MCP 获取有效", en: "MCP fetches effective" },
  newUsers: { zh: "新增用户", en: "New users" },
  favoritesAdded: { zh: "新增收藏", en: "New favorites" },
  likesAdded: { zh: "新增点赞", en: "New likes" },
  activeUsers: { zh: "活跃登录用户", en: "Active signed-in users" },
};

export const STATUS_LABELS: Record<string, LText> = {
  collected: { zh: "已采集", en: "Collected" },
  partial: { zh: "部分采集", en: "Partially collected" },
  uncollected: { zh: "未采集", en: "Not collected" },
};

export const SOURCE_LABELS: Record<string, LText> = {
  web: { zh: "网页复制", en: "Web copy" },
  mcp: { zh: "MCP 获取", en: "MCP fetch" },
  all: { zh: "全部来源", en: "All sources" },
};

export const SURFACE_LABELS: Record<string, LText> = {
  hero: { zh: "首页工作台", en: "Home workbench" },
  library_card: { zh: "动效库卡片", en: "Catalog card" },
  effect_desktop: { zh: "组件详情页", en: "Effect page desktop" },
  effect_mobile: { zh: "详情页移动端按钮", en: "Effect page mobile button" },
  prompt_panel: { zh: "提示词面板", en: "Prompt panel" },
  other: { zh: "其他入口", en: "Other entry" },
};

export const CLIENT_LABELS: Record<string, LText> = {
  codex: { zh: "Codex", en: "Codex" },
  cursor: { zh: "Cursor", en: "Cursor" },
  claude: { zh: "Claude Code", en: "Claude Code" },
  other: { zh: "其他客户端", en: "Other client" },
  unknown: { zh: "未知客户端", en: "Unknown client" },
};

export const STACK_LABELS: Record<string, LText> = {
  auto: { zh: "Auto", en: "Auto" },
  react: { zh: "React", en: "React" },
  vue: { zh: "Vue", en: "Vue" },
  vanilla: { zh: "Vanilla", en: "Vanilla" },
  gsap: { zh: "GSAP", en: "GSAP" },
};

export const VARIANT_LABELS: Record<string, LText> = {
  full: { zh: "完整版 Full", en: "Full" },
  compact: { zh: "精简版 Compact", en: "Compact" },
  retrofit: { zh: "改造版 Retrofit", en: "Retrofit" },
};

export const LANG_LABELS: Record<string, LText> = {
  zh: { zh: "中文", en: "Chinese" },
  en: { zh: "English", en: "English" },
  unknown: { zh: "未知", en: "Unknown" },
};

export const DEDUP_LABELS: Record<string, { label: LText; tone: string }> = {
  first_use: { label: { zh: "首次使用，已计入", en: "First use, counted" }, tone: "success" },
  window_duplicate: { label: { zh: "5 分钟内重复，未计入", en: "Repeat within 5 minutes, not counted" }, tone: "muted" },
  same_day_duplicate: { label: { zh: "当日重复，未计入（旧规则）", en: "Same-day duplicate, not counted (legacy rule)" }, tone: "muted" },
  guest_to_login_carried: { label: { zh: "游客转登录，沿用游客记录", en: "Guest to sign-in, carried from guest use" }, tone: "accent" },
  missing_identity: { label: { zh: "缺少可靠身份，仅计入原始次数", en: "Missing identity, raw count only" }, tone: "warn" },
  historical_unknown: { label: { zh: "历史数据，无法判断", en: "Historical, unknown" }, tone: "muted" },
};

export const PAGE_TYPE_LABELS: Record<string, LText> = {
  home: { zh: "首页", en: "Home" },
  effects_list: { zh: "动效库", en: "Effect catalog" },
  effect: { zh: "组件详情页", en: "Effect detail" },
  mcp_setup: { zh: "MCP 接入页", en: "MCP setup" },
  favorites: { zh: "收藏页", en: "Favorites" },
  login: { zh: "登录页", en: "Sign in" },
  register: { zh: "注册页", en: "Create account" },
  privacy: { zh: "隐私页", en: "Privacy" },
  not_found: { zh: "404 页面", en: "Not found" },
  page: { zh: "其他公开页面", en: "Other public page" },
};

export const PAGE_NAME_LABELS: Record<string, LText> = {
  "/": { zh: "首页", en: "Home" },
  "/effects": { zh: "动效库", en: "Effect catalog" },
  "/mcp/setup": { zh: "MCP 接入", en: "MCP setup" },
  "/favorites": { zh: "我的收藏", en: "Favorites" },
  "/login": { zh: "登录", en: "Sign in" },
  "/register": { zh: "注册", en: "Create account" },
  "/privacy": { zh: "隐私政策", en: "Privacy policy" },
  "/404": { zh: "404 未找到", en: "404 not found" },
};

export const CHANNEL_LABELS: Record<string, LText> = {
  direct: { zh: "直接访问", en: "Direct" },
  internal: { zh: "站内跳转", en: "Internal navigation" },
  github: { zh: "GitHub", en: "GitHub" },
  google: { zh: "Google", en: "Google" },
  baidu: { zh: "百度", en: "Baidu" },
  bing: { zh: "Bing", en: "Bing" },
  social: { zh: "社交媒体", en: "Social media" },
  external: { zh: "外部网站", en: "External website" },
  other: { zh: "其他来源", en: "Other source" },
  unknown: { zh: "未知来源", en: "Unknown source" },
};

export const DEVICE_LABELS: Record<string, LText> = {
  desktop: { zh: "桌面", en: "Desktop" },
  mobile: { zh: "手机", en: "Mobile" },
  tablet: { zh: "平板", en: "Tablet" },
  unknown: { zh: "未知", en: "Unknown" },
};

export const BROWSER_LABELS: Record<string, LText> = {
  chrome: { zh: "Chrome", en: "Chrome" },
  safari: { zh: "Safari", en: "Safari" },
  edge: { zh: "Edge", en: "Edge" },
  firefox: { zh: "Firefox", en: "Firefox" },
  opera: { zh: "Opera", en: "Opera" },
  wechat: { zh: "微信内置浏览器", en: "WeChat browser" },
  other: { zh: "其他", en: "Other" },
  unknown: { zh: "未知", en: "Unknown" },
};

export const OS_LABELS: Record<string, LText> = {
  windows: { zh: "Windows", en: "Windows" },
  macos: { zh: "macOS", en: "macOS" },
  ios: { zh: "iOS", en: "iOS" },
  android: { zh: "Android", en: "Android" },
  linux: { zh: "Linux", en: "Linux" },
  chromeos: { zh: "ChromeOS", en: "ChromeOS" },
  other: { zh: "其他", en: "Other" },
  unknown: { zh: "未知", en: "Unknown" },
};

export const TOOL_LABELS: Record<string, LText> = {
  search_effects: { zh: "search_effects", en: "search_effects" },
  get_effect: { zh: "get_effect", en: "get_effect" },
  get_effect_prompt: { zh: "get_effect_prompt", en: "get_effect_prompt" },
  "protocol:initialize": { zh: "协议初始化 initialize", en: "Protocol initialize" },
  "protocol:tools_list": { zh: "工具列表 tools/list", en: "Tool list tools/list" },
  "protocol:other": { zh: "其他协议消息", en: "Other protocol message" },
};

export const ERROR_LABELS: Record<string, LText> = {
  invalid_input: { zh: "参数无效", en: "Invalid input" },
  not_found: { zh: "组件不存在", en: "Not found" },
  unknown_tool: { zh: "未知工具", en: "Unknown tool" },
  internal: { zh: "内部错误", en: "Internal error" },
};

export function labelFor(map: Record<string, LText>, key: string | null | undefined, locale: AdminLocale): string {
  if (!key) return "–";
  const item = map[key];
  return item ? item[locale] : key;
}

export function pageDisplayName(path: string, pageType: string | null | undefined, effectName: string | undefined, locale: AdminLocale): string {
  if (pageType === "effect") return effectName ?? path;
  const named = PAGE_NAME_LABELS[path];
  if (named) return pick(locale, named);
  if (pageType && PAGE_TYPE_LABELS[pageType]) return pick(locale, PAGE_TYPE_LABELS[pageType]);
  return path;
}

export function countryDisplay(code: string | null | undefined, locale: AdminLocale): string {
  if (!code) return locale === "zh" ? "未知" : "Unknown";
  if (code === "unknown" || code === "XX") return locale === "zh" ? "未知" : "Unknown";
  try {
    const names = new Intl.DisplayNames([locale === "zh" ? "zh-CN" : "en"], { type: "region" });
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}
