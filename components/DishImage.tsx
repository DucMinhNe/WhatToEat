"use client";

import Image from "next/image";
import { useState } from "react";
import type { Dish } from "@/lib/data/types";

interface DishImageProps {
  dish: Dish;
  priority?: boolean;
}

export default function DishImage({ dish, priority = false }: DishImageProps) {
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className="absolute inset-0 flex items-center justify-center overflow-hidden"
        style={{
          background: `
            radial-gradient(120% 80% at 30% 20%, ${dish.color}55 0%, transparent 60%),
            radial-gradient(140% 100% at 80% 100%, ${dish.color}55 0%, transparent 65%),
            linear-gradient(160deg, ${dish.color}10 0%, ${dish.color}30 100%),
            #ffffff
          `,
        }}
        aria-hidden
      >
        <span
          className="text-[8rem] md:text-[9rem] leading-none select-none"
          style={{ filter: `drop-shadow(0 12px 28px ${dish.color}88)` }}
        >
          {dish.emoji}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={dish.image}
      alt={dish.name}
      fill
      sizes="(max-width: 768px) 92vw, 420px"
      priority={priority}
      onError={() => setErrored(true)}
      className="deck-card-image"
    />
  );
}
