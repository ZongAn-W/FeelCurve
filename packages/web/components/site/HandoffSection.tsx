"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import styles from "./HandoffSection.module.css";

const FEATURED = "magnetic-button";

const copy = {
  zh: {
    kicker: "怎么用",
    title: "贴进你常用的 AI 工具",
    subtitle: "支持新建组件、精简内联、改造现有组件三种模式，按场景选就行。",
    cards: [
      {
        name: "Claude Code",
        desc: "在终端粘贴完整版，按约定路径直接生成单文件组件。",
        lines: [
          "$ claude",
          "> 粘贴提示词",
          "✓ components/effects/MagneticButton.tsx",
          "✓ 1 file created · 0 extra deps",
        ],
      },
      {
        name: "Cursor",
        desc: "在 Composer 或内联编辑里生成 Diff，看一眼没问题再应用。",
        lines: [
          "components/effects/MagneticButton.tsx",
          "+148  −0",
          "@@ useMotionValue + spring(260, 20) @@",
        ],
      },
      {
        name: "v0 / Lovable",
        desc: "直接贴进对话框，生成出来的动画参数和页面里看到的一致。",
        lines: [
          "Prompt: magnetic button, 140px field, 16px pull",
          "AI: Created MagneticButton.tsx",
          "Preview compiled & ready",
        ],
      },
    ],
    cta: "打开磁吸按钮试试",
    ctaHint: "点进详情页调两组参数，复制粘贴试一下效果。",
  },
  en: {
    kicker: "Usage",
    title: "Paste into your AI coding tool",
    subtitle: "Pick Full for a new component, Compact for inline edits, or Retrofit to add motion to existing code.",
    cards: [
      {
        name: "Claude Code",
        desc: "Paste the Full prompt in your terminal to write a single clean component file.",
        lines: [
          "$ claude",
          "> paste prompt",
          "✓ components/effects/MagneticButton.tsx",
          "✓ 1 file created · 0 extra deps",
        ],
      },
      {
        name: "Cursor",
        desc: "Generate a focused diff in Composer and review before applying.",
        lines: [
          "components/effects/MagneticButton.tsx",
          "+148  −0",
          "@@ useMotionValue + spring(260, 20) @@",
        ],
      },
      {
        name: "v0 / Lovable",
        desc: "Drop into chat builders and get the exact tuned parameters.",
        lines: [
          "Prompt: magnetic button, 140px field, 16px pull",
          "AI: Created MagneticButton.tsx",
          "Preview compiled & ready",
        ],
      },
    ],
    cta: "Try Magnetic Button",
    ctaHint: "Open a workbench, tweak a couple of sliders, and copy the prompt.",
  },
} as const;

export function HandoffSection() {
  const { locale } = useLocale();
  const content = copy[locale];

  return (
    <section className={styles.section} aria-labelledby="handoff-title">
      <div className={`shell ${styles.inner}`}>
        <header className={styles.head}>
          <p className={styles.kicker}>{content.kicker}</p>
          <h2 id="handoff-title">{content.title}</h2>
          <p className={styles.subtitle}>{content.subtitle}</p>
        </header>

        <div className={styles.grid}>
          {content.cards.map((card, index) => (
            <article key={card.name} className={styles.card}>
              <div className={styles.cardTop}>
                <h3>{card.name}</h3>
                <span className={styles.cardTag}>
                  {index === 0 ? "CLI" : index === 1 ? "IDE" : "CHAT"}
                </span>
              </div>

              <div className={styles.mock}>
                {index === 0 && (
                  <div className={styles.terminal}>
                    {card.lines.map((line) => (
                      <p
                        key={line}
                        className={line.startsWith("✓") ? styles.ok : undefined}
                      >
                        {line}
                      </p>
                    ))}
                  </div>
                )}
                {index === 1 && (
                  <div className={styles.diff}>
                    <p className={styles.diffFile}>{card.lines[0]}</p>
                    <p className={styles.diffStat}>{card.lines[1]}</p>
                    <p className={styles.diffHunk}>{card.lines[2]}</p>
                  </div>
                )}
                {index === 2 && (
                  <div className={styles.chat}>
                    <p className={styles.bubbleUser}>{card.lines[0]}</p>
                    <p className={styles.bubbleAi}>{card.lines[1]}</p>
                    <p className={styles.chatStatus}>{card.lines[2]}</p>
                  </div>
                )}
              </div>

              <p className={styles.cardDesc}>{card.desc}</p>
            </article>
          ))}
        </div>

        <div className={styles.ctaRow}>
          <p>{content.ctaHint}</p>
          <Link href={`/effects/${FEATURED}`} className={styles.cta}>
            {content.cta} →
          </Link>
        </div>
      </div>
    </section>
  );
}
