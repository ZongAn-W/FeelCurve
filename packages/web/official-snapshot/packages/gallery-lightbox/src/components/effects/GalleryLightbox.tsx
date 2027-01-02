"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "../../lib/use-reduced-motion";
import { alpine, coast, dunes } from "./studio-art";
const prints = [coast, alpine, dunes];

export function GalleryLightbox({
  zh,
  zoom,
  duration,
}: {
  zh: boolean;
  zoom: number;
  duration: number;
}) {
  const ms = useReducedMotion() ? 0 : duration;
  const [index, select] = useState(0);
  const [open, show] = useState(false);
  const [large, grow] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLSpanElement>(null);
  const origin = useRef<HTMLSpanElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const restore = useRef(false);
  const closing = useRef(false);
  const title = zh
    ? ["海角灯塔", "雪山与湖", "沙丘落日"]
    : ["Cape light", "Alpine lake", "Desert sunset"];
  function change(direction: number) {
    if (closing.current) return;
    select((n) => (n + direction + prints.length) % prints.length);
    grow(false);
    if (!ms || !photo.current) return;
    const node = photo.current;
    node.getAnimations().forEach((animation) => animation.cancel());
    node.animate(
      [
        { translate: direction * 36 + "px", opacity: 0.4 },
        { translate: "0px", opacity: 1 },
      ],
      { duration: ms, easing: "ease-out" },
    );
  }
  function position() {
    const a = origin.current!.getBoundingClientRect(),
      b = dialog.current!.getBoundingClientRect();
    return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`;
  }
  useLayoutEffect(() => {
    if (!open) {
      if (restore.current) opener.current?.focus({ preventScroll: true });
      restore.current = false;
      return;
    }
    const el = dialog.current!;
    el.showModal();
    if (ms)
      el.animate(
        [
          { transform: position(), opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        { duration: ms, easing: "cubic-bezier(.18,.8,.25,1)" },
      );
    return () => {
      el.getAnimations().forEach((animation) => animation.cancel());
      el.close();
    };
  }, [open]);
  function close() {
    if (closing.current) return;
    closing.current = true;
    const finish = () => {
      closing.current = false;
      restore.current = true;
      grow(false);
      show(false);
    };
    const el = dialog.current!;
    if (!ms) {
      finish();
      return;
    }
    const start = getComputedStyle(el).transform;
    el.getAnimations().forEach((animation) => animation.cancel());
    const anim = el.animate([{ transform: start }, { transform: position(), opacity: 0.2 }], {
      duration: ms * 0.72,
      easing: "ease-in-out",
    });
    anim.onfinish = finish;
  }
  const control = "grid size-11 place-items-center rounded-full text-2xl focus-visible:outline-2";
  return (
    <div className="relative grid w-full place-items-center select-none">
      <span ref={origin} className="relative block aspect-[8/5] w-[68%]">
        {[2, 1, 0].map((i) => (
          <span
            key={i}
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-xl shadow-lg"
            style={{
              background: prints[(index + i) % 3] + " center / cover",
              border: "4px solid #fff9ed",
              transform: `translateX(${[0, 17, -17][i]}%) rotate(${[0, 10, -10][i]}deg)`,
            }}
          />
        ))}
        {!open && (
          <button
            ref={opener}
            type="button"
            aria-label={zh ? "打开相册" : "Open gallery"}
            aria-haspopup="dialog"
            className="absolute inset-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
            onClick={() => show(true)}
          >
            <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
              <svg
                aria-hidden
                width="15"
                viewBox="0 0 16 16"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.5"
              >
                <path d="M1 5v9h10" />
                <rect x="4" y="2" width="11" height="9" rx="2" />
              </svg>
              3
            </span>
          </button>
        )}
      </span>
      {open && (
        <dialog
          ref={dialog}
          aria-label={zh ? "照片预览" : "Photo viewer"}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClick={(e) => {
            if (e.target === dialog.current) close();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              change(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          className="fixed inset-0 m-auto overflow-hidden rounded-[22px] border-0 bg-surface p-0 text-ink shadow-2xl backdrop:bg-[#06091be0]"
          style={{
            width: "min(88vw, 104dvh, 830px)",
            maxWidth: "96vw",
            margin: "auto",
            padding: 0,
            border: "none",
            background: "var(--color-surface)",
            color: "var(--color-ink)",
          }}
        >
          <button
            type="button"
            aria-label={
              (large ? (zh ? "缩小" : "Zoom out") : zh ? "放大" : "Zoom in") + " · " + title[index]
            }
            aria-pressed={large}
            className="relative block aspect-[8/5] w-full overflow-hidden"
            style={{ cursor: large ? "zoom-out" : "zoom-in", outlineOffset: -5 }}
            onClick={() => {
              if (!closing.current) grow(!large);
            }}
          >
            <span
              ref={photo}
              className="absolute inset-0"
              style={{
                background: prints[index] + " center / cover",
                transform: large ? "scale(" + zoom / 100 + ")" : "none",
                transition: "transform " + ms + "ms ease-out",
              }}
            />
          </button>
          <div className="flex items-center justify-between gap-1 p-2">
            <button
              className={control}
              type="button"
              onClick={() => change(-1)}
              aria-label={zh ? "上一张" : "Previous"}
            >
              ‹
            </button>
            <output className="text-sm font-semibold tabular-nums">{index + 1} / 3</output>
            <button
              className={control}
              type="button"
              onClick={() => change(1)}
              aria-label={zh ? "下一张" : "Next"}
            >
              ›
            </button>
            <button className={control} type="button" aria-label={zh ? "关闭" : "Close"} onClick={close}>
              ×
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
