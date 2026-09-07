export type PriceRange = "cheap" | "medium" | "premium";
export type TimeOfDay = "morning" | "lunch" | "snack" | "dinner";
export type GroupKind = "solo" | "couple" | "group" | "any";
export type Region = "bac" | "trung" | "nam" | "all";
export type City = "HCM" | "HN" | "DN";
export type Vibe = "cay" | "mat" | "nhanh" | "sang" | "nhau";

export interface Dish {
  id: string;
  name: string;
  emoji: string;
  image: string;
  tiktokUrl?: string;
  vibes: Vibe[];
  color: string;
  meta: string;
  priceRange: PriceRange;
  timeOfDay: TimeOfDay[];
  group: GroupKind;
  region: Region;
}

export interface Quan {
  id: string;
  name: string;
  dishIds: string[];
  rating: number;
  priceRange: string;
  district: string;
  city: City;
  lat: number;
  lng: number;
  openHours: { open: number; close: number };
  address: string;
}

export interface UserLocation {
  type: "gps" | "manual";
  address?: string;
  lat?: number;
  lng?: number;
  district?: string;
  city?: string;
}
