import { API_ORIGIN, readError } from "./auth";
import { growthQueryString } from "./growth";

export type EffectReactions = {
  slug: string;
  favoriteCount: number;
  likeCount: number;
  favorited: boolean;
  liked: boolean;
};

const REACTIONS_BASE = API_ORIGIN + "/api/effects";
const FAVORITES_URL = API_ORIGIN + "/api/me/favorites";
const LIKES_URL = API_ORIGIN + "/api/me/likes";

export async function fetchEffectReactions(
  slug: string,
): Promise<EffectReactions> {
  const response = await fetch(
    `${REACTIONS_BASE}/${encodeURIComponent(slug)}/reactions`,
    { credentials: "include", cache: "no-store" },
  );
  if (!response.ok) throw await readError(response);
  return (await response.json()) as EffectReactions;
}

export async function setEffectReaction(
  slug: string,
  kind: "favorite" | "like",
  active: boolean,
): Promise<EffectReactions> {
  const response = await fetch(
    `${REACTIONS_BASE}/${encodeURIComponent(slug)}/${kind}?${growthQueryString()}`,
    {
      method: active ? "PUT" : "DELETE",
      credentials: "include",
      cache: "no-store",
    },
  );
  if (!response.ok) throw await readError(response);
  return (await response.json()) as EffectReactions;
}

async function fetchMySlugs(url: string): Promise<string[]> {
  const response = await fetch(url, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw await readError(response);
  const body = (await response.json()) as { slugs?: unknown };
  return Array.isArray(body.slugs)
    ? body.slugs.filter((slug): slug is string => typeof slug === "string")
    : [];
}

export function fetchMyFavoriteSlugs(): Promise<string[]> {
  return fetchMySlugs(FAVORITES_URL);
}

export function fetchMyLikedSlugs(): Promise<string[]> {
  return fetchMySlugs(LIKES_URL);
}
