"use client";

import { useEffect, useState } from "react";
import { LOCALE_STORAGE_KEY, type Locale } from "@/lib/i18n";
import { NotFoundTracker } from "@/components/analytics/PageTracker";

export function GlobalNotFoundView() {
  const [locale, setLocale] = useState<Locale>("zh");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored === "en" || stored === "zh") {
        setLocale(stored);
        document.documentElement.lang = stored === "zh" ? "zh-CN" : "en";
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  const zh = locale === "zh";

  return (
    <main className="page">
      <NotFoundTracker />
      <div className="top">
        <span>
          <span className="red">404 / NOT FOUND</span> / FEELCURVE
        </span>
        <span className="muted">FEELCURVE · 2026</span>
      </div>

      <div className="body">
        <p className="number" aria-hidden="true">
          4<span>0</span>4
        </p>
        <div className="copy">
          <h1>
            <span>{zh ? "这个页面" : "Page "}</span>
            <span style={{ color: "#da291c" }}>
              {zh ? "不存在。" : "not found."}
            </span>
          </h1>
          <p>
            {zh
              ? "地址可能写错了，或者页面已经移动。点击下方按钮返回首页。"
              : "The link might be mistyped, or the page may have moved. Use the button below to head back home."}
          </p>
          <div className="actions">
            <a href="/">{zh ? "返回首页" : "Back home"}</a>
          </div>
        </div>
      </div>

      <div className="bottom">
        <span>FEELCURVE / 404</span>
        <span>MOTION / PROMPT / 2026</span>
      </div>
    </main>
  );
}