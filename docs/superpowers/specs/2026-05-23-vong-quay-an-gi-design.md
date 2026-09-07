# Design — Vòng quay ăn gì (Wheel of Food)

**Ngày:** 2026-05-23
**Tác giả:** Đức Minh (Claude assist)
**Status:** Draft — chờ duyệt

---

## 1. Mục tiêu

Cho phép user (đặc biệt couple/group) **shortlist món thích** trong lúc vuốt deck, rồi mở **vòng quay random** để quyết định ăn gì hôm nay. Cho phép nhập thêm món tự do để quay cùng (vd: món bạn bè đề xuất, hoặc món chưa có trong DISHES).

## 2. Non-goals

- KHÔNG sync shortlist giữa nhiều thiết bị (localStorage only, không cần backend).
- KHÔNG social share kết quả ra Facebook/Twitter (có thể làm sau, không trong scope này).
- KHÔNG ép user phải shortlist trước khi quay (bấm 🎰 lúc nào cũng được, modal cho nhập tay).

## 3. Flow chính

### 3.1 Smooth flow — vuốt deck → like → quay

1. User vuốt deck, thấy món "Phở bò" → bấm **❤️ Thích** (nút mới ở row dưới deck).
2. Heart flash animation. Badge của 🎰 button update lên `🎰 1`.
3. User vuốt tiếp, thích thêm "Ramen", "Cơm tấm" → badge `🎰 3`.
4. User bấm 🎰 → mở Modal:
   - Section "Món đã thích" — 3 món tick sẵn ☑
   - Section "Thêm món" — input rỗng
   - Button "QUAY NÀO!" lớn ở bottom
5. Bấm Quay → wheel spin 3-4 vòng → dừng ở 1 món → show kết quả.

### 3.2 Quick flow — bấm 🎰 thẳng

1. Shortlist rỗng. User vào homepage, bấm thẳng 🎰 button.
2. Modal mở:
   - Section "Món đã thích" — placeholder "Chưa thích món nào, thêm bằng tay nhé"
   - Section "Thêm món" — focus input sẵn
3. User gõ "Bún đậu mắm tôm" → Add. Gõ tiếp "Bánh mì" → Add. List hiện 2 món custom.
4. Bấm Quay → wheel spin → kết quả.

## 4. Component & file map

**Tạo mới (4 files):**
- `lib/hooks/useFavorites.ts` — state shortlist + localStorage sync, expose `{ favorites, add, remove, clear, has }`
- `lib/data/wheel-types.ts` — type `WheelItem = { kind: "dish" | "custom", id: string, label: string }`
- `components/WheelButton.tsx` — button 🎰 + badge số. Variant header (desktop) + FAB (mobile). Mở modal.
- `components/WheelModal.tsx` — modal Vòng quay. Bên trong render `WheelSpinner` khi đang quay.

**Sửa (4 files):**
- `components/Header.tsx` — thêm `<WheelButton variant="header" />` bên cạnh location chip (md+ visible)
- `components/SwipeDeck.tsx` — thêm nút **❤️ Thích** giữa "Đổi món" và "Xem quán"
- `components/HomeExperience.tsx` — render `<WheelButton variant="fab" />` cho mobile + `<WheelModal />` ở cuối
- `app/globals.css` — animation heart flash + wheel spin support classes nếu cần

## 5. Chi tiết component

### 5.1 `useFavorites` hook

```ts
interface Favorite {
  id: string;         // dish id (nếu kind=dish) hoặc nanoid (nếu kind=custom)
  kind: "dish" | "custom";
  label: string;      // tên hiển thị (vd "PHỞ BÒ" hoặc "Bún đậu mắm tôm")
  addedAt: number;    // timestamp
}

const KEY = "angiday-favorites";
// Schema version 1. Nếu sau này đổi structure, bump version key.

function useFavorites() {
  // useState load từ localStorage on mount (client-only — SSR initial = [])
  // expose: favorites, addDish(dish), addCustom(label), remove(id), clear(), has(id)
  // Mỗi mutation → setState + persist localStorage
}
```

### 5.2 `WheelButton`

```tsx
interface WheelButtonProps {
  variant: "header" | "fab";
  count: number;
  onClick: () => void;
}
```

- **variant="header"**: pill button, icon 🎰 + text "Vòng quay" + count badge nếu >0. CSS class `hidden md:inline-flex` (chỉ desktop).
- **variant="fab"**: floating round button (56px), fixed bottom-5 right-5, z-30, icon 🎰 + count badge top-right. CSS class `md:hidden` (chỉ mobile).
- Cả 2 variant: bấm → `onClick()` (mở modal).

### 5.3 `WheelModal`

Structure:
```tsx
<div role="dialog" aria-modal className="fixed inset-0 z-50 ...">
  <div className="modal-backdrop" onClick={onClose} />
  <div className="modal-content">
    <header>Vòng quay ăn gì? <button>✕</button></header>

    {!spinning && (
      <>
        <section className="favorites-list">
          <h3>Món đã thích ({favorites.length})</h3>
          {favorites.map(f =>
            <label><input type="checkbox" checked={selected.has(f.id)} onChange={...} />{f.label}</label>
          )}
        </section>

        <section className="custom-input">
          <h3>Thêm món</h3>
          <input value={customDraft} onChange={...} onKeyDown={Enter=add} />
          <button onClick={add}>+ Thêm</button>
          {customs.map(c =>
            <span className="chip">{c.label} <button onClick={remove}>✕</button></span>
          )}
        </section>

        <button className="btn-xl btn-primary" disabled={totalItems<2} onClick={spin}>
          🎰 QUAY NÀO!
        </button>
        {totalItems < 2 && <p>Cần ít nhất 2 món để quay</p>}
      </>
    )}

    {spinning && <WheelSpinner items={selectedItems} onDone={setWinner} />}

    {winner && <WheelResult winner={winner} onAgain={resetSpin} onClose={onClose} />}
  </div>
</div>
```

**State**:
```ts
const [selected, setSelected] = useState<Set<string>>(new Set(favorites.map(f=>f.id)));
const [customs, setCustoms] = useState<Favorite[]>([]);
const [customDraft, setCustomDraft] = useState("");
const [spinning, setSpinning] = useState(false);
const [winner, setWinner] = useState<WheelItem | null>(null);
```

Customs nhập trong modal **KHÔNG tự lưu vào localStorage** — chỉ dùng cho lần quay này (avoid spam localStorage với typos). Nếu user muốn keep, có thể thêm button "💾 Lưu vào shortlist" sau (không trong scope).

### 5.4 `WheelSpinner`

Render SVG wheel + framer-motion animation:

```tsx
interface Props {
  items: WheelItem[];
  onDone: (winner: WheelItem) => void;
}
```

- SVG circle 280×280, chia N segment (N = items.length), mỗi segment text label + màu xen kẽ (Meta blue / tomato / grape rotate)
- Pointer hình tam giác cố định ở top (12h position)
- Animation: rotate wheel từ 0 → finalDegree, sử dụng `framer-motion` với `transition: { type: "tween", duration: 3.5, ease: [0.17, 0.67, 0.21, 0.99] }` (bezier slow-end)
- finalDegree = `360 * 4 + (360 - winnerIndex * segmentDegree - segmentDegree/2)` (4 full spins + land on winner's segment center under pointer)
- Pick winner index TRƯỚC spin: `Math.floor(Math.random() * items.length)` → tính finalDegree → animate → onAnimationComplete fire `onDone(items[winnerIndex])`
- A11y: `role="img"` aria-label "Vòng quay đang xoay..." → sau onDone update aria-live region với winner

### 5.5 `WheelResult`

```tsx
<div className="result-card">
  <p className="eyebrow">HÔM NAY ĂN</p>
  <h2 className="display text-5xl">{winner.label}</h2>
  <p>🎉🎉🎉</p>
  <div className="flex gap-3 mt-6">
    <button onClick={onAgain}>↻ Quay lại</button>
    {winner.kind === "dish" && (
      <a href={`/?mon=${winner.id}`}>🍜 Xem quán</a>
    )}
    <button onClick={onClose}>Đóng</button>
  </div>
</div>
```

- Custom dish (kind=custom): chỉ có "Quay lại" + "Đóng" (không có Xem quán vì không có Maps data).
- Dish trong DISHES (kind=dish): có "Xem quán" → navigate `/?mon=<id>` → đóng modal + seed deck.

### 5.6 ❤️ button trong SwipeDeck

Row button hiện tại: `[Đổi món] [Xem quán]` → thay thành 3 nút:

```jsx
<button className="btn btn-outline">⟲ Đổi</button>
<button className="btn btn-soft" onClick={handleLike}>
  {isLiked ? "❤️" : "🤍"}
</button>
<button className="btn btn-primary">Xem quán →</button>
```

- `isLiked` = `favorites.has(activeDish.id)`
- `handleLike` → toggle (add nếu chưa có, remove nếu có)
- Khi add: flash animation đỏ ở button (CSS keyframe scale+pulse 400ms)
- 3 nút chia đều `flex-1`, gap nhỏ hơn (gap-1.5)

## 6. Persistence schema

`localStorage['angiday-favorites']`:
```json
{
  "v": 1,
  "items": [
    { "id": "pho-bo", "kind": "dish", "label": "PHỞ BÒ", "addedAt": 1716393600000 },
    { "id": "cmlfa1", "kind": "custom", "label": "Bún đậu mắm tôm", "addedAt": 1716393610000 }
  ]
}
```

- `v: 1` versioning để future migration
- Nếu parse fail → fallback empty array, không crash
- Limit max 30 món (UX guardrail) — đẩy 31 thì pop oldest

## 7. Edge cases

| Case | Behavior |
|---|---|
| Quay với < 2 món selected | Button "QUAY NÀO!" disabled + hint "Cần ít nhất 2 món" |
| Quay với 2 món chính xác | Wheel 2 segment 180° mỗi cái — vẫn hoạt động bình thường |
| Quay với 20+ món | Wheel scale UP segment count, text truncate dài hơn 12 chars + "…" |
| Nhập custom text rỗng / chỉ whitespace | "+ Thêm" disabled |
| Nhập trùng tên custom | Block silent (không add lần 2 cùng label, case-insensitive) |
| User pop modal giữa khi đang spin | spin cancel, không update favorites, winner reset |
| localStorage disabled (Safari private mode) | useFavorites fallback to in-memory state, hoạt động bình thường trong session, không persist |
| Server-side render | `WheelModal` không render trên SSR (client-only via `"use client"`). FAB `WheelButton` render hasMounted check để tránh hydration mismatch trên count badge. |
| `?mon=xxx` query → user click "Xem quán" trong WheelResult | Navigate full reload (giống pill click hiện tại), useDish re-mount + seed deck đúng |

## 8. Acceptance criteria

- [ ] ❤️ button render trong SwipeDeck, toggle add/remove favorite, animation flash khi like
- [ ] 🎰 button render trong Header (md+ visible) với badge count
- [ ] 🎰 FAB render mobile (md:hidden) với badge count
- [ ] Bấm 🎰 mở modal với checklist favorites + custom input
- [ ] Add custom text → chip hiện ngay, có nút ✕ xoá
- [ ] Quay với ≥2 món selected → wheel spin 3.5s → land random item
- [ ] Winner result hiện text + button "Xem quán" (nếu kind=dish) + "Quay lại" + "Đóng"
- [ ] Refresh page → favorites vẫn còn (localStorage)
- [ ] Disable wheel button nếu <2 items selected
- [ ] Modal close bằng: backdrop click, ✕ button, ESC key
- [ ] Build pass, TS clean, lighthouse SEO không giảm

## 9. Estimated change footprint

| Type | Files | LOC ước |
|---|---|---|
| New | useFavorites, wheel-types, WheelButton, WheelModal, WheelSpinner, WheelResult | ~350 |
| Modified | Header, SwipeDeck, HomeExperience, globals.css | ~80 |

Tổng ~430 LOC. 1 plan, không cần decompose.
