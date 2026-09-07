import { QUANS } from "./data/quans";
import type { Quan, UserLocation } from "./data/types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Haversine — khoảng cách 2 toạ độ (km). */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  if (km < 10) return `${km.toFixed(1)}km`;
  return `${Math.round(km)}km`;
}

export type QuanWithDistance = Quan & { distance?: number };

/** Lấy tối đa 5 quán cho 1 món, ưu tiên gần nếu có GPS. */
export function getQuansForDish(
  dishId: string,
  location: UserLocation | null,
  limit = 5,
): QuanWithDistance[] {
  const pool = QUANS.filter((q) => q.dishIds.includes(dishId));

  if (location?.type === "gps" && location.lat != null && location.lng != null) {
    const lat = location.lat;
    const lng = location.lng;
    return pool
      .map((q) => ({ ...q, distance: haversineDistance(lat, lng, q.lat, q.lng) }))
      .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
      .slice(0, limit);
  }

  if (location?.type === "manual" && location.district) {
    const matched = pool.filter((q) => q.district === location.district);
    if (matched.length > 0) return matched.slice(0, limit);
  }

  // fallback: sort theo rating cao nhất
  return [...pool].sort((a, b) => b.rating - a.rating).slice(0, limit);
}

export function isOpen(quan: Quan, now: Date = new Date()): boolean {
  if (!quan.openHours || quan.openHours.open == null || quan.openHours.close == null) {
    return true;
  }
  // Evaluate against Vietnam local time so the result is deterministic whether
  // this runs during SSR (Vercel runs in UTC) or on the client — otherwise the
  // open/closed badge is computed in two different timezones and mismatches on
  // hydration.
  const hour = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(now),
  );
  const { open } = quan.openHours;
  // `close` may be > 23 in the data to mean "past midnight" (e.g. 27 = 3am next
  // day). Normalize and handle the overnight case where the window wraps.
  const close = quan.openHours.close % 24;
  return close > open ? hour >= open && hour < close : hour >= open || hour < close;
}

export function googleMapsUrl(quan: Quan): string {
  const q = encodeURIComponent(`${quan.name} ${quan.address}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

/** Heuristic detect city from lat/lng. Đủ dùng cho HCM/HN. */
export function detectCity(lat: number, lng: number): string {
  if (lat > 20 && lng > 105) return "HN";
  if (lat > 15 && lat < 17) return "DN";
  return "HCM";
}

/** Try to parse district from a free-form address string. */
export function parseDistrict(address: string): string | undefined {
  // Strip Vietnamese diacritics first so the accented form ("Quận", "Phú Nhuận")
  // and its plain-ASCII form ("Quan", "Phu Nhuan") both fall into the same branch.
  // toUpperCase() alone keeps the dotted-below "Ậ" in "QUẬN", which a plain [ÂA]
  // char class never matched.
  const upper = address
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  // Numbered districts 1..12. Accept "Quận 7" / "Quan 7" / "Q7" / "Q 7" and return
  // the canonical accented form stored in the quan data ("Quận N") — otherwise the
  // `q.district === location.district` check in getQuansForDish never matches.
  const qMatch = upper.match(/Q(?:UAN)?\s*(\d{1,2})/);
  if (qMatch) {
    const n = Number(qMatch[1]);
    if (n >= 1 && n <= 12) return `Quận ${n}`;
  }
  if (upper.includes("BINH THANH")) return "Bình Thạnh";
  if (upper.includes("PHU NHUAN")) return "Phú Nhuận";
  if (upper.includes("HOAN KIEM")) return "Hoàn Kiếm";
  return undefined;
}
