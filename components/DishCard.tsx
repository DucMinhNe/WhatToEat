"use client";

import DishImage from "./DishImage";
import type { Dish } from "@/lib/data/types";

const VIBE_LABEL: Record<string, { label: string; emoji: string }> = {
  cay: { label: "Cay", emoji: "🌶️" },
  mat: { label: "Mát", emoji: "🧊" },
  nhanh: { label: "Nhanh", emoji: "⚡" },
  sang: { label: "Sang", emoji: "💎" },
  nhau: { label: "Nhậu", emoji: "🍻" },
};

interface DishCardProps {
  dish: Dish;
  priority?: boolean;
}

export default function DishCard({ dish, priority }: DishCardProps) {
  return (
    <div className="deck-card w-full" style={{ aspectRatio: "3 / 4" }}>
      <DishImage dish={dish} priority={priority} />
      <div className="deck-card-shade" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {dish.vibes.map((v) => {
            const meta = VIBE_LABEL[v];
            if (!meta) return null;
            return (
              <span
                key={v}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[0.72rem] font-semibold bg-white/85 text-ink-2 backdrop-blur-sm"
              >
                <span aria-hidden>{meta.emoji}</span>
                {meta.label}
              </span>
            );
          })}
        </div>
        <p className="deck-card-name" aria-label={dish.name}>{dish.name.toLowerCase()}</p>
        <p className="mt-2 text-[0.85rem] text-white/85">{dish.meta}</p>
      </div>
    </div>
  );
}
