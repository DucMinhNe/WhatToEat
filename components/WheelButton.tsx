"use client";

import { Sparkles } from "lucide-react";

interface WheelButtonProps {
  variant: "header" | "fab";
  count: number;
  onClick: () => void;
}

export default function WheelButton({ variant, count, onClick }: WheelButtonProps) {
  if (variant === "header") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Mở vòng quay ăn gì${count ? ` (${count} món)` : ""}`}
        className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-bg text-blue font-semibold text-[0.85rem] hover:bg-blue hover:text-white transition-colors shrink-0 relative"
      >
        <Sparkles size={15} strokeWidth={2.4} />
        <span>Vòng quay</span>
        {count > 0 && (
          <span className="ml-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-tomato text-white text-[0.7rem] font-bold leading-none">
            {count}
          </span>
        )}
      </button>
    );
  }

  // FAB (mobile)
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Mở vòng quay ăn gì${count ? ` (${count} món)` : ""}`}
      className="md:hidden fixed z-30 bottom-5 right-5 w-14 h-14 rounded-full bg-blue text-white shadow-lg hover:bg-blue-hover transition-colors flex items-center justify-center"
      style={{ boxShadow: "0 8px 24px -4px rgba(0, 100, 224, 0.45), 0 4px 8px 0 rgba(0, 0, 0, 0.1)" }}
    >
      <Sparkles size={22} strokeWidth={2.2} />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-tomato text-white text-[0.72rem] font-bold leading-none border-2 border-white">
          {count}
        </span>
      )}
    </button>
  );
}
