"use client";

import Link from "next/link";
import { MapPin, X, Trophy } from "lucide-react";
import type { UserLocation } from "@/lib/data/types";
import WheelButton from "./WheelButton";
import { useFavorites } from "@/lib/hooks/useFavorites";

interface HeaderProps {
  location: UserLocation | null;
  onChangeLocation: () => void;
  onOpenWheel: () => void;
  onOpenVoting: () => void;
}

const NAV_LINKS = [
  { href: "/", label: "Hôm nay ăn gì" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
  { href: "/lien-he", label: "Liên hệ" },
  { href: "/chinh-sach", label: "Chính sách" },
];

function locationLabel(loc: UserLocation): string {
  if (loc.type === "gps") return loc.city ? `${loc.city} · GPS` : "Vị trí GPS";
  if (loc.address) {
    return loc.address.length > 26 ? loc.address.slice(0, 24) + "…" : loc.address;
  }
  if (loc.district) return loc.district;
  return "Đã có vị trí";
}

export default function Header({ location, onChangeLocation, onOpenWheel, onOpenVoting }: HeaderProps) {
  const { favorites } = useFavorites();
  return (
    <header className="sticky top-0 z-20 nav-glass">
      <div className="mx-auto max-w-[1100px] px-5 md:px-10 h-14 md:h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 select-none shrink-0" aria-label="angiday — về trang chủ">
          <span className="relative inline-flex items-center justify-center h-7 w-7 md:h-8 md:w-8 rounded-[8px] bg-blue text-white" aria-hidden>
            <span className="text-[1.05rem] md:text-[1.15rem] font-extrabold leading-none tracking-[-0.06em]">a</span>
            <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-yellow-400" />
          </span>
          <span
            className="text-[1.15rem] md:text-[1.25rem] tracking-[-0.04em] text-ink"
            style={{ fontWeight: 700 }}
          >
            angiday
          </span>
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 rounded-full text-[0.88rem] font-medium text-ink-3 hover:text-ink hover:bg-bg-soft transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenVoting}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold shadow-xs hover:shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
            title="Where Are We Eating? — Bầu chọn quán ăn nhóm (Borda Count)"
          >
            <Trophy size={14} className="text-yellow-300 shrink-0" />
            <span className="hidden sm:inline">Bầu chọn nhóm</span>
            <span className="sm:hidden">Vote</span>
          </button>

          <WheelButton
            variant="header"
            count={favorites.length}
            onClick={onOpenWheel}
          />
          {location ? (
            <button
              type="button"
              onClick={onChangeLocation}
              className="badge badge-loc group hover:bg-blue hover:text-white transition-colors shrink-0"
              aria-label="Đổi vị trí"
            >
              <MapPin size={13} strokeWidth={2.4} className="shrink-0" />
              <span className="truncate max-w-[160px] md:max-w-[200px]">{locationLabel(location)}</span>
              <X
                size={12}
                strokeWidth={2.6}
                className="opacity-60 group-hover:opacity-100 shrink-0"
              />
            </button>
          ) : (
            <span className="md:hidden eyebrow text-[0.66rem]">Hôm nay ăn gì?</span>
          )}
        </div>
      </div>
    </header>
  );
}
