import { useSyncExternalStore } from "react";

import type { TmdbMovie } from "./tmdb.types";

/**
 * Client-side favorites store backed by localStorage. The whole movie object
 * is stored so the favorites view can render cards without refetching TMDB.
 *
 * React subscribes through `useSyncExternalStore`; a cached snapshot keeps the
 * reference stable between renders (required to avoid render loops), and a
 * `storage` listener keeps multiple tabs in sync.
 */

const STORAGE_KEY = "nowshowing:favorites";
const EMPTY: TmdbMovie[] = [];

let cache: TmdbMovie[] | null = null;
const listeners = new Set<() => void>();

function readFromStorage(): TmdbMovie[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as TmdbMovie[]) : EMPTY;
  } catch (error) {
    console.error("[favorites] could not read localStorage:", error);
    return EMPTY;
  }
}

function getSnapshot(): TmdbMovie[] {
  if (cache === null) cache = readFromStorage();
  return cache;
}

/** Server render has no localStorage; always start empty and hydrate on the client. */
function getServerSnapshot(): TmdbMovie[] {
  return EMPTY;
}

function persist(next: TmdbMovie[]): void {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (error) {
    console.error("[favorites] could not write localStorage:", error);
  }
  for (const listener of listeners) listener();
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = null; // another tab changed it — re-read on next snapshot
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function getFavorites(): TmdbMovie[] {
  return getSnapshot();
}

export function isFavorite(id: number): boolean {
  return getSnapshot().some((movie) => movie.id === id);
}

/** Adds the movie if absent, removes it if present. */
export function toggleFavorite(movie: TmdbMovie): void {
  const current = getSnapshot();
  const exists = current.some((m) => m.id === movie.id);
  persist(
    exists ? current.filter((m) => m.id !== movie.id) : [movie, ...current],
  );
}

/** Removes every favorite (also used to reset state between tests). */
export function clearFavorites(): void {
  persist([]);
}

/** Reactive list of favorited movies. */
export function useFavorites(): TmdbMovie[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Reactive "is this movie favorited?" for a single card. */
export function useIsFavorite(id: number): boolean {
  return useSyncExternalStore(
    subscribe,
    () => isFavorite(id),
    () => false,
  );
}
