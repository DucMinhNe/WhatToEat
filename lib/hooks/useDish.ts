"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DISHES } from "../data/dishes";
import type { Dish } from "../data/types";

// Gen Z favorites — surfaced first in initial bag (shuffled within), guaranteed
// to appear in the first ~9 swipes before the rest of the catalogue.
const YOUTH_FRONT = new Set([
  "mon-han",         // KBBQ — Hanuri / GoGi / King BBQ
  "xien-ban",        // xiên bẩn street
  "bun-cha",         // Hà Nội classic
  "mi-cay",          // Sasin / Naga
  "ga-ran",          // KFC / Lotteria
  "sushi",           // hẹn hò Nhật
  "pizza",           // 4P's / Hut
  "banh-dong-xu",    // trend TikTok 2024
  "bingsu",          // Sulbing / Onggi date
  "mi-tron-kho",     // sinh viên trend
  "tacos",           // Mexico fusion
  "goi-sua",         // sứa dạn Thái viral
  "donut-caramel",   // hot cuối 2025
  "nem-chua-ran",    // phô mai kéo sợi viral
  "khoai-chien-soi", // trend kéo sợi
]);
// Vẫn nằm trong rest của bag (sẽ xuất hiện sau youth-front).

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildBiasedBag(): Dish[] {
  const front = DISHES.filter((d) => YOUTH_FRONT.has(d.id));
  const rest = DISHES.filter((d) => !YOUTH_FRONT.has(d.id));
  return [...shuffle(front), ...shuffle(rest)];
}

export function useDish() {
  const [bag, setBag] = useState<Dish[]>(DISHES);
  const [hasMounted, setHasMounted] = useState(false);
  const acceptListenersRef = useRef<Array<() => void>>([]);

  useEffect(() => {
    queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      const seedId = params.get("mon");
      const seedDish = seedId ? DISHES.find((d) => d.id === seedId) : null;
      const initial = buildBiasedBag();
      if (seedDish) {
        setBag([seedDish, ...initial.filter((d) => d.id !== seedDish.id)]);
      } else {
        setBag(initial);
      }
      setHasMounted(true);
    });
  }, []);

  const activeDish: Dish = bag[0] ?? DISHES[0];
  const deck: Dish[] = bag.slice(1, 3);

  // Pop current top, advance to next. When bag empties, rebuild biased bag.
  const skip = useCallback(() => {
    setBag((prev) => {
      if (prev.length <= 1) return buildBiasedBag();
      return prev.slice(1);
    });
  }, []);

  const onAccept = useCallback((cb: () => void) => {
    acceptListenersRef.current.push(cb);
    return () => {
      acceptListenersRef.current = acceptListenersRef.current.filter(
        (x) => x !== cb,
      );
    };
  }, []);

  const accept = useCallback(() => {
    for (const cb of acceptListenersRef.current) cb();
  }, []);

  return {
    activeDish,
    deck,
    skip,
    accept,
    onAccept,
    hasMounted,
  };
}
