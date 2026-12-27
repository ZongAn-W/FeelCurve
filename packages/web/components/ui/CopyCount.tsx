import { formatCopies, type Locale } from "@/lib/i18n";
import { CopyIcon } from "./CopyIcon";
import styles from "./CopyCount.module.css";

export function CopyCount({ count, locale, compact = false }: {
  count?: number;
  locale: Locale;
  compact?: boolean;
}) {
  if (!count) return null;
  const { number, label, full } = formatCopies(count, locale);
  return (
    <span className={compact ? styles.compact : styles.detail} role="img"
      data-copy-count={count} title={full} aria-label={full}>
      <CopyIcon size={compact ? 13 : 15} />
      {compact ? number : label}
    </span>
  );
}
