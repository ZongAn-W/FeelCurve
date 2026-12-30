"use client";

import { useLocale } from "@/components/providers/Providers";
import { MAGNETIC } from "@/content/effects/magnetic-button/constants";
import styles from "./HandoffSection.module.css";

const { radius, pull } = MAGNETIC.defaults;

const copy = {
  zh: {
    title: "贴进你常用的 AI 工具",
    subtitle: "以磁吸按钮为例，看看三种提示词怎么用。",
    terminal: "把完整版贴进终端，让 Claude Code 新建组件文件。",
    editor: "用改造版给现有按钮加上磁吸效果，先看改动再应用。",
    chat: "把精简版发到对话框，直接看按钮预览。",
    create: "新建磁吸按钮组件",
    created: "已创建",
    request: `让按钮跟随指针，最多移动 ${pull}px`,
    preview: "预览",
    button: "磁吸按钮",
  },
  en: {
    title: "Paste into your AI coding tool",
    subtitle: "See how to build the same magnetic button in a terminal, an editor, or a chat.",
    terminal: "Paste the Full prompt into your terminal to create the component file.",
    editor: "Use Retrofit on an existing button and review the diff before applying it.",
    chat: "Send the Compact prompt in chat to preview the button.",
    create: "Create a magnetic button",
    created: "Created",
    request: `Add up to ${pull}px of magnetic pull`,
    preview: "Preview",
    button: "Magnetic Button",
  },
} as const;

const icons = {
  terminal: <path d="m4 6 6 6-6 6m9 0h7" />,
  editor: <path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />,
  chat: <path d="M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-5 3V7a3 3 0 0 1 2-3Zm2 5h9m-9 4h5" />,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}

export function HandoffSection() {
  const { locale } = useLocale();
  const content = copy[locale];

  return (
    <section className={styles.section} aria-labelledby="handoff-title">
      <div className="shell">
        <h2 id="handoff-title">{content.title}</h2>
        <p className={styles.subtitle}>{content.subtitle}</p>

        <div className={styles.grid}>
          <article className={styles.card}>
            <h3><Icon name="terminal" />Claude Code</h3>
            <p>{content.terminal}</p>
            <div className={styles.terminal}>
              <div className={styles.bar}>
                <span className={styles.lights} aria-hidden="true" />
                <span>components/effects</span>
              </div>
              <div className={styles.commands}>
                <p><span>$</span> claude</p>
                <p><span>›</span> {content.create}</p>
                <p><span className={styles.check}>✓</span> {content.created} <strong>MagneticButton.tsx</strong></p>
                <span className={styles.caret} aria-hidden="true" />
              </div>
            </div>
          </article>

          <article className={styles.card}>
            <h3><Icon name="editor" />Cursor</h3>
            <p>{content.editor}</p>
            <div className={styles.editor}>
              <div className={styles.bar}>
                <strong>Button.tsx</strong>
                <span>+2</span>
                <span>−1</span>
              </div>
              <div className={styles.diff}>
                <code><span>12</span> const x = useMotionValue(0)</code>
                <code className={styles.removed}><span>−</span> const pull = 0</code>
                <code className={styles.added}><span>+</span> const radius = {radius}</code>
                <code className={styles.added}><span>+</span> const pull = {pull}</code>
              </div>
            </div>
          </article>

          <article className={styles.card}>
            <h3><Icon name="chat" />v0 / Lovable</h3>
            <p>{content.chat}</p>
            <div className={styles.chat}>
              <p>{content.request}</p>
              <div className={styles.preview}>
                <span>{content.preview}</span>
                <div className={styles.sample}>
                  {content.button}
                  <svg aria-hidden="true" width="23" height="26" viewBox="0 0 23 26">
                    <path d="M3 2 20 14l-8 1.5L8 23Z" fill="currentColor" stroke="var(--surface)" strokeWidth="1.6" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>
          </article>
        </div>

      </div>
    </section>
  );
}
