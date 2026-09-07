"use client";

import { RotateCcw } from "lucide-react";
import type { WheelItem } from "@/lib/data/wheel-types";

interface WheelResultProps {
  winner: WheelItem;
  onSpinAgain: () => void;
  onClose: () => void;
}

export default function WheelResult({ winner, onSpinAgain, onClose }: WheelResultProps) {
  return (
    <div className="py-8 px-2 text-center">
      <p className="eyebrow eyebrow-blue mb-3">HÔM NAY ĂN</p>
      <h3
        className="display text-ink leading-tight"
        style={{ fontSize: "clamp(2.4rem, 9vw, 3.6rem)" }}
      >
        {winner.label.toLowerCase()}
      </h3>
      <p className="text-[1.5rem] mt-4">🎉🎉🎉</p>

      <div className="mt-8 flex flex-col gap-2.5">
        {winner.kind === "dish" && (
          <a
            href={`/?mon=${winner.id}`}
            className="btn btn-primary btn-xl w-full"
            onClick={onClose}
          >
            🍜 Xem quán cho {winner.label.toLowerCase()}
          </a>
        )}
        <button
          type="button"
          onClick={onSpinAgain}
          className="btn btn-outline w-full"
        >
          <RotateCcw size={16} strokeWidth={2.2} />
          <span>Quay lại</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="btn btn-ghost w-full"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
