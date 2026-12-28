"use client";

import { useLocale } from "@/components/providers/Providers";
import styles from "./TrustBand.module.css";

const copy = {
  zh: {
    title: "为什么拿来就能用",
    meta: "把参数、文件范围和边界情况提前写死，省去和 AI 反复拉扯细节。",
    items: [
      {
        title: "参数跟滑块同步",
        desc: "像素、刚度、阻尼和时长都直接取自你刚调好的值，页面里什么手感，提示词里就是什么数字。",
      },
      {
        title: "只新建一个文件",
        desc: "限定新建的文件路径和依赖，不让 AI 顺手改你的全局样式，也不会乱装多余的包。",
      },
      {
        title: "自带边界自检",
        desc: "提示词末尾附带键盘焦点、布局偏移、reduced-motion 降级和触屏行为检查。",
      },
    ],
  },
  en: {
    title: "Built to work on the first paste",
    meta: "Exact numbers, strict file scope, and edge cases written upfront so you spend less time correcting AI output.",
    items: [
      {
        title: "Synced with sliders",
        desc: "Every pixel, stiffness, damping, and duration comes straight from the values you just tuned.",
      },
      {
        title: "Single-file scope",
        desc: "Pins the exact output file and allowed packages so the AI won't touch global CSS or add extra dependencies.",
      },
      {
        title: "Edge-case checklist",
        desc: "Includes checks for keyboard focus, layout shift, reduced-motion fallback, and touch screens.",
      },
    ],
  },
} as const;

export function TrustBand() {
  const { locale } = useLocale();
  const content = copy[locale];

  return (
    <section
      id="method"
      className={styles.band}
      aria-label={
        locale === "zh" ? "提示词的三个保证" : "Three guarantees in every prompt"
      }
    >
      <div className={`shell ${styles.inner}`}>
        <header className={styles.header}>
          <h2>{content.title}</h2>
          <p className={styles.meta}>{content.meta}</p>
        </header>

        <dl className={styles.items}>
          {content.items.map((item) => (
            <div key={item.title} className={styles.item}>
              <dt>{item.title}</dt>
              <dd>{item.desc}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
