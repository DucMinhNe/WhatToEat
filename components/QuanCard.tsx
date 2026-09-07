"use client";

import { ArrowUpRight, MapPin, Star } from "lucide-react";
import { motion } from "framer-motion";
import { googleMapsUrl, isOpen, formatDistance } from "@/lib/utils";
import type { QuanWithDistance } from "@/lib/utils";

interface QuanCardProps {
  quan: QuanWithDistance;
  index: number;
}

export default function QuanCard({ quan, index }: QuanCardProps) {
  const open = isOpen(quan);

  let distanceLabel: string;
  if (typeof quan.distance === "number" && Number.isFinite(quan.distance)) {
    distanceLabel = formatDistance(quan.distance);
  } else {
    distanceLabel = quan.district || quan.city || "";
  }

  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
      className="card p-4 md:p-5 group relative"
    >
      <div className="flex items-start gap-3 md:gap-4">
        <div className="hidden md:flex w-12 h-12 rounded-full bg-bg-soft items-center justify-center shrink-0">
          <span className="text-[1rem] font-semibold text-ink-3">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-[1rem] md:text-[1.05rem] font-semibold text-ink leading-tight truncate">
              <span className="md:hidden text-ink-4 font-medium mr-1.5">
                {String(index + 1).padStart(2, "0")}
              </span>
              {quan.name}
            </h3>
            <span className={`badge ${open ? "badge-open" : "badge-closed"} shrink-0`}>
              <span
                className={`w-1.5 h-1.5 rounded-full ${open ? "bg-success" : "bg-error"} ${
                  open ? "pulse-dot" : ""
                }`}
                aria-hidden
              />
              {open ? "Mở" : "Đóng"}
            </span>
          </div>

          <p className="text-[0.82rem] text-ink-3 truncate mb-2.5 inline-flex items-center gap-1">
            <MapPin size={11} className="text-ink-5 shrink-0" strokeWidth={2.2} />
            <span className="truncate">{quan.address || `${quan.district || ""} ${quan.city || ""}`.trim() || "—"}</span>
          </p>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[0.82rem] text-ink-3 min-w-0">
              <span className="inline-flex items-center gap-1">
                <Star
                  size={13}
                  fill="currentColor"
                  className="text-saffron"
                  strokeWidth={0}
                />
                <span className="text-ink-2 font-semibold">{quan.rating != null ? quan.rating.toFixed(1) : "—"}</span>
              </span>
              {quan.priceRange ? (
                <>
                  <span className="w-1 h-1 rounded-full bg-ink-5 shrink-0" aria-hidden />
                  <span>{quan.priceRange}</span>
                </>
              ) : null}
              {distanceLabel ? (
                <>
                  <span className="w-1 h-1 rounded-full bg-ink-5 shrink-0" aria-hidden />
                  <span className="truncate">{distanceLabel}</span>
                </>
              ) : null}
            </div>

            <a
              href={googleMapsUrl(quan)}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[0.82rem] font-semibold bg-bg-soft text-ink-2 hover:bg-blue hover:text-white transition-all"
              aria-label={`Đường tới ${quan.name}`}
            >
              <span>Đường</span>
              <ArrowUpRight size={13} strokeWidth={2.4} />
            </a>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
