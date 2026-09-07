# Design — SEO multi-keyword & perf tweaks cho single-page home (angiday.xyz)

**Ngày:** 2026-05-23
**Tác giả:** Đức Minh (Claude assist)
**Status:** Draft — chờ duyệt

---

## 1. Mục tiêu

Tăng khả năng rank Google cho cụm keyword cốt lõi (`ăn gì đây`, `hôm nay ăn gì`, `ăn gì ngon`, `không biết ăn gì`, `gợi ý món ăn`, + long-tail tên từng món) **mà không thêm route, không thêm menu, không phá UX swipe-first** hiện tại.

Phụ: tối ưu perf nhỏ (title length, font weight, body gradient).

## 2. Non-goals

- KHÔNG làm blog / bài viết công thức.
- KHÔNG thêm header link mới (món / công thức / quán ngon).
- KHÔNG tách route riêng cho từng món (vd `/mon/pho-bo`).
- KHÔNG thay swipe deck làm primary UX.

## 3. Scope thay đổi

### 3.1 SEO content section (chính) — trên home `/`

**Vị trí:**

```
HomeExperience
├── Header
├── <main>  swipe + dish detail  ← first view, KHÔNG đổi
└── <section class="seo-section">  ← MỚI, dưới fold
        ├── Intro card (H2 + paragraph)
        ├── Tag grid (H3 + 20 món pill clickable)
        └── FAQ accordion (H3 + 6 <details>)
+ Footer (giữ nguyên)
```

Section render **server-side** (chèn vào `page.tsx`, bên ngoài `HomeExperience` client component) — đảm bảo Google bot nhận text trong HTML response đầu tiên.

#### 3.1.1 Intro card

- 1 `<h2>` chứa keyword chính, dạng câu hỏi:
  > "Hôm nay ăn gì? Để Ăn Gì Đây gợi ý cho bạn"
- 1 paragraph 80-120 chữ keyword-rich.
- **Nội dung paragraph cụ thể:** Đức Minh sẽ tự viết, em sẽ để placeholder string trong code kèm comment `<!-- TODO content: anh fill -->` và một bản draft mẫu trong PR description để anh tham khảo.

#### 3.1.2 Tag grid — 20 món hot

Component: `<ul class="seo-tags">` (CSS đã có sẵn ở `globals.css:448`).

Mỗi item: `<li><a href="/?mon={id}">{tên hiển thị}</a></li>`.

**Danh sách 20 món** (mix trend Gen Z + truyền thống + quốc tế phổ biến nhất):

| # | ID | Hiển thị |
|---|---|---|
| 1 | `mi-cay` | Mì cay |
| 2 | `mon-han` | Món Hàn Quốc |
| 3 | `sushi` | Sushi |
| 4 | `ga-ran` | Gà rán |
| 5 | `xien-ban` | Xiên bẩn |
| 6 | `pho-bo` | Phở bò |
| 7 | `bun-cha` | Bún chả |
| 8 | `bun-bo-hue` | Bún bò Huế |
| 9 | `com-tam` | Cơm tấm |
| 10 | `banh-mi` | Bánh mì |
| 11 | `bun-thang` | Bún thang |
| 12 | `pho-cuon` | Phở cuốn |
| 13 | `pizza` | Pizza |
| 14 | `burger` | Burger |
| 15 | `ramen` | Ramen |
| 16 | `lau-ga-la-e` | Lẩu gà lá é |
| 17 | `pad-thai` | Món Thái |
| 18 | `dimsum` | Dimsum |
| 19 | `banh-dong-xu` | Bánh đồng xu |
| 20 | `banh-trang-tron` | Bánh tráng trộn |

Render dùng `next/link` để client-side nav (vẫn cùng `/`, chỉ thay query → không full reload).

#### 3.1.3 FAQ accordion

Markup: `<details class="seo-faq">` (CSS đã sẵn `globals.css:467`).

**6 câu hỏi** (slot Q — A sẽ do Đức Minh fill content cụ thể):

1. Hôm nay ăn gì khi không nghĩ ra món?
2. Ăn Gì Đây hoạt động thế nào?
3. Làm sao biết quán nào gần mình?
4. Web có tính phí không?
5. Có gợi ý món ngon ở Sài Gòn / Hà Nội / Đà Nẵng không?
6. Dữ liệu quán ăn lấy từ đâu?

**Content trả lời:** Đức Minh tự viết. Em sẽ:
- Implement structure với mỗi `<details>` rỗng + comment placeholder `{/* TODO: anh fill answer */}`.
- Cung cấp draft mẫu trong PR description cho anh tham khảo.
- KHÔNG commit placeholder text vào production code — chỉ commit khi anh đã fill answer thật.

#### 3.1.4 JSON-LD FAQPage

Thêm `<script type="application/ld+json">` ngay trong section, payload tạo bằng `faqJsonLd()` function đã có sẵn trong `lib/site.ts:270`. Truyền cùng 6 Q&A từ section trên (cùng source of truth — define 1 array `FAQS` constant, render cả UI lẫn JSON-LD từ array đó).

### 3.2 `useDish` hook update — đọc query `?mon=`

File: `lib/hooks/useDish.ts`.

Thay đổi trong `useEffect` mount đầu tiên:

```ts
useEffect(() => {
  queueMicrotask(() => {
    const params = new URLSearchParams(window.location.search);
    const seedId = params.get("mon");
    const seedDish = seedId ? DISHES.find((d) => d.id === seedId) : null;
    const bag = buildBiasedBag();
    if (seedDish) {
      // đẩy seed lên đầu, loại trùng khỏi rest
      setBag([seedDish, ...bag.filter((d) => d.id !== seedDish.id)]);
    } else {
      setBag(bag);
    }
    setHasMounted(true);
  });
}, []);
```

Không thay state shape, không thay API hook. Backward compatible.

**Edge:** nếu `?mon=invalid` → fallback normal bag (không error, không redirect).

### 3.3 Meta + perf tweaks

| Item | Hiện tại | Sửa | File |
|---|---|---|---|
| Title home | `"Ăn Gì Đây? Hôm nay ăn gì - Gợi ý món ngon và quán gần bạn"` (62 chars) | `"Ăn Gì Đây — Hôm nay ăn gì? Gợi ý món & quán gần bạn"` (54 chars) | `lib/site.ts:11` |
| `<meta keywords>` | array 18 keywords | Xoá field `keywords` khỏi metadata | `app/layout.tsx:30` + `lib/site.ts:17` |
| Font weights | 6 weights (300-800) | 4 weights (400/500/600/700) | `app/layout.tsx:17` |
| Body gradient | 3 radial-gradients fixed | Giảm còn 2 layer (bỏ layer 3) | `app/globals.css:125` |
| LCP preload | first dish image chỉ có `priority` | Thêm `<link rel="preload" as="image" href={firstDish.image}>` vào `<head>` qua `app/layout.tsx` hoặc Next `<head>` của page | `app/layout.tsx` |

**Lưu ý LCP preload:** vì dish đầu tiên được random ở client (`buildBiasedBag` shuffle), không thể preload chính xác dish nào sẽ hiện. Em sẽ preload **ảnh chung của dish đầu trong DISHES array gốc** (deterministic SSR) — không phải món hot nhất nhưng đảm bảo browser bắt đầu fetch sớm 1 image trước hydrate. Nếu khác với dish render thực tế, Next image vẫn fallback bình thường (chỉ tốn 1 ảnh chưa dùng).

### 3.4 Bỏ ra khỏi spec

Các thứ em CÂN NHẮC nhưng quyết KHÔNG làm trong vòng này:
- Tách Header thành server component — Header có button đổi location → cần state client → giữ nguyên.
- Tách route per-dish — vi phạm "single page".
- Sitemap mở rộng — chỉ có 1 URL `/` cần index, đã có ItemList JSON-LD liệt kê dish.

## 4. Test plan (chrome-devtools MCP)

Sau khi implement xong, em sẽ chạy:

1. `npm run dev` background.
2. `mcp__chrome-devtools__navigate_page` → `http://localhost:3000`.
3. Loop 5 breakpoint:
   - 360 (mobile S — iPhone SE)
   - 420 (mobile L)
   - 768 (tablet)
   - 1024 (desktop)
   - 1280 (desktop wide)
4. Tại mỗi breakpoint:
   - `take_screenshot` first view (deck + detail)
   - Scroll xuống `take_screenshot` SEO section
   - Confirm layout không vỡ, tag grid wrap đúng, FAQ căn đúng
5. Interactive test (chỉ desktop):
   - Click 1 pill (vd "Phở bò") → confirm URL có `?mon=pho-bo`, deck mở phở bò đầu
   - Mở 1 `<details>` FAQ → confirm accordion expand
6. `lighthouse_audit` cho `http://localhost:3000` (mobile profile):
   - Báo cáo điểm Performance / SEO / Accessibility / Best Practices
   - Diff với baseline (chạy lighthouse 1 lần TRƯỚC khi sửa để có baseline)
7. Console check: `list_console_messages` — confirm không có error mới.

Output: gửi anh tổng hợp screenshot + lighthouse trước/sau.

## 5. Acceptance criteria

- [ ] Home page SSR HTML chứa text của: H2 intro, 20 món trong tag grid, 6 FAQ Q&A.
- [ ] `view-source:` localhost:3000 → grep được "phở bò", "ramen", "không nghĩ ra món",... trong response.
- [ ] Click pill "Phở bò" từ section dưới → URL đổi sang `/?mon=pho-bo`, swipe deck show phở bò đầu tiên.
- [ ] FAQ JSON-LD có schema `FAQPage` valid (kiểm bằng Rich Results Test sau khi deploy, hoặc validate cấu trúc trong dev).
- [ ] Title `<head>` ≤ 60 chars.
- [ ] Lighthouse mobile SEO ≥ 95 (hiện baseline em sẽ đo).
- [ ] Lighthouse mobile Performance không tệ hơn baseline quá -3 điểm.
- [ ] Responsive ok trên 5 breakpoint (screenshot pass).
- [ ] Không có console error mới.

## 6. Câu hỏi mở (cần Đức Minh trả lời TRƯỚC khi merge)

1. Content intro paragraph (80-120 chữ) — anh viết sẵn paste sang chat hoặc edit trực tiếp trong PR.
2. Content 6 câu FAQ answer — tương tự.

(Em sẽ implement structure trước, mock content placeholder trong dev. Khi anh gửi content thì em paste vô + commit.)

---

## 7. Estimated change footprint

| File | Đổi gì |
|---|---|
| `app/page.tsx` | Thêm `<SeoSection />` import + render giữa HomeExperience và Footer |
| `components/SeoSection.tsx` *(mới)* | Server component, render H2 + paragraph + tag grid + FAQ + JSON-LD |
| `lib/data/seo-faqs.ts` *(mới)* | Export `FAQS` array constant (Q + A) |
| `lib/data/seo-tags.ts` *(mới)* | Export `SEO_DISH_TAGS` array (20 món picked) |
| `lib/hooks/useDish.ts` | Đọc `?mon=` query trong mount effect |
| `lib/site.ts` | Cắt title, bỏ `SEO_KEYWORDS` |
| `app/layout.tsx` | Bỏ field `keywords` từ metadata, cắt font weights, thêm preload LCP image |
| `app/globals.css` | Giảm body::before 3→2 layer |

Tổng: ~5 file sửa, 3 file mới, không migration, không breaking change.
