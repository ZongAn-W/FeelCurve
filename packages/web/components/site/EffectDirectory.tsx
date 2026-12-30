"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { cardPresetHref, type EffectModule } from "@/content/effects/types";
import type { Locale } from "@/lib/i18n";
import { trackResultOpen } from "./EffectCard";
import type { SearchContext } from "./EffectGrid";
import { directoryOffset, useDirectoryScroll } from "./useDirectoryScroll";
import { rememberCatalog } from "./catalogNavigation";
import styles from "./EffectLibrary.module.css";

export function EffectDirectory({ label, locale, modules, gridRef, searchContext, currentSlug }: {
  label: string;
  locale: Locale;
  modules: readonly EffectModule[];
  gridRef?: RefObject<HTMLDivElement | null>;
  currentSlug?: string;
  searchContext: SearchContext;
}) {
  const directoryRef = useRef<HTMLElement>(null);
  const order = modules.map(({ spec }) => spec.slug).join(" ");
  useDirectoryScroll(directoryRef, gridRef, order);
  const selected = currentSlug ? modules.findIndex(({ spec }) => spec.slug === currentSlug) : -1;
  useLayoutEffect(() => {
    const directory = directoryRef.current;
    if (!currentSlug || !directory) return;
    const centerCurrent = () => {
      const first = directory.firstElementChild as HTMLElement | null;
      if (!first?.offsetHeight) return;
      directory.scrollTop = selected < 0 ? 0 : directoryOffset(
        selected, selected + 1, directory.clientHeight, first.offsetHeight, first.offsetTop,
      );
    };
    centerCurrent();
    const observer = new ResizeObserver(centerCurrent);
    observer.observe(directory);
    return () => observer.disconnect();
  }, [currentSlug, selected, order]);

  // One tab stop even in All effects. Arrow keys move among the real links.
  function handleKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const directory = event.currentTarget;
    const link = event.target as HTMLElement;
    let next: Element | null;
    switch (event.key) {
      case "ArrowDown": next = link.nextElementSibling; break;
      case "ArrowUp": next = link.previousElementSibling; break;
      case "Home": next = directory.firstElementChild; break;
      case "End": next = directory.lastElementChild; break;
      default: return;
    }
    event.preventDefault();
    if (next instanceof HTMLElement) {
      next.focus({ preventScroll: true });
      directory.scrollTo({
        top: next.offsetTop + (next.offsetHeight - directory.clientHeight) / 2,
        behavior: "instant",
      });
    }
  }

  return (
    <nav
      className={styles.directory}
      ref={directoryRef}
      aria-label={label}
      data-effect-directory=""
      onKeyDown={handleKey}
    >
      {modules.map(({ spec }, index) => (
        <Link
          key={spec.slug}
          href={cardPresetHref(`/effects/${spec.slug}`, spec)}
          prefetch={false}
          data-directory-link={spec.slug}
          title={spec.name[locale]}
          aria-current={currentSlug === spec.slug ? "page" : undefined}
          tabIndex={currentSlug && index === Math.max(0, selected) ? 0 : -1}
          onNavigate={(event) => {
            if (currentSlug === spec.slug) return event.preventDefault();
            rememberCatalog(spec.slug, searchContext.filters);
            if (currentSlug) return;
            // A deep scroll can exceed the height of the initial four-column grid.
            history.replaceState({
              ...history.state,
              effectDirectory: { y: window.scrollY, width: window.innerWidth },
            }, "");
          }}
          onClick={() => {
            if (currentSlug !== spec.slug) trackResultOpen(spec.slug, index + 1, searchContext);
          }}
        >
          {spec.name[locale]}
        </Link>
      ))}
    </nav>
  );
}
