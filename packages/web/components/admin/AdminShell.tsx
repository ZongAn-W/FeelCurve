"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { L, pick, RANGE_PRESETS } from "@/lib/admin-i18n";

type NavItem = { href: string; icon: IconName; zh: string; en: string };

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", icon: "overview", zh: "数据概览", en: "Overview" },
  { href: "/admin/growth", icon: "growth", zh: "增长分析", en: "Growth" },
  { href: "/admin/effects", icon: "effects", zh: "组件分析", en: "Effects" },
  { href: "/admin/usage", icon: "usage", zh: "使用记录", en: "Usage records" },
  { href: "/admin/pages", icon: "pages", zh: "页面分析", en: "Pages" },
  { href: "/admin/regions", icon: "regions", zh: "地域分析", en: "Regions" },
  { href: "/admin/mcp", icon: "mcp", zh: "MCP 分析", en: "MCP analytics" },
  { href: "/admin/users", icon: "users", zh: "用户分析", en: "Users" },
  { href: "/admin/settings", icon: "settings", zh: "系统设置", en: "Settings" },
];

type IconName =
  | "overview" | "growth" | "effects" | "usage" | "pages" | "regions" | "mcp" | "users" | "settings"
  | "external" | "menu" | "collapse" | "expand" | "sun" | "moon" | "refresh" | "logout" | "lock" | "calendar" | "download";

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.2" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.2" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.2" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.2" /></>,
    growth: <><path d="M4 19V5M4 19h16" /><path d="M7.5 15l3.5-4 3 2.5 4.5-6" /><path d="M15.5 7.5H18.5V10.5" /></>,
    effects: <><path d="M4 7h10M4 12h16M4 17h7" /><circle cx="18" cy="7" r="2" /><circle cx="14" cy="17" r="2" /></>,
    usage: <><path d="M4 6h16M4 12h16M4 18h16" /><path d="M8 4v4M15 10v4M10 16v4" /></>,
    pages: <><path d="M6 3.5h8l4 4v13H6z" /><path d="M14 3.5v4h4M9 12h6M9 16h6" /></>,
    regions: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5s-1.3 6.1-3.8 8.5c-2.5-2.4-3.8-5.3-3.8-8.5S9.5 5.9 12 3.5z" /></>,
    mcp: <><path d="M8 5v5M16 5v5M6 10h12v3a6 6 0 0 1-12 0z" /><path d="M12 19v2" /></>,
    users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5" /><path d="M16 5.2a3.3 3.3 0 0 1 0 6.3M17.5 14.8c2.2.6 3.7 2.4 4 5.2" /></>,
    settings: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
    external: <><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    collapse: <><path d="M14 6l-6 6 6 6" /></>,
    expand: <><path d="M10 6l6 6-6 6" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" /></>,
    moon: <><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></>,
    refresh: <><path d="M20 5v5h-5M4 19v-5h5" /><path d="M5.5 9A7.5 7.5 0 0 1 19 7.5L20 10M4 14l1 2.5A7.5 7.5 0 0 0 18.5 15" /></>,
    logout: <><path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9" /></>,
    lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
    download: <><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4 20h16" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function titleFor(pathname: string, locale: "zh" | "en"): string {
  const item = NAV_ITEMS.find((nav) => (nav.href === "/admin" ? pathname === "/admin" : pathname === nav.href || pathname.startsWith(nav.href + "/")));
  if (item) return L(locale, item.zh, item.en);
  return "FeelCurve Admin";
}

function beijingToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function shiftDay(day: string, delta: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d) + delta * 86400000);
  return date.toISOString().slice(0, 10);
}

function RangePicker({ locale }: { locale: "zh" | "en" }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requested = searchParams.get("range") ?? "7d";
  const current = RANGE_PRESETS.some((item) => item.id === requested) ? requested : "7d";
  const urlFrom = searchParams.get("from") ?? "";
  const urlTo = searchParams.get("to") ?? "";
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(urlFrom);
  const [draftTo, setDraftTo] = useState(urlTo);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (current === "custom" && urlFrom && urlTo) {
      setDraftFrom(urlFrom);
      setDraftTo(urlTo);
    }
  }, [current, urlFrom, urlTo]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function navigate(next: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value === null) params.delete(key);
      else params.set(key, value);
    }
    params.delete("page");
    const qs = params.toString();
    router.push(pathname + (qs ? "?" + qs : ""));
  }

  function onPresetChange(value: string) {
    setError(null);
    if (value === "custom") {
      const today = beijingToday();
      const from = urlFrom || shiftDay(today, -6);
      const to = urlTo || today;
      setDraftFrom(from);
      setDraftTo(to);
      setOpen(true);
      return;
    }
    setOpen(false);
    navigate({ range: value, from: null, to: null });
  }

  function applyCustom() {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draftFrom) || !/^\d{4}-\d{2}-\d{2}$/.test(draftTo)) {
      setError(L(locale, "请选择开始和结束日期", "Choose a start and end date"));
      return;
    }
    if (draftFrom > draftTo) {
      setError(L(locale, "开始日期不能晚于结束日期", "Start date must not be after end date"));
      return;
    }
    setError(null);
    setOpen(false);
    navigate({ range: "custom", from: draftFrom, to: draftTo });
  }

  return (
    <div className="fc-range-picker" ref={containerRef}>
      <span className="fc-range-icon"><Icon name="calendar" size={15} /></span>
      <select
        className="fc-select fc-range-select"
        aria-label={L(locale, "日期范围", "Date range")}
        value={current === "custom" && !open ? "custom" : current === "custom" ? "custom" : current}
        onChange={(event) => onPresetChange(event.target.value)}
      >
        {RANGE_PRESETS.map((item) => (
          <option key={item.id} value={item.id}>{pick(locale, item.label)}</option>
        ))}
      </select>
      {current === "custom" && !open ? (
        <button
          type="button"
          className="fc-range-edit"
          aria-label={L(locale, "修改自定义日期", "Edit custom dates")}
          onClick={() => {
            setDraftFrom(urlFrom || draftFrom);
            setDraftTo(urlTo || draftTo);
            setError(null);
            setOpen(true);
          }}
        >
          {L(locale, "修改日期", "Edit dates")}
        </button>
      ) : null}
      {open ? (
        <div className="fc-range-pop" role="dialog" aria-label={L(locale, "自定义日期范围", "Custom date range")}>
          <div className="fc-range-pop-title">{L(locale, "自定义日期（北京时间）", "Custom range (Beijing time)")}</div>
          <div className="fc-range-inputs">
            <label className="fc-field">
              <span>{L(locale, "开始日期", "Start date")}</span>
              <input type="date" className="fc-input" value={draftFrom} max={beijingToday()} onChange={(event) => setDraftFrom(event.target.value)} />
            </label>
            <label className="fc-field">
              <span>{L(locale, "结束日期", "End date")}</span>
              <input type="date" className="fc-input" value={draftTo} max={beijingToday()} onChange={(event) => setDraftTo(event.target.value)} />
            </label>
          </div>
          {error ? <div className="fc-field-error" role="alert">{error}</div> : null}
          <div className="fc-range-actions">
            <button type="button" className="fc-btn" onClick={() => setOpen(false)}>{L(locale, "取消", "Cancel")}</button>
            <button type="button" className="fc-btn fc-btn-primary" onClick={applyCustom}>{L(locale, "应用", "Apply")}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Forbidden({ locale, onLogout, pending }: { locale: "zh" | "en"; onLogout: () => void; pending: boolean }) {
  return (
    <div className="fc-admin-gate">
      <div className="fc-gate-card">
        <div className="fc-gate-icon"><Icon name="lock" size={22} /></div>
        <h1>{L(locale, "无访问权限", "Access denied")}</h1>
        <p>{L(locale, "当前账号不是管理员，无法查看后台数据。如需访问，请联系站点管理员。", "This account is not an administrator and cannot view dashboard data. Contact the site administrator if you need access.")}</p>
        <div className="fc-gate-actions">
          <Link href="/" className="fc-btn">{L(locale, "返回官网", "Back to site")}</Link>
          <button type="button" className="fc-btn fc-btn-primary" onClick={onLogout} disabled={pending}>
            {pending ? L(locale, "正在退出", "Signing out") : L(locale, "退出登录", "Sign out")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Splash({ locale, text }: { locale: "zh" | "en"; text?: string }) {
  return (
    <div className="fc-admin-gate">
      <div className="fc-splash">
        <div className="fc-spinner" aria-hidden="true" />
        <div className="fc-splash-brand">FeelCurve Admin</div>
        <div className="fc-splash-text">{text ?? L(locale, "正在验证管理员身份", "Verifying administrator access")}</div>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useAuth();
  const { locale, toggleLocale } = useLocale();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname() || "/admin";
  const searchParams = useSearchParams();
  const [denied, setDenied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    try { setCollapsed(window.localStorage.getItem("fc-admin-sidebar") === "1"); } catch { /* ignore */ }
  }, []);

  useEffect(() => { setDenied(false); }, [user?.id]);

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  const nextPath = pathname + (searchParams.toString() ? "?" + searchParams.toString() : "");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      const next = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.replace("/login?next=" + encodeURIComponent(next));
    }
  }, [loading, user, nextPath, router]);

  useEffect(() => {
    function onAuth(event: Event) {
      const detail = (event as CustomEvent<{ status: number }>).detail;
      if (!detail) return;
      if (detail.status === 401) {
        const next = nextPath.startsWith("/admin") ? nextPath : "/admin";
        router.replace("/login?next=" + encodeURIComponent(next));
      } else if (detail.status === 403) {
        setDenied(true);
      }
    }
    window.addEventListener("fc-admin-auth", onAuth);
    return () => window.removeEventListener("fc-admin-auth", onAuth);
  }, [nextPath, router]);

  const handleLogout = useCallback(async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } catch {
      // Clear the local session view even if the network call failed.
    } finally {
      window.location.assign("/login");
    }
  }, [logout, loggingOut]);

  function toggleCollapsed() {
    setCollapsed((value) => {
      const next = !value;
      try { window.localStorage.setItem("fc-admin-sidebar", next ? "1" : "0"); } catch { /* ignore */ }
      return next;
    });
  }

  function handleRefresh() {
    setRefreshing(true);
    window.dispatchEvent(new Event("fc-admin-refresh"));
    window.setTimeout(() => setRefreshing(false), 650);
  }

  if (loading) return <Splash locale={locale} />;
  if (!user) return <Splash locale={locale} text={L(locale, "未登录，正在前往登录页", "Not signed in. Redirecting to sign-in")} />;
  if (!user.isAdmin || denied) return <Forbidden locale={locale} onLogout={handleLogout} pending={loggingOut} />;

  const pageTitle = titleFor(pathname, locale);
  const initial = (user.name?.trim() || user.email).slice(0, 1).toUpperCase();

  return (
    <div className="fc-admin-root">
      <div className="fc-admin-shell">
        <aside className={"fc-sidebar" + (collapsed ? " fc-sidebar-collapsed" : "") + (drawerOpen ? " fc-sidebar-open" : "")} aria-label={L(locale, "后台导航", "Admin navigation")}>
          <div className="fc-sidebar-head">
            <Link href="/admin" className="fc-brand" aria-label="FeelCurve Admin">
              <span className="fc-brand-mark" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 15c3.5 0 4-9 8-9s4.5 12 9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="20" cy="18" r="1.6" fill="currentColor" /></svg>
              </span>
              {!collapsed ? (
                <span className="fc-brand-text"><strong>FeelCurve</strong><span>Admin</span></span>
              ) : null}
            </Link>
            <button type="button" className="fc-icon-btn fc-drawer-close" onClick={() => setDrawerOpen(false)} aria-label={L(locale, "关闭菜单", "Close menu")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <nav className="fc-nav">
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={"fc-nav-item" + (active ? " fc-nav-active" : "")}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? L(locale, item.zh, item.en) : undefined}
                >
                  <span className="fc-nav-icon"><Icon name={item.icon} size={17} /></span>
                  {!collapsed ? <span className="fc-nav-label">{L(locale, item.zh, item.en)}</span> : null}
                </Link>
              );
            })}
          </nav>
          <div className="fc-sidebar-foot">
            <a href="/" className="fc-nav-item fc-nav-link" target="_blank" rel="noreferrer" title={collapsed ? L(locale, "返回官网", "Back to site") : undefined}>
              <span className="fc-nav-icon"><Icon name="external" size={17} /></span>
              {!collapsed ? <span className="fc-nav-label">{L(locale, "返回官网", "Back to site")}</span> : null}
            </a>
            {!collapsed ? (
              <div className="fc-sidebar-user">
                <span className="fc-avatar" aria-hidden="true">{initial}</span>
                <span className="fc-sidebar-user-text">
                  <strong title={user.email}>{user.email}</strong>
                  <span>{L(locale, "管理员", "Administrator")}</span>
                </span>
              </div>
            ) : null}
            <button type="button" className="fc-sidebar-collapse" onClick={toggleCollapsed} aria-label={collapsed ? L(locale, "展开侧边栏", "Expand sidebar") : L(locale, "折叠侧边栏", "Collapse sidebar")}>
              <Icon name={collapsed ? "expand" : "collapse"} size={15} />
              {!collapsed ? <span>{L(locale, "折叠侧边栏", "Collapse")}</span> : null}
            </button>
          </div>
        </aside>
        {drawerOpen ? <button type="button" className="fc-sidebar-backdrop" aria-label={L(locale, "关闭菜单", "Close menu")} onClick={() => setDrawerOpen(false)} /> : null}

        <div className="fc-admin-main">
          <header className="fc-topbar">
            <div className="fc-topbar-left">
              <button type="button" className="fc-icon-btn fc-mobile-only" onClick={() => setDrawerOpen(true)} aria-label={L(locale, "打开菜单", "Open menu")}>
                <Icon name="menu" size={18} />
              </button>
              <h1 className="fc-topbar-title">{pageTitle}</h1>
            </div>
            <div className="fc-topbar-right">
              <RangePicker locale={locale} />
              <button type="button" className="fc-icon-btn" onClick={handleRefresh} aria-label={L(locale, "刷新数据", "Refresh data")} title={L(locale, "刷新数据", "Refresh data")}>
                <span className={refreshing ? "fc-spin-once" : undefined}><Icon name="refresh" size={16} /></span>
              </button>
              <button type="button" className="fc-icon-btn" onClick={toggleTheme} aria-label={theme === "dark" ? L(locale, "切换到浅色模式", "Switch to light mode") : L(locale, "切换到深色模式", "Switch to dark mode")} title={theme === "dark" ? L(locale, "切换到浅色模式", "Switch to light mode") : L(locale, "切换到深色模式", "Switch to dark mode")}>
                <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
              </button>
              <button type="button" className="fc-btn fc-btn-ghost fc-lang-btn" onClick={toggleLocale} aria-label={L(locale, "切换语言", "Switch language")} title={L(locale, "切换语言", "Switch language")}>
                {locale === "zh" ? "EN" : "中文"}
              </button>
              <span className="fc-admin-chip" title={user.email}>
                <span className="fc-avatar fc-avatar-sm" aria-hidden="true">{initial}</span>
                <span className="fc-admin-chip-text">
                  <strong>{L(locale, "管理员", "Administrator")}</strong>
                  <span>{user.email}</span>
                </span>
              </span>
              <button type="button" className="fc-icon-btn" onClick={handleLogout} disabled={loggingOut} aria-label={L(locale, "退出登录", "Sign out")} title={L(locale, "退出登录", "Sign out")}>
                <Icon name="logout" size={16} />
              </button>
            </div>
          </header>
          <main className="fc-content" key={user.id}>{children}</main>
        </div>
      </div>
    </div>
  );
}
