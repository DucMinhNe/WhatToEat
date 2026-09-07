# Vòng quay ăn gì — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cho user shortlist món thích bằng nút ❤️, mở vòng quay random từ shortlist + món nhập tay để cặp đôi/group quyết định ăn gì hôm nay.

**Architecture:** Hook `useFavorites` quản lý state + localStorage + cross-component sync qua `CustomEvent`. Header + SwipeDeck + WheelModal đều gọi hook độc lập, đồng bộ tự động. WheelSpinner dùng SVG + framer-motion (đã có sẵn).

**Tech Stack:** Next.js 16 App Router, React 19, framer-motion 12, Tailwind v4, TypeScript. Không thêm dep mới.

**Test approach:** Repo không có jest/vitest. Verification mỗi task = `npx tsc --noEmit` + `npm run build` + chrome MCP smoke test ở cuối.

---

## File Map

**Tạo mới (6 files):**
- `lib/data/wheel-types.ts` — types `Favorite`, `WheelItem`
- `lib/hooks/useFavorites.ts` — hook state + localStorage + custom event broadcast
- `components/WheelButton.tsx` — button 🎰 variant header + FAB
- `components/WheelSpinner.tsx` — SVG wheel + framer-motion spin
- `components/WheelResult.tsx` — winner display
- `components/WheelModal.tsx` — modal compose tất cả

**Sửa (4 files):**
- `components/SwipeDeck.tsx` — thêm nút ❤️ giữa "Đổi món" và "Xem quán"
- `components/Header.tsx` — thêm `<WheelButton variant="header" />`
- `components/HomeExperience.tsx` — render `<WheelButton variant="fab" />` mobile + `<WheelModal />`, state `isWheelOpen`
- `app/globals.css` — animation heart-flash, modal styles, wheel pointer

---

## Task 1: Types + `useFavorites` hook

**Files:**
- Create: `lib/data/wheel-types.ts`
- Create: `lib/hooks/useFavorites.ts`

- [ ] **Step 1: Tạo `lib/data/wheel-types.ts`**

```ts
export interface Favorite {
  id: string;
  kind: "dish" | "custom";
  label: string;
  addedAt: number;
}

export interface WheelItem {
  id: string;
  kind: "dish" | "custom";
  label: string;
}
```

- [ ] **Step 2: Tạo `lib/hooks/useFavorites.ts`**

```ts
"use client";

import { useCallback, useEffect, useState } from "react";
import type { Favorite } from "@/lib/data/wheel-types";

const KEY = "angiday-favorites";
const VERSION = 1;
const MAX_ITEMS = 30;
const CHANGE_EVENT = "angiday:favorites-changed";

interface Stored {
  v: number;
  items: Favorite[];
}

function load(): Favorite[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Stored;
    if (parsed?.v !== VERSION || !Array.isArray(parsed.items)) return [];
    return parsed.items;
  } catch {
    return [];
  }
}

function persist(items: Favorite[]) {
  if (typeof window === "undefined") return;
  try {
    const payload: Stored = { v: VERSION, items };
    window.localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {
    // Safari private mode, quota — silent fallback, in-memory only
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useEffect(() => {
    setFavorites(load());
    const sync = () => setFavorites(load());
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addDish = useCallback((dish: { id: string; name: string }) => {
    const current = load();
    if (current.some((f) => f.id === dish.id)) return;
    const next: Favorite = {
      id: dish.id,
      kind: "dish",
      label: dish.name,
      addedAt: Date.now(),
    };
    const updated = [...current, next].slice(-MAX_ITEMS);
    persist(updated);
    setFavorites(updated);
  }, []);

  const remove = useCallback((id: string) => {
    const updated = load().filter((f) => f.id !== id);
    persist(updated);
    setFavorites(updated);
  }, []);

  const has = useCallback(
    (id: string) => favorites.some((f) => f.id === id),
    [favorites],
  );

  return { favorites, addDish, remove, has };
}
```

- [ ] **Step 3: Verify TS**

```bash
npx tsc --noEmit 2>&1 | tail -5
```

Expected: 0 error.

- [ ] **Step 4: Commit**

```bash
git add lib/data/wheel-types.ts lib/hooks/useFavorites.ts
git commit -m "feat(wheel): types + useFavorites hook với localStorage sync"
```

---

## Task 2: `WheelButton` component

**Files:**
- Create: `components/WheelButton.tsx`

- [ ] **Step 1: Tạo component**

```tsx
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
```

- [ ] **Step 2: Verify TS + imports**

```bash
npx tsc --noEmit 2>&1 | tail -5
```

Expected: 0 error.

- [ ] **Step 3: Commit**

```bash
git add components/WheelButton.tsx
git commit -m "feat(wheel): WheelButton header + FAB variant"
```

---

## Task 3: ❤️ button trong SwipeDeck

**Files:**
- Modify: `components/SwipeDeck.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Thêm CSS heart-flash animation vào `app/globals.css`**

Sau block `.quan-pulse { ... }` (cuối file), thêm:

```css
/* ─────── ❤️ Heart flash khi like món ─────── */
@keyframes heart-flash {
  0%   { transform: scale(1); }
  35%  { transform: scale(1.25); }
  60%  { transform: scale(0.92); }
  100% { transform: scale(1); }
}
.heart-flash {
  animation: heart-flash 380ms ease-out;
}
```

- [ ] **Step 2: Edit `components/SwipeDeck.tsx`**

Add imports ở đầu file:
```tsx
import { useState } from "react";
import { RotateCcw, ArrowDown, Heart } from "lucide-react";
import { useFavorites } from "@/lib/hooks/useFavorites";
```

(Thay dòng `import { RotateCcw, ArrowDown } from "lucide-react"` hiện có thành dòng mới có thêm Heart. Giữ nguyên các import khác.)

Trong component body, sau `const reduceMotion = useReducedMotion();`, thêm:
```tsx
const { addDish, remove, has } = useFavorites();
const isLiked = has(activeDish.id);
const [flashKey, setFlashKey] = useState(0);

const handleLike = () => {
  if (isLiked) {
    remove(activeDish.id);
  } else {
    addDish({ id: activeDish.id, name: activeDish.name });
  }
  setFlashKey((k) => k + 1);
};
```

Trong JSX button row (hiện tại 2 button "Đổi món" và "Xem quán"), chèn nút ❤️ vào giữa. Thay block:

```jsx
<div className="mt-4 md:mt-5 flex gap-2 md:gap-3">
  <button
    type="button"
    onClick={() => {
      setExitDir("left");
      onSkip();
    }}
    className="btn btn-outline flex-1"
    aria-label="Đổi món khác"
  >
    <RotateCcw size={16} strokeWidth={2.2} />
    <span>Đổi món</span>
  </button>
  <button
    type="button"
    onClick={handleShowQuans}
    className="btn btn-primary flex-1"
    aria-label="Xem quán cho món này"
  >
    <span>Xem quán</span>
    <ArrowDown size={16} strokeWidth={2.2} />
  </button>
</div>
```

Thành:

```jsx
<div className="mt-4 md:mt-5 flex gap-1.5 md:gap-2">
  <button
    type="button"
    onClick={() => {
      setExitDir("left");
      onSkip();
    }}
    className="btn btn-outline flex-1"
    aria-label="Đổi món khác"
  >
    <RotateCcw size={16} strokeWidth={2.2} />
    <span>Đổi</span>
  </button>
  <button
    key={flashKey}
    type="button"
    onClick={handleLike}
    className={`btn btn-soft flex-1 ${flashKey > 0 ? "heart-flash" : ""}`}
    aria-label={isLiked ? "Bỏ thích món này" : "Thích món này"}
    aria-pressed={isLiked}
  >
    <Heart
      size={16}
      strokeWidth={2.2}
      fill={isLiked ? "currentColor" : "none"}
      className={isLiked ? "text-tomato" : ""}
    />
    <span>{isLiked ? "Đã thích" : "Thích"}</span>
  </button>
  <button
    type="button"
    onClick={handleShowQuans}
    className="btn btn-primary flex-1"
    aria-label="Xem quán cho món này"
  >
    <span>Xem quán</span>
    <ArrowDown size={16} strokeWidth={2.2} />
  </button>
</div>
```

(Lưu ý: `key={flashKey}` ép React re-mount button khi flashKey đổi → animation re-trigger.)

- [ ] **Step 3: Verify build**

```bash
npx tsc --noEmit 2>&1 | tail -5
npm run build 2>&1 | tail -10
```

Expected: TS 0 error, build success.

- [ ] **Step 4: Commit**

```bash
git add components/SwipeDeck.tsx app/globals.css
git commit -m "feat(wheel): ❤️ Thích button + heart-flash animation"
```

---

## Task 4: `WheelModal` skeleton (open/close + backdrop + ESC)

**Files:**
- Create: `components/WheelModal.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Thêm CSS modal vào `app/globals.css`**

Cuối file:

```css
/* ─────── Wheel modal ─────── */
.wheel-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(28, 30, 33, 0.55);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.wheel-modal-panel {
  position: fixed;
  z-index: 51;
  background: #fff;
  border-radius: 24px;
  box-shadow: var(--shadow-4);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
@media (min-width: 768px) {
  .wheel-modal-panel {
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
    width: min(520px, 92vw);
    max-height: min(720px, 90vh);
  }
}
@media (max-width: 767px) {
  .wheel-modal-panel {
    inset: auto 0 0 0;
    border-radius: 24px 24px 0 0;
    max-height: 92vh;
  }
}
```

- [ ] **Step 2: Tạo `components/WheelModal.tsx` (skeleton, no functionality yet)**

```tsx
"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface WheelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WheelModal({ isOpen, onClose }: WheelModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      <div className="wheel-modal-backdrop" onClick={onClose} aria-hidden />
      <div
        className="wheel-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheel-modal-title"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 id="wheel-modal-title" className="display text-[1.25rem] text-ink">
            Vòng quay ăn gì?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-full hover:bg-bg-soft text-ink-3"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* Placeholder — Task 5 fills selection + custom input, Task 7 fills spin + result */}
          <p className="text-ink-3 text-sm">Sẽ làm tiếp ở task 5...</p>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 3: Verify TS**

```bash
npx tsc --noEmit 2>&1 | tail -5
```

Expected: 0 error.

- [ ] **Step 4: Commit**

```bash
git add components/WheelModal.tsx app/globals.css
git commit -m "feat(wheel): WheelModal skeleton — backdrop, ESC, ✕ close"
```

---

## Task 5: WheelModal — selection list + custom input

**Files:**
- Modify: `components/WheelModal.tsx`

- [ ] **Step 1: Rewrite `WheelModal.tsx` với selection state**

Replace toàn bộ file:

```tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { X, Plus, Heart } from "lucide-react";
import { useFavorites } from "@/lib/hooks/useFavorites";
import type { WheelItem, Favorite } from "@/lib/data/wheel-types";

interface WheelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function makeCustomId() {
  return `c_${Math.random().toString(36).slice(2, 10)}`;
}

export default function WheelModal({ isOpen, onClose }: WheelModalProps) {
  const { favorites, remove } = useFavorites();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [customs, setCustoms] = useState<Favorite[]>([]);
  const [draft, setDraft] = useState("");

  // Reset state mỗi lần mở modal
  useEffect(() => {
    if (!isOpen) return;
    setSelected(new Set(favorites.map((f) => f.id)));
    setCustoms([]);
    setDraft("");
  }, [isOpen, favorites]);

  // ESC + body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const allItems: Favorite[] = useMemo(
    () => [...favorites, ...customs],
    [favorites, customs],
  );

  const selectedItems: WheelItem[] = useMemo(
    () =>
      allItems
        .filter((f) => selected.has(f.id))
        .map((f) => ({ id: f.id, kind: f.kind, label: f.label })),
    [allItems, selected],
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addCustom = () => {
    const label = draft.trim();
    if (!label) return;
    const dupe = allItems.some(
      (f) => f.label.toLowerCase() === label.toLowerCase(),
    );
    if (dupe) {
      setDraft("");
      return;
    }
    const id = makeCustomId();
    const item: Favorite = {
      id,
      kind: "custom",
      label,
      addedAt: Date.now(),
    };
    setCustoms((prev) => [...prev, item]);
    setSelected((prev) => new Set(prev).add(id));
    setDraft("");
  };

  const removeCustom = (id: string) => {
    setCustoms((prev) => prev.filter((c) => c.id !== id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const removeFavorite = (id: string) => {
    remove(id);
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="wheel-modal-backdrop" onClick={onClose} aria-hidden />
      <div
        className="wheel-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheel-modal-title"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-line shrink-0">
          <h2 id="wheel-modal-title" className="display text-[1.25rem] text-ink">
            Vòng quay ăn gì?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-full hover:bg-bg-soft text-ink-3"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <section className="mb-6">
            <h3 className="eyebrow eyebrow-blue mb-3">
              Món đã thích ({favorites.length})
            </h3>
            {favorites.length === 0 ? (
              <p className="text-ink-3 text-[0.88rem]">
                Chưa thích món nào. Vuốt deck và bấm ❤️, hoặc thêm tay ở dưới.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {favorites.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-bg-warm"
                  >
                    <input
                      type="checkbox"
                      id={`fav-${f.id}`}
                      checked={selected.has(f.id)}
                      onChange={() => toggle(f.id)}
                      className="w-4 h-4 accent-blue cursor-pointer"
                    />
                    <label
                      htmlFor={`fav-${f.id}`}
                      className="flex-1 text-ink-2 text-[0.92rem] cursor-pointer"
                    >
                      {f.label.toLowerCase()}
                    </label>
                    <button
                      type="button"
                      onClick={() => removeFavorite(f.id)}
                      aria-label={`Bỏ ${f.label} khỏi danh sách`}
                      className="text-ink-4 hover:text-tomato"
                    >
                      <Heart size={15} fill="currentColor" strokeWidth={2} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h3 className="eyebrow eyebrow-blue mb-3">Thêm món</h3>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustom();
                  }
                }}
                placeholder="VD: Bún đậu mắm tôm"
                className="flex-1 px-4 py-2.5 rounded-full border border-line text-[0.92rem] text-ink-2 placeholder:text-ink-5 focus:border-blue focus:outline-none"
                maxLength={40}
              />
              <button
                type="button"
                onClick={addCustom}
                disabled={!draft.trim()}
                aria-label="Thêm món vào vòng quay"
                className="btn btn-dark px-4"
              >
                <Plus size={16} strokeWidth={2.4} />
                <span>Thêm</span>
              </button>
            </div>
            {customs.length > 0 && (
              <ul className="flex flex-wrap gap-2 mb-2">
                {customs.map((c) => (
                  <li
                    key={c.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-bg text-blue text-[0.85rem] font-medium"
                  >
                    <input
                      type="checkbox"
                      id={`cus-${c.id}`}
                      checked={selected.has(c.id)}
                      onChange={() => toggle(c.id)}
                      className="w-3.5 h-3.5 accent-blue cursor-pointer"
                    />
                    <label htmlFor={`cus-${c.id}`} className="cursor-pointer">
                      {c.label.toLowerCase()}
                    </label>
                    <button
                      type="button"
                      onClick={() => removeCustom(c.id)}
                      aria-label={`Xoá ${c.label}`}
                      className="text-blue/60 hover:text-blue"
                    >
                      <X size={14} strokeWidth={2.4} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <footer className="px-5 py-4 border-t border-line shrink-0">
          <button
            type="button"
            disabled={selectedItems.length < 2}
            onClick={() => {
              /* Task 7 wire spin */
              alert(
                `Sẽ quay ${selectedItems.length} món: ${selectedItems
                  .map((i) => i.label)
                  .join(", ")}`,
              );
            }}
            className="btn btn-primary btn-xl w-full"
          >
            🎰 QUAY NÀO!
          </button>
          {selectedItems.length < 2 && (
            <p className="text-center text-ink-4 text-[0.82rem] mt-2">
              Cần ít nhất 2 món để quay
            </p>
          )}
        </footer>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verify TS + build**

```bash
npx tsc --noEmit 2>&1 | tail -5
npm run build 2>&1 | tail -10
```

Expected: 0 TS error, build success.

- [ ] **Step 3: Commit**

```bash
git add components/WheelModal.tsx
git commit -m "feat(wheel): WheelModal selection list + custom input + chips"
```

---

## Task 6: `WheelSpinner` component

**Files:**
- Create: `components/WheelSpinner.tsx`

- [ ] **Step 1: Tạo component SVG wheel + spin**

```tsx
"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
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
  const winnerIndexRef = useRef<number>(Math.floor(Math.random() * items.length));

  // finalDegree: spin 4 full + đặt segment winner dưới pointer (12h = 0°)
  const finalDegree = useMemo(() => {
    const idx = winnerIndexRef.current;
    const segmentCenter = idx * segmentDeg + segmentDeg / 2;
    return 360 * 4 + (360 - segmentCenter);
  }, [segmentDeg]);

  // Pick winner index 1 lần khi mount (không re-pick mỗi render)
  useEffect(() => {
    winnerIndexRef.current = Math.floor(Math.random() * items.length);
  }, [items.length]);

  return (
    <div className="flex flex-col items-center py-6">
      <div className="relative" style={{ width: VIEWBOX, height: VIEWBOX, maxWidth: "100%" }}>
        {/* Pointer */}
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
          onAnimationComplete={() => onDone(items[winnerIndexRef.current])}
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
```

- [ ] **Step 2: Verify TS + build**

```bash
npx tsc --noEmit 2>&1 | tail -5
npm run build 2>&1 | tail -8
```

Expected: 0 error, build success.

- [ ] **Step 3: Commit**

```bash
git add components/WheelSpinner.tsx
git commit -m "feat(wheel): WheelSpinner SVG + framer-motion spin 3.5s"
```

---

## Task 7: `WheelResult` + wire spin flow

**Files:**
- Create: `components/WheelResult.tsx`
- Modify: `components/WheelModal.tsx`

- [ ] **Step 1: Tạo `components/WheelResult.tsx`**

```tsx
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
```

- [ ] **Step 2: Update `components/WheelModal.tsx` để wire spin → result**

Add imports ở đầu file:
```tsx
import WheelSpinner from "./WheelSpinner";
import WheelResult from "./WheelResult";
```

Thêm state spin + winner sau các state hiện có:
```tsx
const [spinning, setSpinning] = useState(false);
const [winner, setWinner] = useState<WheelItem | null>(null);

const startSpin = () => {
  setWinner(null);
  setSpinning(true);
};

const handleSpinDone = (w: WheelItem) => {
  setSpinning(false);
  setWinner(w);
};

const resetToSelection = () => {
  setWinner(null);
  setSpinning(false);
};
```

Trong reset useEffect (khi modal open), thêm reset 2 state mới:
```tsx
useEffect(() => {
  if (!isOpen) return;
  setSelected(new Set(favorites.map((f) => f.id)));
  setCustoms([]);
  setDraft("");
  setSpinning(false);
  setWinner(null);
}, [isOpen, favorites]);
```

Trong return, thay block `<div className="flex-1 overflow-y-auto px-5 py-5">...` + `<footer>...` bằng conditional render:

```tsx
<div className="flex-1 overflow-y-auto px-5 py-5">
  {!spinning && !winner && (
    <>
      {/* Section "Món đã thích" — giữ nguyên như Task 5 */}
      <section className="mb-6">
        <h3 className="eyebrow eyebrow-blue mb-3">
          Món đã thích ({favorites.length})
        </h3>
        {favorites.length === 0 ? (
          <p className="text-ink-3 text-[0.88rem]">
            Chưa thích món nào. Vuốt deck và bấm ❤️, hoặc thêm tay ở dưới.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {favorites.map((f) => (
              <li
                key={f.id}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-bg-warm"
              >
                <input
                  type="checkbox"
                  id={`fav-${f.id}`}
                  checked={selected.has(f.id)}
                  onChange={() => toggle(f.id)}
                  className="w-4 h-4 accent-blue cursor-pointer"
                />
                <label
                  htmlFor={`fav-${f.id}`}
                  className="flex-1 text-ink-2 text-[0.92rem] cursor-pointer"
                >
                  {f.label.toLowerCase()}
                </label>
                <button
                  type="button"
                  onClick={() => removeFavorite(f.id)}
                  aria-label={`Bỏ ${f.label} khỏi danh sách`}
                  className="text-ink-4 hover:text-tomato"
                >
                  <Heart size={15} fill="currentColor" strokeWidth={2} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section "Thêm món" — giữ nguyên như Task 5 */}
      <section>
        <h3 className="eyebrow eyebrow-blue mb-3">Thêm món</h3>
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="VD: Bún đậu mắm tôm"
            className="flex-1 px-4 py-2.5 rounded-full border border-line text-[0.92rem] text-ink-2 placeholder:text-ink-5 focus:border-blue focus:outline-none"
            maxLength={40}
          />
          <button
            type="button"
            onClick={addCustom}
            disabled={!draft.trim()}
            aria-label="Thêm món vào vòng quay"
            className="btn btn-dark px-4"
          >
            <Plus size={16} strokeWidth={2.4} />
            <span>Thêm</span>
          </button>
        </div>
        {customs.length > 0 && (
          <ul className="flex flex-wrap gap-2 mb-2">
            {customs.map((c) => (
              <li
                key={c.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-bg text-blue text-[0.85rem] font-medium"
              >
                <input
                  type="checkbox"
                  id={`cus-${c.id}`}
                  checked={selected.has(c.id)}
                  onChange={() => toggle(c.id)}
                  className="w-3.5 h-3.5 accent-blue cursor-pointer"
                />
                <label htmlFor={`cus-${c.id}`} className="cursor-pointer">
                  {c.label.toLowerCase()}
                </label>
                <button
                  type="button"
                  onClick={() => removeCustom(c.id)}
                  aria-label={`Xoá ${c.label}`}
                  className="text-blue/60 hover:text-blue"
                >
                  <X size={14} strokeWidth={2.4} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )}

  {spinning && <WheelSpinner items={selectedItems} onDone={handleSpinDone} />}

  {winner && (
    <WheelResult
      winner={winner}
      onSpinAgain={resetToSelection}
      onClose={onClose}
    />
  )}
</div>

{!spinning && !winner && (
  <footer className="px-5 py-4 border-t border-line shrink-0">
    <button
      type="button"
      disabled={selectedItems.length < 2}
      onClick={startSpin}
      className="btn btn-primary btn-xl w-full"
    >
      🎰 QUAY NÀO!
    </button>
    {selectedItems.length < 2 && (
      <p className="text-center text-ink-4 text-[0.82rem] mt-2">
        Cần ít nhất 2 món để quay
      </p>
    )}
  </footer>
)}
```

(Lưu ý: footer chỉ render khi đang ở selection screen. Trong spin/result mode không có footer riêng.)

- [ ] **Step 3: Verify TS + build**

```bash
npx tsc --noEmit 2>&1 | tail -5
npm run build 2>&1 | tail -8
```

Expected: 0 error, build success.

- [ ] **Step 4: Commit**

```bash
git add components/WheelResult.tsx components/WheelModal.tsx
git commit -m "feat(wheel): WheelResult + wire spin flow trong WheelModal"
```

---

## Task 8: Mount WheelButton vào Header + HomeExperience, mở modal

**Files:**
- Modify: `components/Header.tsx`
- Modify: `components/HomeExperience.tsx`

- [ ] **Step 1: Edit `components/Header.tsx` — thêm WheelButton header variant**

Add import:
```tsx
import WheelButton from "./WheelButton";
import { useFavorites } from "@/lib/hooks/useFavorites";
```

Add HeaderProps:
```tsx
interface HeaderProps {
  location: UserLocation | null;
  onChangeLocation: () => void;
  onOpenWheel: () => void;
}
```

Update destructure + component body:
```tsx
export default function Header({ location, onChangeLocation, onOpenWheel }: HeaderProps) {
  const { favorites } = useFavorites();
  // ...
}
```

Trong JSX, đặt `<WheelButton variant="header" count={favorites.length} onClick={onOpenWheel} />` ngay trước location chip block. Layout sẽ thành:

```jsx
<div className="mx-auto max-w-[1100px] px-5 md:px-10 h-14 md:h-16 flex items-center justify-between gap-3">
  {/* logo Link — giữ nguyên */}
  <Link href="/" ...>
    {/* ... */}
  </Link>

  {/* nav links — giữ nguyên */}
  <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1">
    {/* ... */}
  </nav>

  <div className="flex items-center gap-2 shrink-0">
    <WheelButton
      variant="header"
      count={favorites.length}
      onClick={onOpenWheel}
    />
    {/* location chip block — giữ nguyên */}
    {location ? (
      <button type="button" onClick={onChangeLocation} ...>
        {/* ... */}
      </button>
    ) : (
      <span className="md:hidden eyebrow text-[0.66rem]">Hôm nay ăn gì?</span>
    )}
  </div>
</div>
```

(Wrap WheelButton + location chip trong 1 `<div className="flex items-center gap-2 shrink-0">` để align đúng.)

- [ ] **Step 2: Edit `components/HomeExperience.tsx` — state + render WheelButton FAB + WheelModal**

Add imports:
```tsx
import WheelButton from "@/components/WheelButton";
import WheelModal from "@/components/WheelModal";
import { useFavorites } from "@/lib/hooks/useFavorites";
```

Add state ngay sau `const [highlightTick, setHighlightTick] = useState(0);`:
```tsx
const [isWheelOpen, setIsWheelOpen] = useState(false);
const { favorites } = useFavorites();
```

Pass `onOpenWheel` xuống Header:
```tsx
<Header
  location={location}
  onChangeLocation={clearLocation}
  onOpenWheel={() => setIsWheelOpen(true)}
/>
```

Render WheelButton FAB + WheelModal ở cuối, ngay trước `</div>` đóng wrapper outer:

```tsx
<WheelButton
  variant="fab"
  count={favorites.length}
  onClick={() => setIsWheelOpen(true)}
/>
<WheelModal isOpen={isWheelOpen} onClose={() => setIsWheelOpen(false)} />
```

- [ ] **Step 3: Verify build**

```bash
npx tsc --noEmit 2>&1 | tail -5
npm run build 2>&1 | tail -10
```

Expected: TS 0 error, build success.

- [ ] **Step 4: Commit**

```bash
git add components/Header.tsx components/HomeExperience.tsx
git commit -m "feat(wheel): mount WheelButton (header + FAB) + WheelModal trên home"
```

---

## Task 9: Build + lint sweep + chrome MCP smoke test

- [ ] **Step 1: Lint + TS**

```bash
npm run lint 2>&1 | tail -10
npx tsc --noEmit 2>&1 | tail -5
```

Expected: 0 error, 0 warning mới.

- [ ] **Step 2: Restart prod server**

```bash
pkill -f "next start" 2>/dev/null; sleep 1
rm -rf .next
npm run build > /tmp/build-final.log 2>&1
tail -5 /tmp/build-final.log
npm run start > /tmp/prod-final.log 2>&1 &
sleep 5
curl -s -o /dev/null -w "Status: %{http_code}\n" http://localhost:3000/
```

Expected: 200.

- [ ] **Step 3: Chrome MCP smoke test — like flow**

Tool sequence:
1. `mcp__chrome-devtools__navigate_page` → `http://localhost:3000/`
2. `mcp__chrome-devtools__resize_page` 1280x800
3. `mcp__chrome-devtools__take_snapshot` → find ❤️ button uid
4. `mcp__chrome-devtools__click` on ❤️ button
5. `mcp__chrome-devtools__evaluate_script`:
   ```js
   () => ({
     fav: JSON.parse(localStorage.getItem("angiday-favorites") || "{}"),
     headerBadge: document.querySelector("[aria-label*='Mở vòng quay']")?.textContent
   })
   ```
   Expected: `fav.items.length >= 1`, header button text chứa số.

- [ ] **Step 4: Smoke test — open modal flow**

1. `mcp__chrome-devtools__take_snapshot` → find header 🎰 button uid
2. `mcp__chrome-devtools__click` on 🎰 button
3. `mcp__chrome-devtools__evaluate_script`:
   ```js
   () => ({
     modalOpen: !!document.querySelector("[role='dialog']"),
     favListCount: document.querySelectorAll("li input[type='checkbox']").length
   })
   ```
   Expected: `modalOpen: true`, favListCount ≥ 1.

- [ ] **Step 5: Smoke test — custom input + spin**

1. `mcp__chrome-devtools__take_snapshot` → find input uid + "Thêm" button uid
2. `mcp__chrome-devtools__fill` input với "Bún đậu mắm tôm"
3. `mcp__chrome-devtools__click` "Thêm" button
4. Add 1 món custom nữa "Bánh mì" để có ít nhất 2 items (nếu favorite có sẵn thì 1 custom cũng đủ)
5. `mcp__chrome-devtools__click` "🎰 QUAY NÀO!" button
6. `mcp__chrome-devtools__evaluate_script`:
   ```js
   async () => {
     await new Promise(r => setTimeout(r, 4000));
     const result = document.querySelector("h3");
     return { winner: result?.textContent };
   }
   ```
   Expected: `winner` = 1 trong các món selected.

- [ ] **Step 6: Smoke test — mobile FAB**

1. `mcp__chrome-devtools__resize_page` 412x800 (mobile)
2. `mcp__chrome-devtools__navigate_page` reload
3. `mcp__chrome-devtools__take_snapshot` — confirm FAB button visible ở góc dưới phải
4. Click FAB → modal mở

- [ ] **Step 7: Console check**

```js
mcp__chrome-devtools__list_console_messages
```

Expected: 0 error mới (CSP eval, manifest icon là pre-existing OK).

- [ ] **Step 8: Lighthouse mobile SEO**

```js
mcp__chrome-devtools__lighthouse_audit({ device: "mobile", mode: "navigation" })
```

Expected: SEO ≥ 95 (regression không quá -5 so với baseline 100).

- [ ] **Step 9: Final commit nếu cần fix gì**

Nếu mọi thứ pass → skip step này. Nếu phải fix → commit separately.

---

## Self-review

✅ **Spec coverage:**
- Section 3.1 smooth flow (like → modal → quay) → Tasks 3, 5, 7
- Section 3.2 quick flow (direct modal → custom input → quay) → Tasks 5, 7
- Section 4 component map → Tasks 1-8 1:1
- Section 5.1 useFavorites schema → Task 1
- Section 5.2 WheelButton 2 variants → Task 2, mount Task 8
- Section 5.3 WheelModal structure → Task 4 (skeleton), 5 (selection), 7 (spin+result)
- Section 5.4 WheelSpinner SVG + framer-motion → Task 6
- Section 5.5 WheelResult → Task 7
- Section 5.6 ❤️ button → Task 3
- Section 6 persistence schema v1 → Task 1
- Section 7 edge cases:
  - < 2 selected → button disabled (Task 5, 7)
  - 2 items exact → wheel works (Task 6 — segmentDeg = 360/2 = 180)
  - 20+ items → text truncate 14 chars (Task 6 `truncate` helper)
  - Custom empty / whitespace → addCustom early return (Task 5)
  - Duplicate label case-insensitive → block silent (Task 5 dupe check)
  - Cancel modal during spin → unmount + state reset (Task 5 reset useEffect)
  - localStorage disabled → try/catch persist + in-memory state (Task 1)
  - SSR mismatch → useFavorites mount-only setState (Task 1)
  - `?mon=xxx` từ WheelResult → `<a href>` full nav (Task 7)
- Section 8 acceptance criteria → covered by Task 9 smoke tests
- Section 9 footprint match

✅ **Placeholder scan:** No "TBD" / "implement later" / vague handlers.

✅ **Type consistency:**
- `Favorite` interface: id, kind, label, addedAt — consistent Task 1, 5
- `WheelItem` interface: id, kind, label — consistent Task 1, 5, 6, 7
- Hook API: `addDish(dish)`, `remove(id)`, `has(id)`, `favorites` — consistent Tasks 1, 3, 5, 8
- Custom event name: `angiday:favorites-changed` — only used in hook
- localStorage key: `angiday-favorites` — consistent Task 1, 9 (smoke test)
- Component names: `WheelButton`, `WheelModal`, `WheelSpinner`, `WheelResult` — consistent

✅ **No gaps identified.**
