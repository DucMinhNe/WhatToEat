"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import type { WheelItem } from "@/lib/data/wheel-types";

interface WheelSpinnerProps {
  items: WheelItem[];
  onDone: (winner: WheelItem) => void;
}

const SEGMENT_COLORS = ["#0064E0", "#FB724B", "#9360F7", "#31A24C", "#F7B928", "#E5484D"];
const RADIUS = 140;
const CENTER = 150;
const VIEWBOX = 300;

function polarToCartesian(angleDeg: number, r: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: CENTER + r * Math.cos(rad), y: CENTER + r * Math.sin(rad) };
}

function arcPath(startAngle: number, endAngle: number) {
  const start = polarToCartesian(endAngle, RADIUS);
  const end = polarToCartesian(startAngle, RADIUS);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  return [
    `M ${CENTER} ${CENTER}`,
    `L ${start.x} ${start.y}`,
    `A ${RADIUS} ${RADIUS} 0 ${largeArc} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function truncate(s: string, max = 14) {
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

export default function WheelSpinner({ items, onDone }: WheelSpinnerProps) {
  const segmentDeg = 360 / items.length;
  // Pick winner index 1 lần khi mount — parent unmount/remount spinner mỗi lần spin
  // (vì spinning state toggles), nên winner luôn fresh per spin.
  const [winnerIndex] = useState(() => Math.floor(Math.random() * items.length));

  const finalDegree = useMemo(() => {
    const segmentCenter = winnerIndex * segmentDeg + segmentDeg / 2;
    return 360 * 4 + (360 - segmentCenter);
  }, [segmentDeg, winnerIndex]);

  return (
    <div className="flex flex-col items-center py-6">
      <div className="relative" style={{ width: VIEWBOX, height: VIEWBOX, maxWidth: "100%" }}>
        <svg
          width="32"
          height="22"
          viewBox="0 0 32 22"
          className="absolute left-1/2 -translate-x-1/2 -top-1 z-10"
          aria-hidden
        >
          <path d="M16 22 L0 0 H32 Z" fill="#1c1e21" />
        </svg>

        <motion.svg
          viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
          className="w-full h-full"
          role="img"
          aria-label="Vòng quay đang xoay"
          initial={{ rotate: 0 }}
          animate={{ rotate: finalDegree }}
          transition={{ duration: 3.5, ease: [0.17, 0.67, 0.21, 0.99] }}
          onAnimationComplete={() => onDone(items[winnerIndex])}
        >
          {items.map((item, i) => {
            const startAngle = i * segmentDeg;
            const endAngle = (i + 1) * segmentDeg;
            const midAngle = startAngle + segmentDeg / 2;
            const textPos = polarToCartesian(midAngle, RADIUS * 0.62);
            const color = SEGMENT_COLORS[i % SEGMENT_COLORS.length];
            return (
              <g key={item.id}>
                <path d={arcPath(startAngle, endAngle)} fill={color} />
                <text
                  x={textPos.x}
                  y={textPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#fff"
                  fontSize="13"
                  fontWeight="700"
                  transform={`rotate(${midAngle} ${textPos.x} ${textPos.y})`}
                  style={{ pointerEvents: "none" }}
                >
                  {truncate(item.label.toLowerCase())}
                </text>
              </g>
            );
          })}
          <circle cx={CENTER} cy={CENTER} r="28" fill="#fff" />
          <circle cx={CENTER} cy={CENTER} r="6" fill="#1c1e21" />
        </motion.svg>
      </div>
      <p className="mt-5 text-ink-3 text-[0.88rem]">Đang quay...</p>
    </div>
  );
}
