"use client";

import { motion, type PanInfo, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { RotateCcw, ArrowDown, Heart } from "lucide-react";
import DishCard from "./DishCard";
import { useFavorites } from "@/lib/hooks/useFavorites";
import type { Dish } from "@/lib/data/types";

interface SwipeDeckProps {
  activeDish: Dish;
  deck: Dish[];
  onSkip: () => void;
  onAccept: () => void;
}

const SWIPE_THRESHOLD = 90;

export default function SwipeDeck({
  activeDish,
  deck,
  onSkip,
  onAccept,
}: SwipeDeckProps) {
  const reduceMotion = useReducedMotion();
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const [lastDishId, setLastDishId] = useState(activeDish.id);
  const { addDish, remove, has } = useFavorites();
  const isLiked = has(activeDish.id);
  const [flashKey, setFlashKey] = useState(0);

  const handleLike = () => {
    if (isLiked) {
      remove(activeDish.id);
    } else {
      addDish({ id: activeDish.id, name: activeDish.name });
    }
    setFlashKey((k) => k + 1);
  };

  if (lastDishId !== activeDish.id) {
    setLastDishId(activeDish.id);
    setExitDir(null);
  }

  const handleDragEnd = (_e: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_THRESHOLD || velocity.x < -700) {
      setExitDir("left");
      onSkip();
      return;
    }
    if (offset.x > SWIPE_THRESHOLD || velocity.x > 700) {
      setExitDir("right");
      onSkip();
      return;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.matches("input, textarea")) return;
      if (e.key === "ArrowLeft") {
        setExitDir("left");
        onSkip();
      } else if (e.key === "ArrowRight") {
        setExitDir("right");
        onSkip();
      } else if (e.key === "Enter") {
        onAccept();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip, onAccept]);

  // "Xem quán" fires onAccept — HomeExperience listener tự quyết
  // scroll (mobile) hay highlight QuanList (desktop).
  const handleShowQuans = () => {
    onAccept();
  };

  return (
    <div className="px-5 md:px-0 py-2 md:py-0 md:h-full md:flex md:flex-col md:justify-center">
      <div
        className="relative mx-auto w-full"
        style={{
          maxWidth: "min(420px, calc((100dvh - 240px) * 0.75))",
          aspectRatio: "3 / 4",
        }}
      >
        {deck.map((d, i) => (
          <div
            key={d.id}
            className="absolute inset-0"
            style={{
              transform: `scale(${1 - (i + 1) * 0.04}) translateY(${(i + 1) * 10}px)`,
              opacity: 0.35 - i * 0.12,
              zIndex: 10 - (i + 1),
              pointerEvents: "none",
            }}
            aria-hidden
          >
            <DishCard dish={d} />
          </div>
        ))}

        <motion.div
          key={activeDish.id}
          className="absolute inset-0"
          style={{ zIndex: 20 }}
          drag={reduceMotion ? false : true}
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.7}
          onDragEnd={handleDragEnd}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            x: exitDir === "left" ? -500 : exitDir === "right" ? 500 : 0,
            rotate: exitDir === "left" ? -16 : exitDir === "right" ? 16 : 0,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
        >
          <DishCard dish={activeDish} priority />
        </motion.div>
      </div>

      <div className="mt-4 md:mt-5 flex gap-1.5 md:gap-2">
        <button
          type="button"
          onClick={() => {
            setExitDir("left");
            onSkip();
          }}
          className="btn btn-outline flex-1"
          aria-label="Đổi món khác"
        >
          <RotateCcw size={16} strokeWidth={2.2} />
          <span>Đổi</span>
        </button>
        <button
          key={flashKey}
          type="button"
          onClick={handleLike}
          className={`btn btn-soft flex-1 ${flashKey > 0 ? "heart-flash" : ""}`}
          aria-label={isLiked ? "Bỏ thích món này" : "Thích món này"}
          aria-pressed={isLiked}
        >
          <Heart
            size={16}
            strokeWidth={2.2}
            fill={isLiked ? "currentColor" : "none"}
            className={isLiked ? "text-tomato" : ""}
          />
          <span>{isLiked ? "Đã thích" : "Thích"}</span>
        </button>
        <button
          type="button"
          onClick={handleShowQuans}
          className="btn btn-primary flex-1"
          aria-label="Xem quán cho món này"
        >
          <span>Xem quán</span>
          <ArrowDown size={16} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
