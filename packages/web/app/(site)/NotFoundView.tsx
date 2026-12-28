"use client";

import Link from "next/link";
import { useLayoutEffect } from "react";
import { useLocale } from "@/components/providers/Providers";
import { TopBar } from "@/components/site/TopBar";
import { markNotFound } from "@/lib/page-analytics";
import styles from "./not-found.module.css";

export function NotFoundView() {
  const { locale } = useLocale();
  const zh = locale === "zh";

  // Runs before the parent layout tracker so a missing effect is recorded as a 404, not a normal view.
  useLayoutEffect(() => {
    markNotFound(window.location.pathname);
  }, []);

  return (
    <div className={styles.page}>
      <TopBar />
      <main className={styles.main}>
        <div className={styles.topline}>
          <span>
            <strong>ERROR 404</strong> / NOT FOUND
          </span>
          <span>FEELCURVE · 2026</span>
        </div>

        <div className={styles.layout}>
          <div className={styles.code} aria-label="404">
            <span>4</span>
            <span>0</span>
            <span className={styles.mark}>4</span>
          </div>

          <div className={styles.copy}>
            <h1>
              <span>{zh ? "这个效果" : "Effect "}</span>
              <span>{zh ? "不存在。" : "not found."}</span>
            </h1>
            <p>
              {zh
                ? "这个地址没有对应的动效。可能是链接写错了，或者它已经被移走。回到首页，或者从效果库重新挑一个。"
                : "There is no effect at this URL. The link might be mistyped, or it may have moved. Head back home or pick one from the library."}
            </p>
            <div className={styles.actions}>
              <Link href="/" className={styles.action}>
                {zh ? "回首页" : "Back home"}
              </Link>
              <Link href="/effects" className={styles.action}>
                {zh ? "逛效果库" : "Browse library"}
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            <strong>FEELCURVE</strong> / EFFECTS LIBRARY
          </span>
          <span>404 / PAGE NOT FOUND</span>
          <span>FEELCURVE · 2026</span>
        </div>
      </main>
    </div>
  );
}