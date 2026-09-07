"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Favorite } from "@/lib/data/wheel-types";

const KEY = "angiday-favorites";
const VERSION = 1;
const MAX_ITEMS = 30;
const CHANGE_EVENT = "angiday:favorites-changed";

interface Stored {
  v: number;
  items: Favorite[];
}

function load(): Favorite[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Stored;
    if (parsed?.v !== VERSION || !Array.isArray(parsed.items)) return [];
    return parsed.items;
  } catch {
    return [];
  }
}

function persist(items: Favorite[]) {
  if (typeof window === "undefined") return;
  try {
    const payload: Stored = { v: VERSION, items };
    window.localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // Safari private mode, quota — silent fallback, in-memory only
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(CHANGE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(CHANGE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

// Cache snapshot reference để useSyncExternalStore không bị infinite render.
// Re-cache mỗi khi localStorage thay đổi (detect bằng raw string compare).
let cachedRaw: string | null = null;
let cachedSnapshot: Favorite[] = [];

function getSnapshot(): Favorite[] {
  if (typeof window === "undefined") return cachedSnapshot;
  const raw = window.localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;
  cachedSnapshot = load();
  return cachedSnapshot;
}

const EMPTY: Favorite[] = [];
function getServerSnapshot(): Favorite[] {
  return EMPTY;
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addDish = useCallback((dish: { id: string; name: string }) => {
    const current = load();
    if (current.some((f) => f.id === dish.id)) return;
    const next: Favorite = {
      id: dish.id,
      kind: "dish",
      label: dish.name,
      addedAt: Date.now(),
    };
    const updated = [...current, next].slice(-MAX_ITEMS);
    persist(updated);
  }, []);

  const remove = useCallback((id: string) => {
    const updated = load().filter((f) => f.id !== id);
    persist(updated);
  }, []);

  const has = useCallback(
    (id: string) => favorites.some((f) => f.id === id),
    [favorites],
  );

  return { favorites, addDish, remove, has };
}
