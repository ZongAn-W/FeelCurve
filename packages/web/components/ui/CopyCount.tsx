import { formatUses, getDict, type Locale } from "@/lib/i18n";
import styles from "./CopyCount.module.css";

export function CopyCount({ count, mcp = 0, locale, compact = false }: {
  count?: number;
  mcp?: number;
  locale: Locale;
  compact?: boolean;
}) {
  if (!count) return null;
  const { number, label, full } = formatUses(count, locale);
  const { sources, usageRule } = getDict(locale).effects;
  const format = new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US");
  const description = [full, sources(format.format(count - mcp), format.format(mcp)), usageRule].join(" · ");
  return (
    <span className={compact ? styles.compact : styles.detail} role="img"
      data-copy-count={count} data-use-count={count} title={description} aria-label={description}>
      <svg aria-hidden width={compact ? 13 : 15} height={compact ? 13 : 15} viewBox="0 0 16 16"
        fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M3 13V9m5 4V3m5 10V6" />
      </svg>
      {compact ? number : label}
    </span>
  );
}
