# Phase 2A — Visual + Smart Suggest

**Date:** 2026-04-30
**Status:** Draft, pending user review
**Owner:** Khoa (khoanguyen@whammytech.com)

---

## 1. Background

Phase 1 đã ship một bộ khung: slot machine emoji, 50 món, ~50 quán hardcoded, location qua GPS/manual, danh sách quán theo món. Hoạt động ổn nhưng:

- **Emoji không bán được món** — Gen Z lướt cần thấy ảnh thật
- **Slot machine UX** chỉ random 1 chiều, không có "vibe" hay friction nhẹ
- **Logic gợi ý** chỉ filter theo time-of-day → quá đơn giản
- **Chưa có touch point với TikTok** — kênh chính của Gen Z với food

Phase 2A là **cải tiến trải nghiệm + chuẩn bị infra cho data crawler phase 3**, KHÔNG phải mở rộng data.

## 2. Goals & Non-Goals

### Goals

1. Thay slot machine bằng **swipe deck** (mobile-first, Tinder-for-food)
2. **Ảnh thật** thay emoji (emoji giữ làm fallback nếu image fail load)
3. **Suggestion engine** module hoá: time + vibe chips + history no-repeat
4. **Vibe chips** UI: cay 🌶️ / mát 🧊 / nhanh ⚡ / sang 💎 / nhậu 🍻
5. **TikTokEmbed component** — lazy iframe, ready cho phase 3 crawler fill `tiktokUrl`
6. **UI refresh** vibe Gen Z VN: ảnh full-bleed, typo poster-style, accent saffron + đỏ ớt
7. **Data demo gọn**: chỉ 3 món (mì cay / món Hàn / món Thái), ~15 quán

### Non-Goals (defer)

- ❌ Mở rộng data thêm — giữ minimal 3 món, phase 3 backend crawler sẽ fill
- ❌ Backend / Supabase / API routes — vẫn `lib/data/*.ts` local
- ❌ Trang `/quan` browse, `/mon` catalog
- ❌ Save / share / accounts / TikTok carousel
- ❌ Weather API integration
- ❌ Filter UI cho region / price / group (data có nhưng không expose)

## 3. Architecture

### File structure (diff)

```
app/
  page.tsx                    [REWRITE] swipe deck flow
  globals.css                 [REFRESH] new tokens (saffron, đỏ ớt, gradients)

components/
  Header.tsx                  [light update] logo + location chip only
  DishHero.tsx                [DELETE]
  ActionButtons.tsx           [DELETE] folded into SwipeDeck
  SwipeDeck.tsx               [NEW] gesture + stack
  DishCard.tsx                [NEW] photo + name + meta + vibes
  DishImage.tsx               [NEW] next/image + emoji fallback
  VibeChips.tsx               [NEW] toggle filter chips
  TikTokEmbed.tsx             [NEW] lazy iframe + skeleton + fallback
  DishDetail.tsx              [NEW] expanded view khi tap card
  QuanList.tsx                [light tweak] fits inside DishDetail
  QuanCard.tsx                [light tweak]
  LocationInput.tsx           [keep]
  Footer.tsx                  [keep]

lib/
  data/
    types.ts                  [UPDATE] +image, +tiktokUrl?, +vibes; -weather
    dishes.ts                 [REWRITE] only 3 dishes
    quans.ts                  [REWRITE] only ~15 quán cho 3 món
  hooks/
    useDish.ts                [REWRITE] deck state + scoring
    useLocation.ts            [keep]
  utils.ts                    [light tweak] strip weather logic
  scoring.ts                  [NEW] rankDishes(dishes, opts)

public/
  dishes/
    mi-cay.jpg                [NEW] curated từ Unsplash/Pexels (CC0)
    mon-han.jpg               [NEW]
    mon-thai.jpg              [NEW]
```

### Component tree

```
<HomePage>
├── <Header location />
├── <main>
│   ├── <VibeChips selected onChange />
│   ├── <SwipeDeck activeDish deck onAccept onSkip onRandom>
│   │   └── <DishCard dish>          ← stack 3 visible (active + 2 background)
│   │       └── <DishImage />
│   ├── <DishDetail dish={activeDish}>   ← always rendered, content swaps with activeDish
│   │   ├── <TikTokEmbed url={dish.tiktokUrl} />   ← lazy via IntersectionObserver
│   │   └── <QuanList dishId location />
│   └── <LocationInput />            ← khi chưa có location, render trong DishDetail panel
└── <Footer />
```

### Data flow

```
useLocation()        → existing
useDish({ vibes })   → { activeDish, deck, skip, accept, expand, history }
       ↓
       scoring.rankDishes(DISHES, { vibes, timeOfDay, history })
```

`useDish` exposes:
- `activeDish: Dish` — top of deck
- `deck: Dish[]` — next 2 cards (preview rendered behind)
- `skip()` — pop activeDish, push to history, advance
- `accept()` — emit event for page to smooth-scroll to `<DishDetail>` (no deck change)
- `randomize()` — reshuffle deck respecting history (used by Random gesture/button)
- `history: string[]` — last 7 dish ids

**Note:** No `expand()` — `<DishDetail>` is **always rendered** below the deck for `activeDish`. As activeDish changes (skip/randomize), DishDetail's content swaps in place. Accept just scrolls user attention down to it.

## 4. Schema

```ts
// lib/data/types.ts

export type PriceRange = "cheap" | "medium" | "premium";
export type TimeOfDay = "morning" | "lunch" | "snack" | "dinner";
export type GroupKind = "solo" | "couple" | "group" | "any";
export type Region = "bac" | "trung" | "nam" | "all";
export type Vibe = "cay" | "mat" | "nhanh" | "sang" | "nhau";

export interface Dish {
  id: string;
  name: string;
  emoji: string;          // fallback khi image lỗi
  image: string;          // path "/dishes/mi-cay.jpg"
  tiktokUrl?: string;     // optional, phase 3 crawler fill
  vibes: Vibe[];          // ≥1 vibe
  color: string;          // accent cho card
  meta: string;           // "Tối · ~80k · Cay xé"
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
```

**Removed:** `Weather`, `weather` field on Dish.

## 5. Suggestion engine — `scoring.ts`

```ts
export interface RankOpts {
  vibes: Vibe[];           // [] = no filter
  timeOfDay: TimeOfDay;
  history: string[];       // most recent first
}

export function rankDishes(dishes: Dish[], opts: RankOpts): Dish[] {
  return dishes
    .filter(d => opts.vibes.length === 0 || opts.vibes.some(v => d.vibes.includes(v)))
    .map(d => ({ d, score: scoreDish(d, opts) }))
    .sort((a, b) => b.score - a.score)
    .map(x => x.d);
}

function scoreDish(d: Dish, opts: RankOpts): number {
  let s = Math.random() * 0.5;                                // small jitter for variety
  if (d.timeOfDay.includes(opts.timeOfDay)) s += 2;
  const histIdx = opts.history.indexOf(d.id);
  if (histIdx >= 0) s -= 10 / (histIdx + 1);                  // recent = bigger penalty
  return s;
}
```

**Behavior with 3 dishes:** deck reshuffles every 3 swipes. History prevents back-to-back repeats. When phase 3 crawler fills 100+ dishes, same module ranks them — no UI change.

## 6. UX — Swipe Deck

### Gestures (mobile)

| Gesture | Effect |
|---|---|
| Swipe ← | `skip()` → next card in deck |
| Swipe → | `accept()` → smooth-scroll page to `<DishDetail>` panel below deck |
| Tap card | Same as Swipe → (accept) |
| Swipe ↑ | `randomize()` → reshuffle deck |

### Desktop equivalent

3 buttons below deck: **Đổi món** ← / **Ăn cái này** → / **Random** ↑. Card hover slight lift.

### Stack visual

3 cards visible: active (front, 100% scale, full opacity) + behind1 (96% scale, 70% opacity) + behind2 (92% scale, 40% opacity). Spring physics on swipe (framer-motion `motion.div` with `drag="x"`, `dragConstraints`, `dragElastic`).

### States

| State | Render |
|---|---|
| Initial mount | Skeleton card (shimmer 800ms) until `hasMounted` |
| No vibe selected | All dishes in deck |
| Vibe selected, deck empty | Empty card "Hết món với vibe này — bỏ filter để thử thêm" + reset chips button |
| Image fail load | DishImage falls back to emoji + colored bg from `dish.color` |
| TikTok URL missing | DishDetail shows "Xem trên TikTok →" link to search instead of embed |
| TikTok iframe fail | Skeleton then "TikTok không tải được — mở app TikTok →" |

### Accessibility

- Swipe deck buttons must be primary interaction path (gestures supplement, không replace)
- Keyboard: `←` skip, `→` accept, `↑` random, `Enter` expand
- `aria-live="polite"` on active dish name
- Reduce motion: respect `prefers-reduced-motion` → swap drag for fade

## 7. Visual direction

### Tokens (globals.css)

- **Background:** `--bg: #FFFAF5` (cream warm), `--bg-soft: #FFF1E0`
- **Accent primary:** `--saffron: #F5A524` (chip selected, accept button)
- **Accent secondary:** `--chili: #E5484D` (cay vibe, hot tag)
- **Ink:** unchanged (#1A1A1A scale)
- **Blue:** giữ làm secondary (link, distance), giảm prominence vs phase 1

### Typography

- Display font: tăng weight cho dish name, tracking -0.05em, có thể `text-shadow` mờ vàng để đè lên ảnh
- Card name overlays image at bottom với gradient `linear-gradient(to top, rgba(0,0,0,0.7), transparent 50%)`

### Photo style

- 16:9 aspect ratio, object-fit cover
- Curated: ảnh từ trên xuống (top-down) hoặc close-up steam → vibe "tasty + dramatic"
- 3 ảnh ban đầu lấy từ Unsplash/Pexels (CC0), self-host trong `/public/dishes/`
- next/image với `priority` chỉ trên active card, lazy cho deck behind

## 8. TikTokEmbed component

```tsx
<TikTokEmbed url={dish.tiktokUrl} />
```

Behavior:
1. Render `<div ref={ref}>` placeholder với skeleton
2. IntersectionObserver: khi visible 50% → load TikTok script `<script async src="https://www.tiktok.com/embed.js" />` (chỉ 1 lần, dedupe)
3. Render `<blockquote class="tiktok-embed" cite={url} data-video-id={parseId(url)}>` — TikTok script auto-replaces với iframe
4. Timeout 5s không load → fallback "Mở TikTok →" link
5. URL invalid format → return null silently

Tradeoff: TikTok embed JS ~250KB. Acceptable vì chỉ load on-demand khi user expand DishDetail.

## 9. Data plan

### Dishes (3)

```ts
{
  id: "mi-cay",
  name: "MÌ CAY 7 CẤP ĐỘ",
  emoji: "🌶️",
  image: "/dishes/mi-cay.jpg",
  tiktokUrl: "<curated 1 video>",
  vibes: ["cay", "nhau", "nhanh"],
  meta: "Trưa/tối · ~80k · Cay xé",
  priceRange: "medium",
  timeOfDay: ["lunch", "dinner"],
  group: "group",
  region: "all",
  color: "#E5484D",
}
{
  id: "mon-han",
  name: "MÓN HÀN BBQ",
  emoji: "🥩",
  image: "/dishes/mon-han.jpg",
  tiktokUrl: "<curated 1 video>",
  vibes: ["sang", "nhau"],
  meta: "Tối · ~250k · Hẹn hò / nhóm",
  priceRange: "premium",
  timeOfDay: ["dinner"],
  group: "group",
  region: "all",
  color: "#A32D2D",
}
{
  id: "mon-thai",
  name: "LẨU THÁI TOMYUM",
  emoji: "🍲",
  image: "/dishes/mon-thai.jpg",
  tiktokUrl: "<curated 1 video>",
  vibes: ["cay", "sang", "nhau"],
  meta: "Tối · ~200k · Đi nhóm",
  priceRange: "premium",
  timeOfDay: ["dinner"],
  group: "group",
  region: "all",
  color: "#F5A524",
}
```

### Quán (~15, all HCM)

5 mì cay quán + 5 BBQ Hàn quán + 5 Thai/Lẩu quán. Lat/lng spread Q1/Q3/Bình Thạnh/Phú Nhuận. Ratings 4.2-4.7. Thực ra dùng quán có thật (Hutong, GoGi, K-Pub, Seoul Garden, Tomyum 12, etc.).

## 10. Testing approach

Phase 1 không có test harness. Phase 2A vẫn không add Jest/Vitest infra (out of scope). Validation = manual:

- Local `npm run dev` test trên Chrome desktop + iPhone Safari (responsive devtools)
- Test matrix:
  - Swipe trái/phải/lên trên mobile (touch)
  - Click 3 buttons trên desktop
  - Vibe chip toggle → deck filter
  - Image fail → emoji fallback (test bằng cách rename file tạm)
  - TikTok URL missing → search fallback
  - Reduced motion preference → no drag animation
- Build `npm run build` phải pass — TypeScript strict, no warnings

Type safety = primary correctness check. Keep `lib/data/*.ts` typed → schema breakage caught at compile.

## 11. Implementation order (high-level)

Detailed step-by-step plan trong `writing-plans` skill output. High-level:

1. Schema update (`types.ts`) + reduce data (`dishes.ts`, `quans.ts`)
2. Photo curation + place into `/public/dishes/`
3. Visual tokens refresh (`globals.css`)
4. New components: `DishImage`, `VibeChips`, `TikTokEmbed`, `DishCard`
5. Core: `SwipeDeck` + `useDish` rewrite + `scoring.ts`
6. Page rewrite (`page.tsx`) + `DishDetail`
7. Header light update, delete `DishHero` + `ActionButtons`
8. Manual QA matrix above

Order minimizes broken intermediate states: schema first, components second, then wiring.

## 12. Risks & open items

- **Photo licensing:** Unsplash/Pexels are CC0 but credit appreciated. Add `/public/dishes/CREDITS.md` listing source URLs.
- **TikTok embed regulations:** TikTok embed is allowed by their ToS. Cookies set by their script — privacy notice may be needed if EU users. For VN-only audience, low risk for now.
- **Mobile touch event conflicts:** Swipe gesture on card vs scroll page. SwipeDeck must claim only horizontal drag (`drag="x"`), allow vertical scroll passthrough.
- **Reshuffle with 3 dishes feels mechanical:** acceptable for demo; will feel natural once phase 3 expands data.

## 13. Out of scope — phase 3 future

- Backend (Supabase / Vercel KV / Postgres)
- Crawler that fills `tiktokUrl` per dish from search
- 100+ dishes, 250+ quán
- Saved favorites, share card
- User accounts, login
- Multi-city (HN/DN data)
- Filter expansion (region, price, group)
