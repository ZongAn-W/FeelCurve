export type DeviceType = "desktop" | "mobile" | "tablet" | "unknown";
export type SourceChannel = "direct" | "github" | "google" | "baidu" | "bing" | "social" | "external" | "internal" | "other";

export interface ClientHints {
  browser: string | null;
  os: string | null;
  deviceType: DeviceType;
}

const BOT_RE = /bot|crawler|spider|slurp|bingpreview|headlesschrome|phantomjs|curl\/|wget\/|python-requests|python-urllib|aiohttp|httpx|axios\/|node-fetch|undici|go-http-client|okhttp|libwww-perl|monitor|uptime|checkly|pingdom|statuscake|lighthouse|pagespeed/i;

export function isAutomated(userAgent: string | undefined): boolean {
  if (!userAgent) return true;
  return BOT_RE.test(userAgent);
}

export function classifyBrowser(ua: string | undefined): string {
  if (!ua) return "unknown";
  if (/Edg(e|A|iOS)?\//i.test(ua)) return "edge";
  if (/OPR\/|Opera/i.test(ua)) return "opera";
  if (/MicroMessenger/i.test(ua)) return "wechat";
  if (/Firefox\/|FxiOS\//i.test(ua)) return "firefox";
  if (/Chrome\/|CriOS\//i.test(ua)) return "chrome";
  if (/Safari\//i.test(ua)) return "safari";
  return "other";
}

export function classifyOs(ua: string | undefined): string {
  if (!ua) return "unknown";
  if (/Windows NT/i.test(ua)) return "windows";
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macos";
  if (/CrOS/i.test(ua)) return "chromeos";
  if (/Linux/i.test(ua)) return "linux";
  return "other";
}

export function classifyDevice(ua: string | undefined, widthHint?: unknown): DeviceType {
  if (!ua) return "unknown";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return "mobile";
  if (/Windows NT|Macintosh|X11|CrOS|Linux/i.test(ua)) {
    if (typeof widthHint === "number" && widthHint > 0 && widthHint <= 767) return "mobile";
    return "desktop";
  }
  return "unknown";
}

export function classifyClient(userAgent: string | undefined, hints?: ClientHints): ClientHints {
  const browser = hints?.browser || classifyBrowser(userAgent);
  const os = hints?.os || classifyOs(userAgent);
  const deviceType: DeviceType = hints?.deviceType && hints.deviceType !== "unknown" ? hints.deviceType : classifyDevice(userAgent);
  return { browser, os, deviceType };
}

const HOST_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

/** Only a cleaned hostname is kept, never the path, query, or full referrer URL. */
export function cleanHostname(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const host = raw.trim().toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  if (host.length > 253 || !HOST_RE.test(host)) return null;
  return host;
}

const CHANNEL_HOSTS: Record<string, string[]> = {
  github: ["github.com", "githubusercontent.com", "github.io", "gist.github.com"],
  google: ["google.com", "google.com.hk", "google.co.jp", "google.co.uk", "google.com.sg", "google.cn", "g.co"],
  baidu: ["baidu.com"],
  bing: ["bing.com", "bing.net"],
  social: [
    "x.com", "twitter.com", "t.co", "facebook.com", "instagram.com", "reddit.com", "linkedin.com",
    "youtube.com", "youtu.be", "pinterest.com", "weibo.com", "zhihu.com", "douyin.com", "bilibili.com",
    "t.me", "telegram.me", "discord.com", "discord.gg", "threads.net", "mastodon.social", "juejin.cn",
    "xiaohongshu.com", "hacker.news", "news.ycombinator.com",
  ],
};

export function ownHosts(): string[] {
  const hosts = ["feelcurve.com"];
  for (const raw of (process.env.WEB_APP_URL ?? "").split(",")) {
    try {
      const host = new URL(raw.trim()).hostname.toLowerCase().replace(/^www\./, "");
      if (host && !hosts.includes(host)) hosts.push(host);
    } catch { /* ignore malformed config */ }
  }
  return hosts;
}

export function isOwnHost(host: string | null): boolean {
  if (!host) return false;
  const own = ownHosts();
  return own.some((item) => host === item || host.endsWith("." + item));
}

export function channelForHost(host: string | null): SourceChannel {
  if (!host) return "direct";
  const clean = cleanHostname(host);
  if (!clean) return "other";
  if (isOwnHost(clean)) return "internal";
  for (const [channel, hosts] of Object.entries(CHANNEL_HOSTS)) {
    if (hosts.some((item) => clean === item || clean.endsWith("." + item))) return channel as SourceChannel;
  }
  return "external";
}

export function channelForReferrer(referrer: string | null | undefined, prevInternal: boolean): { channel: SourceChannel; domain: string | null } {
  if (prevInternal) return { channel: "internal", domain: null };
  if (!referrer || typeof referrer !== "string") return { channel: "direct", domain: null };
  try {
    const url = new URL(referrer);
    if (url.protocol !== "http:" && url.protocol !== "https:") return { channel: "other", domain: null };
    const host = cleanHostname(url.hostname);
    if (!host) return { channel: "other", domain: null };
    return { channel: channelForHost(host), domain: host };
  } catch {
    return { channel: "other", domain: null };
  }
}
