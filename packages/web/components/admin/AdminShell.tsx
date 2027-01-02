"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale, useTheme } from "@/components/providers/Providers";
import { L, pick, RANGE_PRESETS } from "@/lib/admin-i18n";
import { customRangeError } from "@/lib/admin-range";
import { useRangeFilter } from "./hooks";

type NavItem = { href: string; icon: IconName; zh: string; en: string };

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", icon: "overview", zh: "数据概览", en: "Overview" },
  { href: "/admin/growth", icon: "growth", zh: "增长分析", en: "Growth" },
  { href: "/admin/effects", icon: "effects", zh: "组件分析", en: "Effects" },
  { href: "/admin/catalog", icon: "pages", zh: "动效管理", en: "Effect manager" },
  { href: "/admin/community", icon: "users", zh: "社区治理", en: "Community" },
  { href: "/admin/recommendations", icon: "sort", zh: "推荐排序", en: "Recommended order" },
  { href: "/admin/usage", icon: "usage", zh: "使用记录", en: "Usage records" },
  { href: "/admin/pages", icon: "pages", zh: "页面分析", en: "Pages" },
  { href: "/admin/regions", icon: "regions", zh: "地域分析", en: "Regions" },
  { href: "/admin/mcp", icon: "mcp", zh: "MCP 分析", en: "MCP analytics" },
  { href: "/admin/users", icon: "users", zh: "用户分析", en: "Users" },
  { href: "/admin/settings", icon: "settings", zh: "系统设置", en: "Settings" },
];

type IconName =
  | "overview" | "growth" | "effects" | "sort" | "usage" | "pages" | "regions" | "mcp" | "users" | "settings"
  | "external" | "menu" | "collapse" | "expand" | "sun" | "moon" | "refresh" | "logout" | "lock" | "calendar" | "download";

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.2" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.2" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.2" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.2" /></>,
    growth: <><path d="M4 19V5M4 19h16" /><path d="M7.5 15l3.5-4 3 2.5 4.5-6" /><path d="M15.5 7.5H18.5V10.5" /></>,
    effects: <><path d="M4 7h10M4 12h16M4 17h7" /><circle cx="18" cy="7" r="2" /><circle cx="14" cy="17" r="2" /></>,
    sort: <><path d="M8 6h12M8 12h8M8 18h5" /><path d="M4 5v14M2 8l2-3 2 3M2 16l2 3 2-3" /></>,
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
  const { range: current, from: urlFrom, to: urlTo, searchParams } = useRangeFilter();
  const [open, setOpen] = useState(false);
  const [draftFrom, setDraftFrom] = useState(urlFrom);
  const [draftTo, setDraftTo] = useState(urlTo);
  const [error, setError] = useState<ReturnType<typeof customRangeError>>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname, current, urlFrom, urlTo]);

  useEffect(() => {
    if (!open) return;
    containerRef.current?.querySelector("input")?.focus();
    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        selectRef.current?.focus();
      }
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
    const issue = customRangeError(draftFrom, draftTo, beijingToday());
    setError(issue);
    if (issue) return;
    setOpen(false);
    selectRef.current?.focus();
    navigate({ range: "custom", from: draftFrom, to: draftTo });
  }

  return (
    <>
      <div className="fc-quick-dates" role="group" aria-label={L(locale, "常用日期", "Quick date ranges")}>
        {RANGE_PRESETS.filter(({ id }) => ["today", "7d", "30d"].includes(id)).map((item) => (
          <button key={item.id} type="button" className="fc-seg-btn" aria-pressed={current === item.id} onClick={() => onPresetChange(item.id)}>
            {pick(locale, item.label)}
          </button>
        ))}
      </div>
      <div className="fc-range-picker" ref={containerRef}>
        <div className="fc-range-field">
          <span className="fc-range-icon"><Icon name="calendar" size={15} /></span>
          <select
            className="fc-select fc-range-select"
            aria-label={L(locale, "日期范围", "Date range")}
            ref={selectRef}
            value={open ? "custom" : current}
            onChange={(event) => onPresetChange(event.target.value)}
          >
            {RANGE_PRESETS.map((item) => (
              <option key={item.id} value={item.id}>{pick(locale, item.label)}</option>
            ))}
          </select>
        </div>
        {current === "custom" && !open ? (
          <button
            type="button"
            className="fc-range-edit"
            title={urlFrom + " – " + urlTo}
            aria-label={L(locale, "修改自定义日期", "Edit custom dates")}
            onClick={() => {
              setDraftFrom(urlFrom || draftFrom);
              setDraftTo(urlTo || draftTo);
              setError(null);
              setOpen(true);
            }}
          >
            <Icon name="calendar" size={16} />
            <span>{L(locale, "修改日期", "Edit dates")}</span>
          </button>
        ) : null}
        {open ? (
          <form noValidate onSubmit={(event) => { event.preventDefault(); applyCustom(); }} className="fc-range-pop" role="dialog" aria-label={L(locale, "自定义日期范围", "Custom date range")}>
            <div className="fc-range-pop-title">{L(locale, "自定义日期（北京时间）", "Custom range (Beijing time)")}</div>
            <div className="fc-range-inputs" onChange={() => setError(null)}>
              <label className="fc-field">
                <span>{L(locale, "开始日期", "Start date")}</span>
                <input type="date" className="fc-input" value={draftFrom} max={beijingToday()} onChange={(event) => setDraftFrom(event.target.value)} />
              </label>
              <label className="fc-field">
                <span>{L(locale, "结束日期", "End date")}</span>
                <input type="date" className="fc-input" value={draftTo} max={beijingToday()} onChange={(event) => setDraftTo(event.target.value)} />
              </label>
            </div>
            {error ? <div className="fc-field-error" role="alert">
              {{
                missing: L(locale, "请选择开始和结束日期", "Choose a start and end date"),
                reversed: L(locale, "开始日期不能晚于结束日期", "Start date must not be after end date"),
                future: L(locale, "结束日期不能晚于今天", "End date cannot be in the future"),
                tooLong: L(locale, "日期范围最长为 732 天", "Select up to 732 days"),
              }[error]}
            </div> : null}
            <div className="fc-range-actions">
              <button type="button" className="fc-btn" onClick={() => { setOpen(false); selectRef.current?.focus(); }}>{L(locale, "取消", "Cancel")}</button>
              <button type="submit" className="fc-btn fc-btn-primary">{L(locale, "应用", "Apply")}</button>
            </div>
          </form>
        ) : null}
      </div>
    </>
  );
}

const SignOutContext = createContext<{ signOut: () => void; pending: boolean } | null>(null);

export function useAdminSignOut() {
  const context = useContext(SignOutContext);
  if (!context) throw new Error("useAdminSignOut must be used inside AdminShell");
  return context;
}

function Forbidden({ locale, onLogout, pending, error }: { locale: "zh" | "en"; onLogout: () => void; pending: boolean; error: string | null }) {
  return (
    <div className="fc-admin-gate">
      <div className="fc-gate-card">
        <div className="fc-gate-icon"><Icon name="lock" size={22} /></div>
        <h1>{L(locale, "无访问权限", "Access denied")}</h1>
        <p>{L(locale, "当前账号不是管理员，无法查看后台数据。如需访问，请联系站点管理员。", "This account is not an administrator and cannot view dashboard data. Contact the site administrator if you need access.")}</p>
        {error && <p role="alert">{error}</p>}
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
  const { href } = useRangeFilter();
  const [denied, setDenied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const opener = menuButton.current;
    closeButton.current?.focus();
    const desktop = window.matchMedia("(min-width: 901px)");
    const close = () => setDrawerOpen(false);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [drawerOpen]);

  useEffect(() => { setRefreshFailed(false); }, [pathname, searchParams]);

  useEffect(() => {
    try { setCollapsed(window.localStorage.getItem("fc-admin-sidebar") === "1"); } catch { /* ignore */ }
  }, []);

  useEffect(() => { setDenied(false); }, [user?.id]);

  useEffect(() => { setDrawerOpen(false); }, [pathname]);

  const nextPath = pathname + (searchParams.toString() ? "?" + searchParams.toString() : "");

  useEffect(() => {
    if (loading || loggingOut) return;
    if (!user) {
      const next = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.replace("/login?next=" + encodeURIComponent(next));
    }
  }, [loading, loggingOut, user, nextPath, router]);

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
    setLogoutFailed(false);
    try {
      await logout();
    } catch {
      setLoggingOut(false);
      setLogoutFailed(true);
      return;
    }
    window.location.replace("/login");
  }, [logout, loggingOut]);

  function toggleCollapsed() {
    setCollapsed((value) => {
      const next = !value;
      try { window.localStorage.setItem("fc-admin-sidebar", next ? "1" : "0"); } catch { /* ignore */ }
      return next;
    });
  }

  async function handleRefresh() {
    setRefreshing(true);
    setRefreshFailed(false);
    const requests: Promise<boolean>[] = [];
    window.dispatchEvent(new CustomEvent("fc-admin-refresh", { detail: requests }));
    const results = await Promise.all(requests);
    setRefreshFailed(results.includes(false));
    setRefreshing(false);
  }

  if (loading) return <Splash locale={locale} />;
  if (!user) return <Splash locale={locale} text={L(locale, "未登录，正在前往登录页", "Not signed in. Redirecting to sign-in")} />;
  const logoutError = logoutFailed
    ? L(locale, "无法确认是否已退出登录。请检查网络后重试。", "We couldn’t confirm sign-out. Check your connection and try again.")
    : null;
  if (!user.isAdmin || denied) return <Forbidden locale={locale} onLogout={handleLogout} pending={loggingOut} error={logoutError} />;

  const initial = (user.name?.trim() || user.email).slice(0, 1).toUpperCase();

  return (
    <div className="fc-admin-root">
      <div className="fc-admin-shell">
        <aside id="admin-menu" role={drawerOpen ? "dialog" : undefined} aria-modal={drawerOpen || undefined} className={"fc-sidebar" + (collapsed ? " fc-sidebar-collapsed" : "") + (drawerOpen ? " fc-sidebar-open" : "")} aria-label={L(locale, "后台导航", "Admin navigation")}>
          <div className="fc-sidebar-head">
            <Link href={href("/admin")} onClick={() => setDrawerOpen(false)} className="fc-brand" aria-label="FeelCurve Admin">
              <span className="fc-brand-mark" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 15c3.5 0 4-9 8-9s4.5 12 9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="20" cy="18" r="1.6" fill="currentColor" /></svg>
              </span>
              <span className="fc-brand-text"><strong>FeelCurve</strong><span>Admin</span></span>
            </Link>
            <button type="button" ref={closeButton} className="fc-icon-btn fc-drawer-close" onClick={() => setDrawerOpen(false)} aria-label={L(locale, "关闭菜单", "Close menu")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <nav className="fc-nav">
            {NAV_ITEMS.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={href(item.href)}
                  aria-label={L(locale, item.zh, item.en)}
                  onClick={() => setDrawerOpen(false)}
                  className={"fc-nav-item" + (active ? " fc-nav-active" : "")}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? L(locale, item.zh, item.en) : undefined}
                >
                  <span className="fc-nav-icon"><Icon name={item.icon} size={17} /></span>
                  <span className="fc-nav-label">{L(locale, item.zh, item.en)}</span>
                </Link>
              );
            })}
          </nav>
          <div className="fc-sidebar-foot">
            <a href="/" aria-label={L(locale, "返回官网", "Back to site")} className="fc-nav-item fc-nav-link" target="_blank" rel="noreferrer" title={collapsed ? L(locale, "返回官网", "Back to site") : undefined}>
              <span className="fc-nav-icon"><Icon name="external" size={17} /></span>
              <span className="fc-nav-label">{L(locale, "返回官网", "Back to site")}</span>
            </a>
            <div className="fc-sidebar-user">
              <span className="fc-avatar" aria-hidden="true">{initial}</span>
              <span className="fc-sidebar-user-text">
                <strong title={user.email}>{user.email}</strong>
                <span>{L(locale, "管理员", "Administrator")}</span>
              </span>
            </div>
            <button type="button" className="fc-sidebar-collapse" onClick={toggleCollapsed} aria-label={collapsed ? L(locale, "展开侧边栏", "Expand sidebar") : L(locale, "折叠侧边栏", "Collapse sidebar")}>
              <Icon name={collapsed ? "expand" : "collapse"} size={15} />
              {!collapsed ? <span>{L(locale, "折叠侧边栏", "Collapse")}</span> : null}
            </button>
          </div>
        </aside>
        {drawerOpen ? <button type="button" tabIndex={-1} className="fc-sidebar-backdrop" aria-label={L(locale, "关闭菜单", "Close menu")} onClick={() => setDrawerOpen(false)} /> : null}

        <div className="fc-admin-main" inert={drawerOpen}>
          <header className="fc-topbar">
            <div className="fc-topbar-left">
              <button type="button" ref={menuButton} aria-expanded={drawerOpen} aria-controls="admin-menu" className="fc-icon-btn fc-mobile-only" onClick={() => setDrawerOpen(true)} aria-label={L(locale, "打开菜单", "Open menu")}>
                <Icon name="menu" size={18} />
              </button>
              {pathname.startsWith("/admin/catalog") || pathname === "/admin/settings" || pathname === "/admin/recommendations" ? <span className="fc-muted">FeelCurve Admin</span> : <RangePicker locale={locale} />}
            </div>
            <div className="fc-topbar-right">
              <button type="button" className="fc-icon-btn fc-refresh" disabled={refreshing} aria-busy={refreshing} onClick={handleRefresh} aria-label={L(locale, "刷新数据", "Refresh data")} title={L(locale, "刷新数据", "Refresh data")}>
                <span className={refreshing ? "fc-spin" : undefined}><Icon name="refresh" size={16} /></span>
              </button>
              <button type="button" className="fc-icon-btn" onClick={toggleTheme} aria-label={theme === "dark" ? L(locale, "切换到浅色模式", "Switch to light mode") : L(locale, "切换到深色模式", "Switch to dark mode")} title={theme === "dark" ? L(locale, "切换到浅色模式", "Switch to light mode") : L(locale, "切换到深色模式", "Switch to dark mode")}>
                <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
              </button>
              <button type="button" className="fc-btn fc-btn-ghost fc-lang-btn" onClick={toggleLocale} aria-label={L(locale, "切换语言", "Switch language")} title={L(locale, "切换语言", "Switch language")}>
                {locale === "zh" ? "EN" : "中文"}
              </button>
              <button type="button" className="fc-icon-btn" onClick={handleLogout} disabled={loggingOut} aria-label={L(locale, "退出登录", "Sign out")} title={L(locale, "退出登录", "Sign out")}>
                <Icon name="logout" size={16} />
              </button>
            </div>
          </header>
          {logoutError && (
            <div role="alert" className="fc-refresh-error" style={{ position: "sticky", top: 62, zIndex: 29 }}>
              {logoutError}
              <button type="button" className="fc-btn fc-btn-sm" onClick={handleLogout}>{L(locale, "重新退出", "Retry sign-out")}</button>
            </div>
          )}
          {refreshFailed ? (
            <div role="alert" className="fc-refresh-error">
              {L(locale, "部分数据未能更新，请重新刷新。", "Some data could not be updated. Refresh to try again.")}
              <button type="button" className="fc-btn fc-btn-sm" onClick={handleRefresh}>{L(locale, "重试", "Retry")}</button>
            </div>
          ) : null}
          <SignOutContext.Provider value={{ signOut: handleLogout, pending: loggingOut }}>
            <main className="fc-content" key={user.id}>{children}</main>
          </SignOutContext.Provider>
        </div>
      </div>
    </div>
  );
}
