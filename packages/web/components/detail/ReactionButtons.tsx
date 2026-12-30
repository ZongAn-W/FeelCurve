"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { AuthApiError } from "@/lib/auth";
import { recordGrowth } from "@/lib/growth";
import { useUsageCounts } from "@/lib/prompt-copies";
import { CopyCount } from "@/components/ui/CopyCount";
import {
  fetchEffectReactions,
  setEffectReaction,
  type EffectReactions,
} from "@/lib/reactions";
import styles from "./ReactionButtons.module.css";

type ReactionKind = "favorite" | "like";

function loginHref(): string {
  const next = window.location.pathname + window.location.search;
  return `/login?next=${encodeURIComponent(next)}`;
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className={styles.icon}
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill={filled ? "currentColor" : "none"}
      aria-hidden
    >
      <path
        d="M4 2.4h8a.6.6 0 0 1 .6.6v10.5L8 10.8l-4.6 2.7V3a.6.6 0 0 1 .6-.6Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      className={styles.icon}
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill={filled ? "currentColor" : "none"}
      aria-hidden
    >
      <path
        d="M8 13.3S2.4 10 2.4 6.2A3 3 0 0 1 8 4.5a3 3 0 0 1 5.6 1.7C13.6 10 8 13.3 8 13.3Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ReactionButtons({ slug }: { slug: string }) {
  const { t, locale } = useLocale();
  const { counts, mcp } = useUsageCounts();
  const { user, loading: authLoading, refresh } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<EffectReactions | null>(null);
  const [pending, setPending] = useState<ReactionKind | null>(null);
  const [error, setError] = useState(false);
  const requestIdRef = useRef(0);
  const viewerId = user?.id ?? null;

  useEffect(() => {
    if (authLoading) return;
    const requestId = ++requestIdRef.current;
    let active = true;
    setError(false);
    fetchEffectReactions(slug)
      .then((next) => {
        if (active && requestId === requestIdRef.current) setState(next);
      })
      .catch(() => {
        // Counts stay hidden until a later fetch or action succeeds.
      });
    return () => {
      active = false;
    };
  }, [slug, viewerId, authLoading]);

  async function handleAction(kind: ReactionKind) {
    if (pending) return;
    if (!user) {
      recordGrowth("auth_prompt", { target: kind, slug });
      router.push(loginHref());
      return;
    }

    setError(false);
    setPending(kind);
    requestIdRef.current += 1;
    const previous = state;

    try {
      let base = previous;
      if (!base) {
        base = await fetchEffectReactions(slug);
        setState(base);
      }

      const active = kind === "favorite" ? base.favorited : base.liked;
      const nextActive = !active;
      const delta = nextActive ? 1 : -1;

      setState({
        ...base,
        ...(kind === "favorite"
          ? {
              favorited: nextActive,
              favoriteCount: Math.max(0, base.favoriteCount + delta),
            }
          : { liked: nextActive, likeCount: Math.max(0, base.likeCount + delta) }),
      });

      const saved = await setEffectReaction(slug, kind, nextActive);
      setState(saved);
    } catch (caught) {
      setState(previous);
      if (caught instanceof AuthApiError && caught.status === 401) {
        await refresh();
        router.push(loginHref());
        return;
      }
      setError(true);
    } finally {
      setPending(null);
    }
  }

  const favoriteLabel = state?.favorited
    ? t.detail.favorited
    : t.detail.favorite;
  const likeLabel = state?.liked ? t.detail.liked : t.detail.like;
  const disabled = authLoading || pending !== null;

  return (
    <div className={styles.root}>
      <button
        type="button"
        data-reaction="favorite"
        className={styles.button}
        aria-pressed={state?.favorited ?? false}
        aria-label={favoriteLabel}
        disabled={disabled}
        onClick={() => void handleAction("favorite")}
      >
        <BookmarkIcon filled={Boolean(state?.favorited)} />
        <span>{favoriteLabel}</span>
        {state ? (
          <span className={styles.count}>{state.favoriteCount}</span>
        ) : null}
      </button>

      <button
        type="button"
        data-reaction="like"
        className={styles.button}
        aria-pressed={state?.liked ?? false}
        aria-label={likeLabel}
        disabled={disabled}
        onClick={() => void handleAction("like")}
      >
        <HeartIcon filled={Boolean(state?.liked)} />
        <span>{likeLabel}</span>
        {state ? <span className={styles.count}>{state.likeCount}</span> : null}
      </button>

      <CopyCount count={counts[slug]} mcp={mcp[slug]} locale={locale} />

      {error ? (
        <p className={styles.error} role="alert">
          {t.detail.reactionError}
        </p>
      ) : null}
    </div>
  );
}
