import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import type { EffectSpec, PromptStack, Variant } from "@/content/effects/types";
import type { PageGuide } from "@/lib/effect-guide";
import { promptTarget } from "@/lib/effect-export";
import styles from "./EffectView.module.css";

export function GuideNotes({ guide, spec, stack, variant }: {
  guide: PageGuide;
  spec: EffectSpec;
  stack: PromptStack;
  variant: Variant;
}) {
  const { locale, t: { detail } } = useLocale();
  const labels = detail.guide;
  const { fileScope, dependencies } = promptTarget(spec, stack, variant);
  const { param } = guide;
  return (
    <div className={styles.notes} data-guide>
      <details className={styles.disclosure}>
        <summary>{labels.use}</summary>
        <div className={styles.disclosureBody}>
          <ul className={styles.guideList}>
            {guide.scenarios.map(item => <li key={item.en}>{item[locale]}</li>)}
          </ul>
          <p>{guide.limit[locale]}</p>
          <p className={styles.tip}>
            <strong>{param.label[locale]}</strong> · {labels.default} {param.default}{param.unit}
            <br />{guide.tip[locale]}
          </p>
        </div>
      </details>
      <details className={styles.disclosure}>
        <summary>{labels.integration}</summary>
        <div className={styles.disclosureBody}>
          <ul className={styles.guideList}>
            {guide.notes.map(item => <li key={item.en}>{item[locale]}</li>)}
          </ul>
          <div className={styles.tip} data-prompt-target>
            <strong>{labels.target} · {stack === "auto" ? detail.autoStack : spec.stacks[stack].label}</strong>
            {stack === "auto" && <p>{labels.auto}</p>}
            {fileScope.mode === "existing" && <p>{labels.existing}</p>}
            {fileScope.mode === "create" && <p>{labels.files} · {fileScope.files.join(", ")}</p>}
            {stack !== "auto" && <p>{detail.packages} · {dependencies.join(", ") || detail.none}</p>}
            <p>{labels.demo}</p>
          </div>
        </div>
      </details>
    </div>
  );
}

export function RelatedEffects({ guide }: { guide: PageGuide }) {
  const { locale, t } = useLocale();
  return (
    <section className={styles.related} data-related>
      <h2>{t.detail.guide.related}</h2>
      <div className={styles.guidance}>
        {guide.related.map(({ slug, name, reason }) => (
          <Link key={slug} href={`/effects/${slug}`} prefetch={false}>
            <strong>{name[locale]} <span aria-hidden>↗</span></strong>
            {reason[locale]}
          </Link>
        ))}
      </div>
    </section>
  );
}
