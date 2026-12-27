"use client";

import { useLocale } from "@/components/providers/Providers";
import { REPO_URL } from "@/lib/site-info";
import styles from "./FaqSection.module.css";

const REPO_ISSUES = REPO_URL + "/issues";

const copy = {
  zh: {
    kicker: "FAQ",
    title: "常见问题",
    note: "有其他问题或建议？",
    link: "去 GitHub 提 Issue →",
    items: [
      {
        q: "免费吗？需要登录吗？",
        a: "免费，不限复制次数，不登录也能直接用。所有动效和提示词都在本地浏览器里生成。",
      },
      {
        q: "复制完怎么用？",
        a: "直接贴给 Claude Code、Cursor 或 v0。完整版会新建一个独立组件文件；改造版会先读你贴进去的代码，再给最小改动方案。",
      },
      {
        q: "为什么提示词里写满具体数字？",
        a: "这些数字就是你在滑块上调出来的参数。把数值写死，AI 就不会自己乱改弹簧和时长。",
      },
      {
        q: "支持哪些技术栈？",
        a: "内置 React + Tailwind + Motion、Vue 3、原生 JS/CSS 和 GSAP 四种。不想选的话直接用「通用」，让 AI 自己看你项目里的依赖。",
      },
      {
        q: "会改坏我现有的全局样式吗？",
        a: "不会。完整版明确限制只新建一个组件文件、不碰全局 CSS 和配置文件；改造版也只给局部改动建议。",
      },
    ],
  },
  en: {
    kicker: "FAQ",
    title: "Common questions",
    note: "Something else?",
    link: "Open an issue on GitHub →",
    items: [
      {
        q: "Is it free? Do I need an account?",
        a: "Free with no copy limits and no account needed. Everything runs in your browser.",
      },
      {
        q: "How do I use the copied prompt?",
        a: "Paste it into Claude Code, Cursor, or v0. Full creates one standalone file; Retrofit reads your existing code and suggests minimal changes.",
      },
      {
        q: "Why are there so many exact numbers in the prompt?",
        a: "Those are the exact values from your sliders. Locking them in stops the AI from guessing different timings or springs.",
      },
      {
        q: "Which stacks are supported?",
        a: "React + Tailwind + Motion, Vue 3, Vanilla JS/CSS, and GSAP. Pick Universal to let the AI match your project automatically.",
      },
      {
        q: "Will it mess up my global styles?",
        a: "No. Full prompts restrict edits to a single new component file and forbid touching global CSS or configs.",
      },
    ],
  },
} as const;

export function FaqSection() {
  const { locale } = useLocale();
  const content = copy[locale];

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-title">
      <div className={`shell ${styles.inner}`}>
        <div className={styles.layout}>
          <header className={styles.head}>
            <p className={styles.kicker}>{content.kicker}</p>
            <h2 id="faq-title">{content.title}</h2>
            <p className={styles.note}>
              {content.note}{" "}
              <a href={REPO_ISSUES} target="_blank" rel="noreferrer noopener">
                {content.link}
              </a>
            </p>
          </header>

          <div className={styles.items}>
            {content.items.map((item) => (
              <details key={item.q} className={styles.item}>
                <summary>
                  <span className={styles.question}>{item.q}</span>
                  <span className={styles.plus} aria-hidden />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
