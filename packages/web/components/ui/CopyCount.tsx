import { formatCopies, getDict, type Locale } from "@/lib/i18n";
import { CopyIcon } from "./CopyIcon";
import styles from "./CopyCount.module.css";

export function CopyCount({ count, locale, compact = false }: {
  count?: number;
  locale: Locale;
  compact?: boolean;
}) {
  if (!count) return null;
  const { number, label, full } = formatCopies(count, locale);
  const description = full + " · " + getDict(locale).effects.copyRule;
  return (
    <span className={compact ? styles.compact : styles.detail} role="img"
      data-copy-count={count} title={description} aria-label={description}>
      <CopyIcon size={compact ? 13 : 15} />
      {compact ? number : label}
    </span>
  );
}
