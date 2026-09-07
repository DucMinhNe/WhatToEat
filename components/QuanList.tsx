"use client";

import { useEffect, useMemo, useState } from "react";
import { getQuansForDish } from "@/lib/utils";
import QuanCard from "./QuanCard";
import type { UserLocation } from "@/lib/data/types";

interface QuanListProps {
  dishId: string;
  dishName: string;
  location: UserLocation | null;
  title: string;
  subtitle?: string;
  fadeOut?: boolean;
  highlightTick?: number;
}

export default function QuanList({
  dishId,
  dishName,
  location,
  title,
  subtitle,
  fadeOut,
  highlightTick,
}: QuanListProps) {
  const quans = useMemo(() => getQuansForDish(dishId, location, 6), [dishId, location]);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (!highlightTick) return;
    // Transient animation: parent tick → flash class 1.1s → auto-clear.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 1100);
    return () => clearTimeout(t);
  }, [highlightTick]);

  if (quans.length === 0) {
    return (
      <section className="px-5 md:px-0 pb-12" id="quan-list">
        <div className="card-flat p-8 text-center">
          <p className="text-ink-3 text-[0.95rem]">
            Tụi mình chưa kịp đi thử quán{" "}
            <span className="font-semibold text-ink-2">{dishName.toLowerCase()}</span>{" "}
            nào. Vuốt qua món khác xem sao nhé!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`px-5 md:px-0 pb-14 transition-opacity duration-500 ${fadeOut ? "opacity-80" : "opacity-100"} ${pulse ? "quan-pulse" : ""}`}
      id="quan-list"
    >
      <div className="flex items-end justify-between mb-5 md:mb-7 gap-4">
        <div className="min-w-0">
          <span className="eyebrow eyebrow-blue mb-2 inline-block">Quán</span>
          <h2 className="display text-[1.5rem] md:text-[2rem] text-ink leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[0.86rem] md:text-[0.95rem] text-ink-3 mt-1.5">
              {subtitle}
            </p>
          )}
        </div>
        <span className="eyebrow shrink-0 hidden md:inline-flex">
          {quans.length} chỗ
        </span>
      </div>

      <ul className="flex flex-col gap-3">
        {quans.map((q, i) => (
          <QuanCard key={q.id} quan={q} index={i} />
        ))}
      </ul>
    </section>
  );
}
