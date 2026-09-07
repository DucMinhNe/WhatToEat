# Phase 2A Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the slot-machine homepage with a swipe-deck UX backed by real photos, a vibe-chip filter, a typed suggestion engine, and a TikTok embed component — using only 3 demo dishes (mì cay / món Hàn / món Thái) and ~15 quán while keeping `lib/data/*.ts` as the single source of truth.

**Architecture:** Frontend-only Next.js 16 + React 19 + Tailwind 4 + framer-motion. No backend. Schema gains `image`, `tiktokUrl?`, `vibes[]`; loses `weather`. New components: `SwipeDeck`, `DishCard`, `DishImage`, `VibeChips`, `TikTokEmbed`, `DishDetail`. New module: `lib/scoring.ts`. `useDish` rewritten as a deck state machine.

**Tech Stack:** Next.js 16.2.4, React 19.2.4, TypeScript strict, Tailwind 4, framer-motion 12, lucide-react.

**Validation:** No test runner — `npx tsc --noEmit` after each code change for type safety, `npm run build` once at the end for full prod build, manual QA matrix at finish.

**Spec:** `docs/superpowers/specs/2026-04-30-phase2a-design.md`

---

## File Structure

| Path | Action | Responsibility |
|---|---|---|
| `lib/data/types.ts` | Modify | Add `image`, `tiktokUrl?`, `vibes[]`, `Vibe` type. Remove `weather`, `Weather`. |
| `lib/data/dishes.ts` | Rewrite | Only 3 dishes: `mi-cay`, `mon-han`, `mon-thai`. |
| `lib/data/quans.ts` | Rewrite | 15 quán (5 per dish), HCM-only. |
| `lib/utils.ts` | Modify | Strip weather refs; keep distance/parse/getTimeOfDay. |
| `lib/scoring.ts` | Create | `rankDishes(dishes, opts)` pure function. |
| `lib/hooks/useDish.ts` | Rewrite | Deck state: `activeDish`, `deck`, `skip`, `accept`, `randomize`, `history`. Accept `vibes` filter. |
| `lib/hooks/useLocation.ts` | Keep | No change. |
| `app/globals.css` | Modify | New tokens: cream bg, saffron, chili. Add deck/card styles. |
| `app/page.tsx` | Rewrite | Compose VibeChips + SwipeDeck + DishDetail + LocationInput. |
| `app/layout.tsx` | Keep | No change. |
| `next.config.ts` | Keep | No remote images (we self-host). |
| `components/SwipeDeck.tsx` | Create | Gesture + stack of 3 cards. Emits `onSkip/onAccept/onRandom`. |
| `components/DishCard.tsx` | Create | Single card visual: image full-bleed + name overlay + vibes. |
| `components/DishImage.tsx` | Create | `next/image` + emoji fallback on error. |
| `components/VibeChips.tsx` | Create | 5 toggle chips. Controlled. |
| `components/TikTokEmbed.tsx` | Create | Lazy iframe via official embed.js + skeleton + search-link fallback. |
| `components/DishDetail.tsx` | Create | TikTok + QuanList for activeDish. |
| `components/Header.tsx` | Modify | Drop weather slot (none planned anyway), keep logo + location chip. |
| `components/QuanList.tsx` | Modify (light) | Same API, may render inside DishDetail. |
| `components/QuanCard.tsx` | Keep | No change. |
| `components/LocationInput.tsx` | Keep | Render inside DishDetail when no location. |
| `components/Footer.tsx` | Keep | No change. |
| `components/DishHero.tsx` | **Delete** | Replaced by SwipeDeck. |
| `components/ActionButtons.tsx` | **Delete** | Folded into SwipeDeck. |
| `public/dishes/mi-cay.jpg` | Create (manual) | 16:9 food photo. |
| `public/dishes/mon-han.jpg` | Create (manual) | 16:9 food photo. |
| `public/dishes/mon-thai.jpg` | Create (manual) | 16:9 food photo. |
| `public/dishes/CREDITS.md` | Create | Photo source URLs + license note. |

---

## Task 1: Schema update — types, vibes, image, tiktokUrl

**Files:**
- Modify: `lib/data/types.ts` (full rewrite of file body)

- [ ] **Step 1: Replace the file with the new schema**

Path: `lib/data/types.ts`

```ts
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
```

- [ ] **Step 2: Typecheck — expect failures elsewhere referencing old schema**

Run from `angiday.vn/`:
```bash
npx tsc --noEmit
```
Expected: errors in `lib/data/dishes.ts` (uses `weather`), `lib/utils.ts` (imports Weather). These are fixed in next tasks. **Do not commit yet.**

---

## Task 2: Reduce dishes to 3 demo entries

**Files:**
- Rewrite: `lib/data/dishes.ts`

- [ ] **Step 1: Replace the file with 3 dishes**

Path: `lib/data/dishes.ts`

```ts
import type { Dish } from "./types";

export const DISHES: Dish[] = [
  {
    id: "mi-cay",
    name: "MÌ CAY 7 CẤP ĐỘ",
    emoji: "🌶️",
    image: "/dishes/mi-cay.jpg",
    tiktokUrl: undefined,
    vibes: ["cay", "nhau", "nhanh"],
    color: "#E5484D",
    meta: "Trưa/tối · ~80k · Cay xé",
    priceRange: "medium",
    timeOfDay: ["lunch", "dinner"],
    group: "group",
    region: "all",
  },
  {
    id: "mon-han",
    name: "MÓN HÀN BBQ",
    emoji: "🥩",
    image: "/dishes/mon-han.jpg",
    tiktokUrl: undefined,
    vibes: ["sang", "nhau"],
    color: "#A32D2D",
    meta: "Tối · ~250k · Hẹn hò / nhóm",
    priceRange: "premium",
    timeOfDay: ["dinner"],
    group: "group",
    region: "all",
  },
  {
    id: "mon-thai",
    name: "LẨU THÁI TOMYUM",
    emoji: "🍲",
    image: "/dishes/mon-thai.jpg",
    tiktokUrl: undefined,
    vibes: ["cay", "sang", "nhau"],
    color: "#F5A524",
    meta: "Tối · ~200k · Đi nhóm",
    priceRange: "premium",
    timeOfDay: ["dinner"],
    group: "group",
    region: "all",
  },
];

export const DISH_BY_ID: Record<string, Dish> = Object.fromEntries(
  DISHES.map((d) => [d.id, d]),
);
```

- [ ] **Step 2: Typecheck — `dishes.ts` should now type-check**

```bash
npx tsc --noEmit
```
Expected: errors should now only be in `lib/utils.ts` (any leftover Weather imports). Continue to next task.

---

## Task 3: Strip weather refs from `lib/utils.ts`

**Files:**
- Modify: `lib/utils.ts`

- [ ] **Step 1: Remove Weather-related imports and code**

The current `lib/utils.ts` does NOT import Weather, but verify it. If it imports `Weather` from `./data/types`, delete that import. The functions `haversineDistance`, `formatDistance`, `getQuansForDish`, `isOpen`, `googleMapsUrl`, `getTimeOfDay`, `detectCity`, `parseDistrict`, `cn` all stay unchanged.

Open `lib/utils.ts`. Verify the imports section reads only:

```ts
import { QUANS } from "./data/quans";
import type { Quan, UserLocation } from "./data/types";
```

If anything else (`Weather`, `weather` strings) is referenced, remove it. No other changes needed.

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: `quans.ts` may still error if any `weather` string sneaked in. Check the file. (Existing `quans.ts` does not have weather, so likely clean.)

---

## Task 4: Reduce `lib/data/quans.ts` to 15 entries

**Files:**
- Rewrite: `lib/data/quans.ts`

- [ ] **Step 1: Replace with 15 quán covering 3 dishes**

Path: `lib/data/quans.ts`

```ts
import type { Quan } from "./types";

export const QUANS: Quan[] = [
  // ===== MÌ CAY (5) =====
  { id: "q-mc-1", name: "Mì Cay Sasin", dishIds: ["mi-cay"], rating: 4.4, priceRange: "70-100k", district: "Q1", city: "HCM", lat: 10.7770, lng: 106.7000, openHours: { open: 10, close: 22 }, address: "8B Lê Thánh Tôn, Q1" },
  { id: "q-mc-2", name: "Mì Cay 7 Cấp Độ Naga", dishIds: ["mi-cay"], rating: 4.3, priceRange: "65-95k", district: "Q3", city: "HCM", lat: 10.7820, lng: 106.6850, openHours: { open: 10, close: 23 }, address: "245 Nguyễn Đình Chiểu, Q3" },
  { id: "q-mc-3", name: "Mì Cay Seoul", dishIds: ["mi-cay"], rating: 4.5, priceRange: "75-110k", district: "Bình Thạnh", city: "HCM", lat: 10.8016, lng: 106.7080, openHours: { open: 10, close: 22 }, address: "120 Phan Đăng Lưu, Bình Thạnh" },
  { id: "q-mc-4", name: "Mì Cay Susu", dishIds: ["mi-cay"], rating: 4.2, priceRange: "60-90k", district: "Phú Nhuận", city: "HCM", lat: 10.7960, lng: 106.6830, openHours: { open: 10, close: 22 }, address: "33 Phan Xích Long, Phú Nhuận" },
  { id: "q-mc-5", name: "Mì Cay Kim Bap House", dishIds: ["mi-cay"], rating: 4.4, priceRange: "65-95k", district: "Q1", city: "HCM", lat: 10.7720, lng: 106.6970, openHours: { open: 10, close: 23 }, address: "55 Hai Bà Trưng, Q1" },

  // ===== MÓN HÀN BBQ (5) =====
  { id: "q-mh-1", name: "GoGi House", dishIds: ["mon-han"], rating: 4.4, priceRange: "250-400k", district: "Q3", city: "HCM", lat: 10.7820, lng: 106.6890, openHours: { open: 10, close: 22 }, address: "88 Lý Chính Thắng, Q3" },
  { id: "q-mh-2", name: "King BBQ Buffet", dishIds: ["mon-han"], rating: 4.3, priceRange: "300-450k", district: "Q1", city: "HCM", lat: 10.7770, lng: 106.6990, openHours: { open: 10, close: 23 }, address: "172 Lê Thánh Tôn, Q1" },
  { id: "q-mh-3", name: "Seoul Garden", dishIds: ["mon-han"], rating: 4.5, priceRange: "320-480k", district: "Q1", city: "HCM", lat: 10.7745, lng: 106.7010, openHours: { open: 11, close: 22 }, address: "32 Nguyễn Trãi, Q1" },
  { id: "q-mh-4", name: "K-Pub", dishIds: ["mon-han"], rating: 4.2, priceRange: "200-350k", district: "Bình Thạnh", city: "HCM", lat: 10.8050, lng: 106.7080, openHours: { open: 11, close: 23 }, address: "150 Bạch Đằng, Bình Thạnh" },
  { id: "q-mh-5", name: "Meat Plus", dishIds: ["mon-han"], rating: 4.6, priceRange: "350-500k", district: "Q1", city: "HCM", lat: 10.7780, lng: 106.7050, openHours: { open: 11, close: 23 }, address: "4 Nguyễn Thiệp, Q1" },

  // ===== LẨU THÁI TOMYUM (5) =====
  { id: "q-mt-1", name: "Lẩu Thái Tomyum 12", dishIds: ["mon-thai"], rating: 4.5, priceRange: "180-250k", district: "Q1", city: "HCM", lat: 10.7780, lng: 106.7020, openHours: { open: 10, close: 23 }, address: "12 Lê Lai, Q1" },
  { id: "q-mt-2", name: "Coca Suki Thái", dishIds: ["mon-thai"], rating: 4.3, priceRange: "200-300k", district: "Q3", city: "HCM", lat: 10.7830, lng: 106.6890, openHours: { open: 10, close: 22 }, address: "180 Cách Mạng Tháng 8, Q3" },
  { id: "q-mt-3", name: "Tomyum Plus", dishIds: ["mon-thai"], rating: 4.4, priceRange: "220-320k", district: "Phú Nhuận", city: "HCM", lat: 10.7965, lng: 106.6840, openHours: { open: 11, close: 22 }, address: "78 Phan Xích Long, Phú Nhuận" },
  { id: "q-mt-4", name: "Bangkok Street", dishIds: ["mon-thai"], rating: 4.2, priceRange: "180-260k", district: "Q1", city: "HCM", lat: 10.7720, lng: 106.6900, openHours: { open: 10, close: 22 }, address: "26 Lê Thị Riêng, Q1" },
  { id: "q-mt-5", name: "Tom Yum Goong", dishIds: ["mon-thai"], rating: 4.6, priceRange: "240-340k", district: "Bình Thạnh", city: "HCM", lat: 10.8016, lng: 106.7100, openHours: { open: 11, close: 23 }, address: "48 Phan Đăng Lưu, Bình Thạnh" },
];
```

- [ ] **Step 2: Typecheck — should pass cleanly now**

```bash
npx tsc --noEmit
```
Expected: 0 errors.

- [ ] **Step 3: Commit schema + data**

```bash
git add lib/data/types.ts lib/data/dishes.ts lib/data/quans.ts lib/utils.ts
git commit -m "$(cat <<'EOF'
feat(data): reduce to 3 demo dishes, add image/tiktokUrl/vibes

Schema: Dish gains image, tiktokUrl?, vibes[]; removes weather.
Data: 3 demo dishes (mi-cay, mon-han, mon-thai) + 15 HCM quán.
Phase 2A scope per design spec.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: Photo placeholder + credits

**Files:**
- Create: `public/dishes/CREDITS.md`
- Create (manual): `public/dishes/mi-cay.jpg`, `public/dishes/mon-han.jpg`, `public/dishes/mon-thai.jpg`

`DishImage` (Task 8) will fall back to emoji on error, so the app runs even without photos. But for visual fidelity, drop in 3 real 16:9 food photos.

- [ ] **Step 1: Create the directory**

```bash
mkdir -p public/dishes
```

- [ ] **Step 2: Create CREDITS.md**

Path: `public/dishes/CREDITS.md`

```markdown
# Photo Credits

Photos in this directory are sourced from free-to-use stock libraries
(Pexels / Unsplash) under their respective licenses (typically CC0 /
no-attribution-required).

| File | Source URL | License |
|---|---|---|
| mi-cay.jpg | TBD — drop a 16:9 spicy noodle soup photo from pexels.com | CC0 |
| mon-han.jpg | TBD — drop a 16:9 Korean BBQ photo | CC0 |
| mon-thai.jpg | TBD — drop a 16:9 tom yum hotpot photo | CC0 |

**Recommendation:** search keywords on pexels.com or unsplash.com:
- mi-cay → "spicy ramen" / "spicy noodle soup"
- mon-han → "korean bbq grill" / "samgyeopsal"
- mon-thai → "tom yum soup" / "thai hotpot"

Save each as `{dish-id}.jpg` at ~1600×900 (16:9).
```

- [ ] **Step 3: (Manual) Save 3 photos**

User-action: Save 3 16:9 food photos to:
- `public/dishes/mi-cay.jpg`
- `public/dishes/mon-han.jpg`
- `public/dishes/mon-thai.jpg`

If skipped, app still runs (emoji fallback). Skip is fine for dev/testing.

- [ ] **Step 4: Commit credits + any photos placed**

```bash
git add public/dishes/
git commit -m "$(cat <<'EOF'
chore(assets): add /public/dishes scaffold + CREDITS

DishImage component falls back to emoji when files are missing.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: Visual tokens refresh in `globals.css`

**Files:**
- Modify: `app/globals.css`

The existing `globals.css` is Meta-blue / pure-white. Per spec we shift to cream + saffron + chili while keeping blue as secondary. Add deck/card classes.

- [ ] **Step 1: Update `:root` colors and add new tokens**

In `app/globals.css`, find the `:root { ... }` block (line ~8). Replace these lines:

```css
  /* Surfaces */
  --bg: #ffffff;
  --bg-soft: #f1f4f7;
  --bg-warm: #f7f8fa;
  --bg-baby: #e8f3ff;
  --bg-linen: #f2f0e6;
```

with:

```css
  /* Surfaces — warm cream phase 2A */
  --bg: #FFFAF5;
  --bg-soft: #FFF1E0;
  --bg-warm: #FCF3E6;
  --bg-baby: #e8f3ff;
  --bg-linen: #f2f0e6;
```

And after the `--blue-bg: #e8f3ff;` line, add:

```css

  /* Phase 2A accents — saffron + chili */
  --saffron: #F5A524;
  --saffron-deep: #C77E12;
  --saffron-bg: rgba(245, 165, 36, 0.12);
  --chili: #E5484D;
  --chili-deep: #B5191F;
  --chili-bg: rgba(229, 72, 77, 0.12);
```

- [ ] **Step 2: Expose new tokens in `@theme inline`**

Find `@theme inline { ... }` block. After the existing `--color-grape: var(--grape);` line, add:

```css
  --color-saffron: var(--saffron);
  --color-saffron-deep: var(--saffron-deep);
  --color-chili: var(--chili);
  --color-chili-deep: var(--chili-deep);
```

- [ ] **Step 3: Append new component classes at the end of `globals.css`**

Append after the last `}` of `globals.css`:

```css

/* ─────── Phase 2A: deck card ─────── */
.deck-card {
  position: relative;
  border-radius: 28px;
  overflow: hidden;
  background: var(--bg);
  box-shadow:
    0 30px 60px -20px rgba(229, 72, 77, 0.18),
    0 8px 16px -8px rgba(0, 0, 0, 0.12),
    inset 0 0 0 1px rgba(0, 0, 0, 0.04);
  user-select: none;
  -webkit-user-select: none;
  touch-action: pan-y;
  cursor: grab;
}
.deck-card:active {
  cursor: grabbing;
}

.deck-card-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.deck-card-shade {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.78) 0%,
    rgba(0, 0, 0, 0.15) 45%,
    rgba(0, 0, 0, 0) 70%
  );
}

.deck-card-name {
  font-weight: 600;
  letter-spacing: -0.04em;
  line-height: 0.94;
  font-size: clamp(2rem, 7vw, 3rem);
  color: #fff;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
  text-wrap: balance;
}

/* ─────── Vibe chips ─────── */
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.55rem 0.95rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: -0.005em;
  background: var(--bg);
  color: var(--ink-2);
  border: 1px solid var(--line);
  cursor: pointer;
  transition: background 180ms ease, color 180ms ease, border-color 180ms ease, transform 140ms ease;
  -webkit-tap-highlight-color: transparent;
}
.chip:hover { border-color: var(--line-strong); }
.chip:active { transform: scale(0.96); }
.chip[data-active="true"] {
  background: var(--saffron);
  color: #fff;
  border-color: var(--saffron-deep);
}
```

- [ ] **Step 4: Typecheck (CSS doesn't type-check but run for safety)**

```bash
npx tsc --noEmit
```
Expected: 0 errors (no TS changes).

- [ ] **Step 5: Commit**

```bash
git add app/globals.css
git commit -m "$(cat <<'EOF'
style(css): add saffron + chili tokens, deck-card and chip classes

Phase 2A visual refresh: warm cream bg, saffron primary, chili accent.
Old Meta-blue tokens kept for secondary use.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: `lib/scoring.ts` — pure ranking module

**Files:**
- Create: `lib/scoring.ts`

- [ ] **Step 1: Write the file**

Path: `lib/scoring.ts`

```ts
import type { Dish, TimeOfDay, Vibe } from "./data/types";

export interface RankOpts {
  vibes: Vibe[];
  timeOfDay: TimeOfDay;
  history: string[];
}

export function rankDishes(dishes: Dish[], opts: RankOpts): Dish[] {
  const filtered =
    opts.vibes.length === 0
      ? dishes
      : dishes.filter((d) => opts.vibes.some((v) => d.vibes.includes(v)));

  return filtered
    .map((d) => ({ d, score: scoreDish(d, opts) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.d);
}

function scoreDish(d: Dish, opts: RankOpts): number {
  let s = Math.random() * 0.5;
  if (d.timeOfDay.includes(opts.timeOfDay)) s += 2;
  const histIdx = opts.history.indexOf(d.id);
  if (histIdx >= 0) s -= 10 / (histIdx + 1);
  return s;
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add lib/scoring.ts
git commit -m "$(cat <<'EOF'
feat(scoring): add rankDishes pure module

Time-of-day +2, history penalty inverse-recency, jitter for variety.
Same module will rank a 100+ dish list when phase 3 backend lands.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: `DishImage.tsx` — photo with emoji fallback

**Files:**
- Create: `components/DishImage.tsx`

- [ ] **Step 1: Write the component**

Path: `components/DishImage.tsx`

```tsx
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
        className="absolute inset-0 flex items-center justify-center"
        style={{
          background: `linear-gradient(155deg, ${dish.color}22 0%, ${dish.color}55 100%)`,
        }}
        aria-hidden
      >
        <span className="text-[8rem] leading-none select-none">{dish.emoji}</span>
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
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add components/DishImage.tsx
git commit -m "$(cat <<'EOF'
feat(ui): add DishImage with emoji fallback

next/image with onError → renders emoji + colored gradient.
Keeps app rendering when /public/dishes/*.jpg is missing.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: `VibeChips.tsx` — toggleable filter chips

**Files:**
- Create: `components/VibeChips.tsx`

- [ ] **Step 1: Write the component**

Path: `components/VibeChips.tsx`

```tsx
"use client";

import type { Vibe } from "@/lib/data/types";

interface VibeChipsProps {
  selected: Vibe[];
  onChange: (next: Vibe[]) => void;
}

const VIBES: { id: Vibe; label: string; emoji: string }[] = [
  { id: "cay", label: "Cay", emoji: "🌶️" },
  { id: "mat", label: "Mát", emoji: "🧊" },
  { id: "nhanh", label: "Nhanh", emoji: "⚡" },
  { id: "sang", label: "Sang", emoji: "💎" },
  { id: "nhau", label: "Nhậu", emoji: "🍻" },
];

export default function VibeChips({ selected, onChange }: VibeChipsProps) {
  const toggle = (v: Vibe) => {
    onChange(
      selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v],
    );
  };

  return (
    <div
      className="flex gap-2 flex-wrap px-5 md:px-0"
      role="group"
      aria-label="Lọc theo vibe"
    >
      {VIBES.map((v) => {
        const active = selected.includes(v.id);
        return (
          <button
            key={v.id}
            type="button"
            className="chip"
            data-active={active}
            aria-pressed={active}
            onClick={() => toggle(v.id)}
          >
            <span aria-hidden>{v.emoji}</span>
            <span>{v.label}</span>
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add components/VibeChips.tsx
git commit -m "$(cat <<'EOF'
feat(ui): add VibeChips filter component

5 toggle chips: cay, mát, nhanh, sang, nhậu. Controlled.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: `TikTokEmbed.tsx` — lazy iframe + fallback

**Files:**
- Create: `components/TikTokEmbed.tsx`

- [ ] **Step 1: Write the component**

Path: `components/TikTokEmbed.tsx`

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";

interface TikTokEmbedProps {
  url: string | undefined;
  searchQuery: string;
}

const SCRIPT_SRC = "https://www.tiktok.com/embed.js";

function parseVideoId(url: string): string | null {
  const m = url.match(/\/video\/(\d+)/);
  return m ? m[1] : null;
}

function ensureScript() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
  const s = document.createElement("script");
  s.src = SCRIPT_SRC;
  s.async = true;
  document.body.appendChild(s);
}

export default function TikTokEmbed({ url, searchQuery }: TikTokEmbedProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const videoId = url ? parseVideoId(url) : null;

  useEffect(() => {
    if (!ref.current || !videoId) return;
    const el = ref.current;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setVisible(true);
            obs.disconnect();
            break;
          }
        }
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [videoId]);

  useEffect(() => {
    if (!visible) return;
    ensureScript();
    const t = window.setTimeout(() => setTimedOut(true), 6000);
    return () => window.clearTimeout(t);
  }, [visible]);

  if (!videoId) {
    const q = encodeURIComponent(searchQuery);
    return (
      <a
        href={`https://www.tiktok.com/search?q=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-soft w-full md:w-auto"
      >
        <span aria-hidden>🎵</span>
        <span>Xem trên TikTok</span>
        <ExternalLink size={14} strokeWidth={2.2} />
      </a>
    );
  }

  return (
    <div ref={ref} className="w-full max-w-[420px] mx-auto md:mx-0">
      {!visible && (
        <div
          className="rounded-2xl bg-bg-soft animate-pulse"
          style={{ aspectRatio: "9 / 16" }}
          aria-label="Đang tải TikTok"
        />
      )}
      {visible && !timedOut && (
        <blockquote
          className="tiktok-embed"
          cite={url}
          data-video-id={videoId}
          style={{ maxWidth: 420, minWidth: 280 }}
        >
          <section />
        </blockquote>
      )}
      {visible && timedOut && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-soft w-full"
        >
          <span>TikTok không tải được — mở app</span>
          <ExternalLink size={14} strokeWidth={2.2} />
        </a>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add components/TikTokEmbed.tsx
git commit -m "$(cat <<'EOF'
feat(ui): add TikTokEmbed lazy component

IntersectionObserver loads embed.js only when visible.
6s timeout fallback. Search-link fallback when URL absent.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 11: `useDish` rewrite — deck state machine

**Files:**
- Rewrite: `lib/hooks/useDish.ts`

- [ ] **Step 1: Replace the hook**

Path: `lib/hooks/useDish.ts`

```ts
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DISHES } from "../data/dishes";
import { getTimeOfDay } from "../utils";
import { rankDishes } from "../scoring";
import type { Dish, Vibe } from "../data/types";

const HISTORY_LIMIT = 7;

export interface UseDishOptions {
  vibes: Vibe[];
}

export function useDish({ vibes }: UseDishOptions) {
  const [history, setHistory] = useState<string[]>([]);
  const [hasMounted, setHasMounted] = useState(false);
  const [reshuffleSeed, setReshuffleSeed] = useState(0);
  const acceptListenersRef = useRef<Array<() => void>>([]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const ranked = useMemo<Dish[]>(() => {
    if (!hasMounted) return DISHES;
    return rankDishes(DISHES, {
      vibes,
      timeOfDay: getTimeOfDay(),
      history,
    });
    // reshuffleSeed forces re-rank for randomize()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMounted, vibes, history, reshuffleSeed]);

  const activeDish: Dish = ranked[0] ?? DISHES[0];
  const deck: Dish[] = ranked.slice(1, 3);

  const skip = useCallback(() => {
    setHistory((prev) => [activeDish.id, ...prev].slice(0, HISTORY_LIMIT));
  }, [activeDish.id]);

  const randomize = useCallback(() => {
    setHistory((prev) => [activeDish.id, ...prev].slice(0, HISTORY_LIMIT));
    setReshuffleSeed((n) => n + 1);
  }, [activeDish.id]);

  const onAccept = useCallback((cb: () => void) => {
    acceptListenersRef.current.push(cb);
    return () => {
      acceptListenersRef.current = acceptListenersRef.current.filter(
        (x) => x !== cb,
      );
    };
  }, []);

  const accept = useCallback(() => {
    for (const cb of acceptListenersRef.current) cb();
  }, []);

  return {
    activeDish,
    deck,
    skip,
    accept,
    randomize,
    onAccept,
    history,
    hasMounted,
    isEmpty: ranked.length === 0,
  };
}
```

- [ ] **Step 2: Typecheck (expected to fail — DO NOT COMMIT YET)**

```bash
npx tsc --noEmit
```
Expected: errors in OLD `app/page.tsx` (uses removed `currentDish`, `nextDish`, `randomDish`). The hook AND its consumers must commit together — see Task 15. Skip the commit for this task.

> **Note:** Tasks 12, 13, 14 below (DishCard / SwipeDeck / DishDetail) are pure-new files and DO compile fine — they have their own commits. Only Task 11 stays uncommitted until Task 15 lands the page rewrite.

---

## Task 12: `DishCard.tsx` — card visual

**Files:**
- Create: `components/DishCard.tsx`

- [ ] **Step 1: Write the component**

Path: `components/DishCard.tsx`

```tsx
"use client";

import DishImage from "./DishImage";
import type { Dish } from "@/lib/data/types";

interface DishCardProps {
  dish: Dish;
  priority?: boolean;
}

const VIBE_LABEL: Record<string, { label: string; emoji: string }> = {
  cay: { label: "Cay", emoji: "🌶️" },
  mat: { label: "Mát", emoji: "🧊" },
  nhanh: { label: "Nhanh", emoji: "⚡" },
  sang: { label: "Sang", emoji: "💎" },
  nhau: { label: "Nhậu", emoji: "🍻" },
};

export default function DishCard({ dish, priority }: DishCardProps) {
  return (
    <div className="deck-card w-full" style={{ aspectRatio: "3 / 4" }}>
      <DishImage dish={dish} priority={priority} />
      <div className="deck-card-shade" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {dish.vibes.map((v) => {
            const meta = VIBE_LABEL[v];
            if (!meta) return null;
            return (
              <span
                key={v}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[0.72rem] font-semibold bg-white/85 text-ink-2 backdrop-blur-sm"
              >
                <span aria-hidden>{meta.emoji}</span>
                {meta.label}
              </span>
            );
          })}
        </div>
        <h2 className="deck-card-name">{dish.name.toLowerCase()}</h2>
        <p className="mt-2 text-[0.85rem] text-white/85">{dish.meta}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 new errors (page.tsx still red — fixed Task 15).

- [ ] **Step 3: Commit**

```bash
git add components/DishCard.tsx
git commit -m "$(cat <<'EOF'
feat(ui): add DishCard visual

3:4 ratio image full-bleed, vibe pills + dish name overlay.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 13: `SwipeDeck.tsx` — gesture + stack

**Files:**
- Create: `components/SwipeDeck.tsx`

- [ ] **Step 1: Write the component**

Path: `components/SwipeDeck.tsx`

```tsx
"use client";

import { motion, type PanInfo, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Check, RotateCcw, Dices } from "lucide-react";
import DishCard from "./DishCard";
import type { Dish } from "@/lib/data/types";

interface SwipeDeckProps {
  activeDish: Dish;
  deck: Dish[];
  onSkip: () => void;
  onAccept: () => void;
  onRandom: () => void;
}

const SWIPE_THRESHOLD = 90;

export default function SwipeDeck({
  activeDish,
  deck,
  onSkip,
  onAccept,
  onRandom,
}: SwipeDeckProps) {
  const reduceMotion = useReducedMotion();
  const [exitDir, setExitDir] = useState<"left" | "right" | "up" | null>(null);

  useEffect(() => {
    setExitDir(null);
  }, [activeDish.id]);

  const handleDragEnd = (_e: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (offset.x < -SWIPE_THRESHOLD || velocity.x < -700) {
      setExitDir("left");
      onSkip();
      return;
    }
    if (offset.x > SWIPE_THRESHOLD || velocity.x > 700) {
      setExitDir("right");
      onAccept();
      return;
    }
    if (offset.y < -SWIPE_THRESHOLD || velocity.y < -700) {
      setExitDir("up");
      onRandom();
      return;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.matches("input, textarea")) return;
      if (e.key === "ArrowLeft") {
        setExitDir("left");
        onSkip();
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        setExitDir("right");
        onAccept();
      } else if (e.key === "ArrowUp") {
        setExitDir("up");
        onRandom();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip, onAccept, onRandom]);

  return (
    <div className="px-5 md:px-0 py-6">
      <div
        className="relative mx-auto"
        style={{ maxWidth: 420, height: "calc(min(78vw, 560px))" }}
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
          whileTap={{ scale: 0.99 }}
        >
          <button
            type="button"
            onClick={() => {
              setExitDir("right");
              onAccept();
            }}
            className="block w-full h-full text-left"
            aria-label={`Ăn ${activeDish.name}`}
          >
            <DishCard dish={activeDish} priority />
          </button>
        </motion.div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 md:gap-3 items-center justify-center">
        <button
          type="button"
          onClick={() => {
            setExitDir("left");
            onSkip();
          }}
          className="btn btn-outline flex-1 md:flex-none md:px-6"
          aria-label="Đổi món khác"
        >
          <RotateCcw size={16} strokeWidth={2.2} />
          <span>Đổi</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setExitDir("up");
            onRandom();
          }}
          className="btn btn-soft flex-1 md:flex-none md:px-6"
          aria-label="Random một món"
        >
          <Dices size={16} strokeWidth={2.2} />
          <span>Random</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setExitDir("right");
            onAccept();
          }}
          className="btn flex-1 md:flex-none md:px-7"
          style={{
            background: "var(--saffron)",
            color: "#fff",
            boxShadow:
              "0 1px 2px 0 rgba(245,165,36,0.25), 0 8px 18px -8px rgba(245,165,36,0.5)",
          }}
          aria-label={`Ăn ${activeDish.name}`}
        >
          <Check size={17} strokeWidth={2.6} />
          <span>Ăn cái này</span>
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 new errors (page.tsx still red — Task 15).

- [ ] **Step 3: Commit**

```bash
git add components/SwipeDeck.tsx
git commit -m "$(cat <<'EOF'
feat(ui): add SwipeDeck — gesture + stack + buttons

drag x → skip/accept; drag up → random; tap card → accept.
Keyboard: arrows + Enter. Respects prefers-reduced-motion.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 14: `DishDetail.tsx` — TikTok + QuanList for activeDish

**Files:**
- Create: `components/DishDetail.tsx`

- [ ] **Step 1: Write the component**

Path: `components/DishDetail.tsx`

```tsx
"use client";

import { forwardRef } from "react";
import TikTokEmbed from "./TikTokEmbed";
import QuanList from "./QuanList";
import LocationInput from "./LocationInput";
import type { Dish, UserLocation } from "@/lib/data/types";

interface DishDetailProps {
  dish: Dish;
  location: UserLocation | null;
  onSubmitAddress: (a: string) => boolean;
  onRequestGPS: () => void;
  locError: string | null;
  locRequesting: boolean;
}

const DishDetail = forwardRef<HTMLElement, DishDetailProps>(function DishDetail(
  {
    dish,
    location,
    onSubmitAddress,
    onRequestGPS,
    locError,
    locRequesting,
  },
  ref,
) {
  return (
    <section
      ref={ref}
      id="dish-detail"
      className="pt-8 md:pt-12"
      aria-labelledby="dish-detail-heading"
    >
      <h2 id="dish-detail-heading" className="sr-only">
        Chi tiết: {dish.name}
      </h2>

      <div className="px-5 md:px-0 mb-8 md:mb-10 flex justify-center">
        <TikTokEmbed url={dish.tiktokUrl} searchQuery={dish.name} />
      </div>

      {!location ? (
        <div className="md:grid md:grid-cols-[minmax(0,400px)_minmax(0,1fr)] md:gap-10 md:items-start">
          <div className="md:sticky md:top-24">
            <LocationInput
              onSubmit={onSubmitAddress}
              onRequestGPS={onRequestGPS}
              error={locError}
              requesting={locRequesting}
            />
          </div>
          <div>
            <QuanList
              dishId={dish.id}
              dishName={dish.name}
              location={null}
              title="Vài quán nổi tiếng"
              subtitle="Có địa chỉ rồi sẽ sắp xếp theo gần nhất"
              fadeOut
            />
          </div>
        </div>
      ) : (
        <QuanList
          dishId={dish.id}
          dishName={dish.name}
          location={location}
          title={
            location.type === "gps" ? "Quán gần bạn nhất" : "Quán cùng khu"
          }
          subtitle={
            location.type === "gps"
              ? "Tính theo khoảng cách thật"
              : location.district
                ? `Lọc theo ${location.district}`
                : undefined
          }
        />
      )}
    </section>
  );
});

export default DishDetail;
```

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 new errors (page.tsx still red — fixed Task 15).

- [ ] **Step 3: Commit**

```bash
git add components/DishDetail.tsx
git commit -m "$(cat <<'EOF'
feat(ui): add DishDetail — TikTok + QuanList per active dish

Always-rendered panel below SwipeDeck. forwardRef so page can
smooth-scroll into view on accept().

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 15: `app/page.tsx` rewrite + delete old components

**Files:**
- Rewrite: `app/page.tsx`
- Delete: `components/DishHero.tsx`
- Delete: `components/ActionButtons.tsx`

- [ ] **Step 1: Rewrite `app/page.tsx`**

Path: `app/page.tsx`

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import SwipeDeck from "@/components/SwipeDeck";
import VibeChips from "@/components/VibeChips";
import DishDetail from "@/components/DishDetail";
import Footer from "@/components/Footer";
import { useDish } from "@/lib/hooks/useDish";
import { useLocation } from "@/lib/hooks/useLocation";
import type { Vibe } from "@/lib/data/types";

export default function HomePage() {
  const [vibes, setVibes] = useState<Vibe[]>([]);
  const detailRef = useRef<HTMLElement | null>(null);

  const {
    activeDish,
    deck,
    skip,
    accept,
    randomize,
    onAccept,
    hasMounted,
  } = useDish({ vibes });

  const {
    location,
    setManualAddress,
    requestGPS,
    clearLocation,
    error: locError,
    requesting,
  } = useLocation();

  useEffect(() => {
    return onAccept(() => {
      detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [onAccept]);

  return (
    <div className="bg-bg min-h-dvh flex flex-col">
      <Header location={location} onChangeLocation={clearLocation} />

      <main className="flex-1 mx-auto w-full max-w-[1100px] md:px-10">
        <div className="pt-6 md:pt-10 pb-2">
          <VibeChips selected={vibes} onChange={setVibes} />
        </div>

        {hasMounted ? (
          <SwipeDeck
            activeDish={activeDish}
            deck={deck}
            onSkip={skip}
            onAccept={accept}
            onRandom={randomize}
          />
        ) : (
          <div
            className="px-5 md:px-0 py-6"
            aria-label="Đang tải"
          >
            <div
              className="mx-auto rounded-[28px] bg-bg-soft animate-pulse"
              style={{ maxWidth: 420, height: "calc(min(78vw, 560px))" }}
            />
          </div>
        )}

        <div className="px-5 md:px-0 mb-2 md:mb-4">
          <hr className="rule" />
        </div>

        <DishDetail
          ref={detailRef}
          dish={activeDish}
          location={location}
          onSubmitAddress={setManualAddress}
          onRequestGPS={requestGPS}
          locError={locError}
          locRequesting={requesting}
        />
      </main>

      <Footer dishName={activeDish.name} />
    </div>
  );
}
```

- [ ] **Step 2: Delete old components**

```bash
rm components/DishHero.tsx components/ActionButtons.tsx
```

- [ ] **Step 3: Typecheck**

```bash
npx tsc --noEmit
```
Expected: 0 errors.

- [ ] **Step 4: Run dev server briefly to verify mount**

```bash
npm run dev
```

Expected: server starts on `http://localhost:3000`. Open it: 3 vibe chips + skeleton, then swipe deck appears with `mì cay` (or one of 3 dishes), buttons render. Stop with Ctrl-C after confirming no console errors.

- [ ] **Step 5: Commit (bundles useDish from Task 11)**

```bash
git add app/page.tsx lib/hooks/useDish.ts
git rm components/DishHero.tsx components/ActionButtons.tsx
git commit -m "$(cat <<'EOF'
feat(page): swipe deck homepage; rewrite useDish; remove old hero

useDish returns deck state (activeDish + 2 next). page.tsx composes
VibeChips → SwipeDeck → DishDetail. accept callback wires to
smooth-scroll DishDetail into view. Removes obsolete DishHero and
ActionButtons.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Task 16: Final build + manual QA

- [ ] **Step 1: Production build**

```bash
npm run build
```
Expected: build succeeds with 0 errors and 0 warnings related to our code. (Lint warnings about Next/React versions can be ignored unless from our files.)

- [ ] **Step 2: Manual QA matrix**

Run dev server: `npm run dev`. Test on `http://localhost:3000`:

| Check | Pass criteria |
|---|---|
| Initial mount | Skeleton flashes briefly, then deck shows 1 of 3 dishes |
| Vibe chip toggle | Tap "Cay" → only mì cay or món thái shown (both have `cay`); tap again to clear |
| Swipe ← (mobile / Chrome devtools touch) | Card flies left, next dish loads |
| Swipe → | Card flies right, page smooth-scrolls down to DishDetail |
| Swipe ↑ | Card flies up, deck reshuffles |
| Tap card | Same as Swipe → |
| "Đổi" button | Same as Swipe ← |
| "Random" button | Same as Swipe ↑ |
| "Ăn cái này" button | Same as Swipe → |
| Keyboard arrows | ← skip, → accept, ↑ random, Enter accept |
| Image fallback | Temp-rename `public/dishes/mi-cay.jpg` → `_mi-cay.jpg`. Reload. Active card with mì cay should show 🌶️ + colored gradient. Restore filename. |
| TikTok fallback | All `tiktokUrl` are undefined → DishDetail shows "Xem trên TikTok" button linking to `tiktok.com/search?q=MÌ%20CAY...`. Click opens new tab. |
| Location input | Type "Q1" → submit. QuanList re-renders title "Quán cùng khu". Click location chip in header → clears. |
| GPS | Click "Dùng vị trí hiện tại" — browser prompts. (Browser-dependent; just verify no JS error.) |
| Reduced motion | macOS: System Settings → Accessibility → Display → Reduce Motion. Reload page. Card no longer drag-able; buttons still work. |
| Quán count | After picking a vibe like "Sang", verify món thái + món hàn show their 5 quán each (look correct). |

- [ ] **Step 3: Commit a final marker (optional)**

If any small fix was needed during QA, commit it. Otherwise skip.

```bash
# only if changes
git add .
git commit -m "$(cat <<'EOF'
chore: phase 2A QA fixes

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Done

Phase 2A is complete when:
- All 16 tasks committed (or 15 + a no-op QA pass)
- `npm run build` clean
- Manual QA matrix above all green
- 3 demo dishes visible, swipe gestures work mobile + desktop, fallbacks render gracefully

**Next phase (3): backend + crawler that fills `tiktokUrl` for all dishes; data expansion to 100+ dishes / 250+ quán.** Per spec section 13.
