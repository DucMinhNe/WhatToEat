# SEO content section + perf tweaks — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm 1 SEO content section server-rendered (intro + tag grid 20 món + FAQ accordion + JSON-LD) phía dưới swipe deck trên home, + perf tweaks nhỏ. Single-page UX không đổi.

**Architecture:** `SeoSection` là server component, render trong `app/page.tsx` sibling của `<HomeExperience />`. Data tags & FAQs tách ra file riêng để DRY. Hook `useDish` đọc `?mon=` query để cho phép pill click seed deck.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind v4, TypeScript. Không thêm dependency mới.

**Lưu ý không-test-framework:** Repo hiện không có jest/vitest setup. Verification bằng: `tsc --noEmit`, `eslint`, `curl localhost | grep` để check SSR HTML, và chrome-devtools MCP cho responsive + lighthouse cuối plan.

---

## File Map

**Tạo mới (3 files):**
- `lib/data/seo-tags.ts` — danh sách 20 món pick cho tag grid
- `lib/data/seo-faqs.ts` — 6 Q&A FAQ content
- `components/SeoSection.tsx` — server component render section

**Sửa (5 files):**
- `app/page.tsx` — wire `<SeoSection />` vào layout
- `lib/hooks/useDish.ts` — đọc `?mon=` query param
- `lib/site.ts` — cắt title, xoá `SEO_KEYWORDS`
- `app/layout.tsx` — bỏ `keywords` metadata, cắt font weights, preload LCP image
- `app/globals.css` — giảm `body::before` từ 3 layer xuống 2

---

## Task 1: Tạo `SEO_DISH_TAGS` data file

**Files:**
- Create: `lib/data/seo-tags.ts`

- [ ] **Step 1: Tạo file với 20 món pick**

```ts
// lib/data/seo-tags.ts
export interface SeoDishTag {
  id: string;       // match Dish.id trong lib/data/dishes.ts
  label: string;    // text hiển thị trên pill
}

export const SEO_DISH_TAGS: SeoDishTag[] = [
  { id: "mi-cay", label: "Mì cay" },
  { id: "mon-han", label: "Món Hàn Quốc" },
  { id: "sushi", label: "Sushi" },
  { id: "ga-ran", label: "Gà rán" },
  { id: "xien-ban", label: "Xiên bẩn" },
  { id: "pho-bo", label: "Phở bò" },
  { id: "bun-cha", label: "Bún chả" },
  { id: "bun-bo-hue", label: "Bún bò Huế" },
  { id: "com-tam", label: "Cơm tấm" },
  { id: "banh-mi", label: "Bánh mì" },
  { id: "bun-thang", label: "Bún thang" },
  { id: "pho-cuon", label: "Phở cuốn" },
  { id: "pizza", label: "Pizza" },
  { id: "burger", label: "Burger" },
  { id: "ramen", label: "Ramen" },
  { id: "lau-ga-la-e", label: "Lẩu gà lá é" },
  { id: "pad-thai", label: "Món Thái" },
  { id: "dimsum", label: "Dimsum" },
  { id: "banh-dong-xu", label: "Bánh đồng xu" },
  { id: "banh-trang-tron", label: "Bánh tráng trộn" },
];
```

- [ ] **Step 2: Verify tất cả id tồn tại trong DISHES**

Run: `node -e "const t=require('./lib/data/seo-tags.ts'); console.log(t.SEO_DISH_TAGS.length);"`

Thay vì chạy node (không support TS trực tiếp), chạy:

```bash
for id in mi-cay mon-han sushi ga-ran xien-ban pho-bo bun-cha bun-bo-hue com-tam banh-mi bun-thang pho-cuon pizza burger ramen lau-ga-la-e pad-thai dimsum banh-dong-xu banh-trang-tron; do
  grep -q "id: \"$id\"\|id:\"$id\"" lib/data/dishes.ts && echo "OK $id" || echo "MISSING $id"
done
```

Expected: 20 dòng `OK ...`, 0 dòng `MISSING`.

- [ ] **Step 3: Commit**

```bash
git add lib/data/seo-tags.ts
git commit -m "feat(seo): add SEO_DISH_TAGS — 20 món pick cho tag grid"
```

---

## Task 2: Tạo `FAQS` data file với content draft

**Files:**
- Create: `lib/data/seo-faqs.ts`

- [ ] **Step 1: Tạo file với 6 Q&A**

```ts
// lib/data/seo-faqs.ts
export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: "Hôm nay ăn gì khi không nghĩ ra món?",
    a: "Mở Ăn Gì Đây, vuốt deck món như Tinder — phải vuốt khoảng 3-5 lần là ra được món hợp khẩu vị. Mỗi món có ảnh, mô tả vibe (cay, nhậu, nhanh, sang) và mức giá để bạn quyết nhanh. Không cần đăng ký, không cần tải app.",
  },
  {
    q: "Ăn Gì Đây hoạt động thế nào?",
    a: "Web random món từ danh sách 50+ món Việt và quốc tế phổ biến, ưu tiên surface món trend Gen Z trước (mì cay, KBBQ, bánh đồng xu, xiên bẩn…). Khi chọn được món, web gợi ý quán bán món đó gần vị trí bạn — lấy từ dữ liệu Google Maps đã crawl sẵn.",
  },
  {
    q: "Làm sao biết quán nào gần mình?",
    a: "Cho phép web truy cập GPS (nút \"Dùng vị trí của tôi\") hoặc gõ địa chỉ thủ công (vd: \"Quận 1\", \"Cầu Giấy\"). Web sẽ sort quán theo khoảng cách thật từ vị trí bạn. Vị trí chỉ lưu trên trình duyệt, không gửi đi đâu.",
  },
  {
    q: "Web có tính phí không?",
    a: "Không. Ăn Gì Đây miễn phí 100%, không quảng cáo che màn, không bắt đăng ký. Dự án cá nhân của Đức Minh, làm cho vui và giúp dân Việt bớt phải hỏi \"trưa nay ăn gì?\".",
  },
  {
    q: "Có gợi ý món ngon ở Sài Gòn, Hà Nội, Đà Nẵng không?",
    a: "Có. Hiện tại có data quán cho TP. Hồ Chí Minh, Hà Nội và Đà Nẵng. Các thành phố khác đang được bổ sung dần. Nếu bạn chỉ muốn xem danh sách món mà không cần quán, vẫn dùng được bình thường ở mọi nơi.",
  },
  {
    q: "Dữ liệu quán ăn lấy từ đâu?",
    a: "Crawl từ Google Maps (rating, địa chỉ, giờ mở cửa) kết hợp lọc thủ công các quán có rating >= 4.0 và đủ review. Web cập nhật định kỳ. Nếu thấy quán đã đóng hoặc thông tin sai, mail ducminhldm@gmail.com để báo lại.",
  },
];
```

- [ ] **Step 2: Verify TS hợp lệ**

```bash
npx tsc --noEmit
```

Expected: 0 error liên quan tới file mới.

- [ ] **Step 3: Commit**

```bash
git add lib/data/seo-faqs.ts
git commit -m "feat(seo): add FAQS data với 6 Q&A draft"
```

---

## Task 3: Tạo `SeoSection` server component

**Files:**
- Create: `components/SeoSection.tsx`

- [ ] **Step 1: Tạo component**

```tsx
// components/SeoSection.tsx
import Link from "next/link";
import { SEO_DISH_TAGS } from "@/lib/data/seo-tags";
import { FAQS } from "@/lib/data/seo-faqs";
import { faqJsonLd } from "@/lib/site";

export default function SeoSection() {
  return (
    <section
      className="seo-section"
      aria-labelledby="seo-heading"
    >
      <div className="mx-auto max-w-[1100px] px-5 md:px-10 py-12 md:py-16">
        <div className="seo-hero">
          <h2 id="seo-heading" className="display text-[1.7rem] md:text-[2.2rem] text-ink">
            Hôm nay ăn gì? Để Ăn Gì Đây gợi ý cho bạn
          </h2>
          <p className="mt-4 text-ink-3 leading-relaxed max-w-[68ch]">
            Không biết hôm nay ăn gì? Mở Ăn Gì Đây, vuốt deck món như Tinder và để bộ não nghỉ ngơi
            — chỉ vài giây là có ngay món phở bò, cơm tấm, bún chả, ramen hay món Hàn cho bữa trưa, tối.
            Web random gợi ý từ hơn 50 món Việt và quốc tế phổ biến, ưu tiên món trend Gen Z (mì cay,
            KBBQ, xiên bẩn, bánh đồng xu) rồi sort quán ngon gần bạn nhất theo GPS — Sài Gòn, Hà Nội,
            Đà Nẵng đều có. Hoàn toàn miễn phí, không cần đăng ký.
          </p>
        </div>

        <div className="mt-10 md:mt-12">
          <h3 className="eyebrow eyebrow-blue mb-4">Món phổ biến</h3>
          <ul className="seo-tags" aria-label="Danh sách món ăn gợi ý">
            {SEO_DISH_TAGS.map((tag) => (
              <li key={tag.id}>
                <Link href={`/?mon=${tag.id}`} className="block">
                  {tag.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 md:mt-12">
          <h3 className="eyebrow eyebrow-blue mb-4">Câu hỏi thường gặp</h3>
          <div className="flex flex-col gap-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="seo-faq">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(FAQS.map(({ q, a }) => ({ q, a })))),
        }}
      />
    </section>
  );
}
```

- [ ] **Step 2: Verify TS + style classes**

```bash
npx tsc --noEmit
```

Expected: 0 error.

Confirm classes dùng (`seo-section`, `seo-hero`, `seo-tags`, `seo-faq`, `display`, `eyebrow`, `eyebrow-blue`) đã tồn tại trong `app/globals.css`:

```bash
for cls in seo-section seo-hero seo-tags seo-faq display eyebrow eyebrow-blue; do
  grep -q "\.$cls" app/globals.css && echo "OK $cls" || echo "MISSING $cls"
done
```

Expected: 7 dòng `OK`, 0 `MISSING`.

- [ ] **Step 3: Commit**

```bash
git add components/SeoSection.tsx
git commit -m "feat(seo): add SeoSection server component"
```

---

## Task 4: Wire `SeoSection` vào `app/page.tsx`

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Edit `app/page.tsx`**

Thay nội dung file thành:

```tsx
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import HomeExperience from "@/components/HomeExperience";
import SeoSection from "@/components/SeoSection";
import { CORE_ROUTES, routeMetadata } from "@/lib/site";

export const metadata: Metadata = routeMetadata(CORE_ROUTES[0]);

export default function HomePage() {
  return (
    <>
      <HomeExperience />
      <SeoSection />
      <Footer />
    </>
  );
}
```

- [ ] **Step 2: Verify build + start dev**

```bash
npm run build 2>&1 | tail -30
```

Expected: build success, không error TS.

- [ ] **Step 3: Verify SSR HTML có content SEO**

Start dev server background nếu chưa chạy:
```bash
npm run dev
```

Trong terminal khác:
```bash
curl -s http://localhost:3000 | grep -c "Phở bò\|Bánh đồng xu\|Hôm nay ăn gì khi không nghĩ ra món"
```

Expected: ≥ 3 (nghĩa là cả 3 substring đều có trong HTML SSR).

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx
git commit -m "feat(seo): render SeoSection trên home"
```

---

## Task 5: `useDish` đọc `?mon=` query param

**Files:**
- Modify: `lib/hooks/useDish.ts:48-53`

- [ ] **Step 1: Edit useEffect mount để đọc query**

Replace block:

```ts
  useEffect(() => {
    queueMicrotask(() => {
      setBag(buildBiasedBag());
      setHasMounted(true);
    });
  }, []);
```

Thành:

```ts
  useEffect(() => {
    queueMicrotask(() => {
      const params = new URLSearchParams(window.location.search);
      const seedId = params.get("mon");
      const seedDish = seedId ? DISHES.find((d) => d.id === seedId) : null;
      const initial = buildBiasedBag();
      if (seedDish) {
        setBag([seedDish, ...initial.filter((d) => d.id !== seedDish.id)]);
      } else {
        setBag(initial);
      }
      setHasMounted(true);
    });
  }, []);
```

- [ ] **Step 2: Verify TS**

```bash
npx tsc --noEmit
```

Expected: 0 error.

- [ ] **Step 3: Test thủ công trong browser**

Mở `http://localhost:3000/?mon=pho-bo` — confirm card đầu là "PHỞ BÒ".
Mở `http://localhost:3000/?mon=invalid-id` — confirm card đầu là 1 món random bình thường (fallback).
Mở `http://localhost:3000/` — confirm hoạt động như cũ.

(Test này sẽ chạy lại cùng chrome MCP ở Task 8, ở đây check sơ cũng OK.)

- [ ] **Step 4: Commit**

```bash
git add lib/hooks/useDish.ts
git commit -m "feat(seo): useDish reads ?mon= query để seed deck"
```

---

## Task 6: Meta + perf tweaks (1 task gói chung)

**Files:**
- Modify: `lib/site.ts:11-12`, `lib/site.ts:17-36`
- Modify: `app/layout.tsx:17-19`, `app/layout.tsx:30`, `app/layout.tsx:118-123`
- Modify: `app/globals.css:119-129`

### 6a. Cắt title + bỏ SEO_KEYWORDS

- [ ] **Step 1: Sửa `lib/site.ts`**

Replace:
```ts
export const SITE_TITLE =
  "Ăn Gì Đây? Hôm nay ăn gì - Gợi ý món ngon và quán gần bạn";
```

Thành:
```ts
export const SITE_TITLE =
  "Ăn Gì Đây — Hôm nay ăn gì? Gợi ý món & quán gần bạn";
```

Xoá nguyên block `export const SEO_KEYWORDS = [ ... ];` (dòng 17-36).

### 6b. Sửa `app/layout.tsx`

- [ ] **Step 2: Bỏ import + dùng SEO_KEYWORDS**

Trong import statement (dòng 4-12), bỏ `SEO_KEYWORDS`:

```ts
import {
  SITE_BRAND,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  siteJsonLd,
} from "@/lib/site";
```

Trong metadata object, xoá dòng `keywords: SEO_KEYWORDS,` (dòng 30).

- [ ] **Step 3: Cắt font weights**

Thay:
```ts
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});
```

Thành:
```ts
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
```

- [ ] **Step 4: Thêm preload LCP image vào `<head>`**

Trong block `<head>` (dòng 118-124), thêm 1 link preload — dùng ảnh dish đầu tiên trong DISHES (deterministic, không phụ thuộc shuffle):

Import:
```ts
import { DISHES } from "@/lib/data/dishes";
```

(Đặt cạnh các import khác.)

Trong `<head>` thêm dòng:
```tsx
<link rel="preload" as="image" href={DISHES[0].image} fetchPriority="high" />
```

(Để cùng các `<link rel="preconnect">` hiện có.)

### 6c. Sửa `app/globals.css`

- [ ] **Step 5: Giảm body::before từ 3 layer xuống 2**

Replace block `body::before { ... }` (dòng 119-129):

```css
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(900px 700px at 0% -10%, rgba(0, 100, 224, 0.10), transparent 55%),
    radial-gradient(700px 600px at 100% 20%, rgba(71, 165, 250, 0.07), transparent 55%);
}
```

(Xoá layer `radial-gradient(700px 600px at 80% 100%, ...)`.)

### 6d. Verify & commit

- [ ] **Step 6: Verify build**

```bash
npm run build 2>&1 | tail -20
```

Expected: build success, không TS/import error.

- [ ] **Step 7: Verify title length**

```bash
node -e "const s='Ăn Gì Đây — Hôm nay ăn gì? Gợi ý món & quán gần bạn'; console.log('len:', s.length);"
```

Expected: `len: 54`.

- [ ] **Step 8: Verify keywords field gone**

```bash
grep -n "keywords:" app/layout.tsx | grep -v "googleBot"
```

Expected: chỉ ra dòng comment hoặc 0 dòng (KHÔNG có `keywords: SEO_KEYWORDS`).

- [ ] **Step 9: Commit**

```bash
git add lib/site.ts app/layout.tsx app/globals.css
git commit -m "perf+seo: trim title, drop meta keywords, cut font weights, simplify body gradient, preload LCP image"
```

---

## Task 7: Full build + lint sweep

- [ ] **Step 1: Lint**

```bash
npm run lint 2>&1 | tail -20
```

Expected: 0 error, 0 warning mới (so với baseline trước đó).

- [ ] **Step 2: TS full check**

```bash
npx tsc --noEmit 2>&1 | tail -20
```

Expected: 0 error.

- [ ] **Step 3: Build prod**

```bash
npm run build 2>&1 | tail -40
```

Expected: build success. Note kích thước First Load JS của route `/` để compare với baseline mental note (nếu giảm là tốt do cắt font weight).

- [ ] **Step 4: Nếu có error fix → loop về step 1; nếu pass → next task**

---

## Task 8: Chrome MCP test responsive + interactive

**Pre-req:** dev server chạy ở `http://localhost:3000`. Nếu chưa, `npm run dev` background.

- [ ] **Step 1: Navigate page**

Tool: `mcp__chrome-devtools__navigate_page`
Params: `url: "http://localhost:3000"`

- [ ] **Step 2: Loop 5 breakpoints — screenshot first view + scrolled SEO section**

Cho mỗi breakpoint `{w, label}` trong:
- `{360, "mobile-s"}`
- `{420, "mobile-l"}`
- `{768, "tablet"}`
- `{1024, "desktop"}`
- `{1280, "desktop-wide"}`

Steps:
1. `mcp__chrome-devtools__resize_page` width=w, height=900
2. `mcp__chrome-devtools__take_screenshot` (filename: `screenshots/seo-{label}-top.png`)
3. `mcp__chrome-devtools__evaluate_script` script: `window.scrollTo(0, document.body.scrollHeight)` để scroll đáy
4. `mcp__chrome-devtools__take_screenshot` (filename: `screenshots/seo-{label}-bottom.png`)
5. Visual check: layout không vỡ, tag pills wrap đúng (mobile 2-3 cột, desktop full row), FAQ căn đúng.

- [ ] **Step 3: Interactive — test pill click → seed deck**

Tại desktop breakpoint (1280):
1. `mcp__chrome-devtools__resize_page` width=1280
2. `mcp__chrome-devtools__navigate_page` url=`http://localhost:3000`
3. Scroll xuống đáy
4. `mcp__chrome-devtools__take_snapshot` để lấy uid của pill "Phở bò"
5. `mcp__chrome-devtools__click` uid=pill_pho_bo
6. `mcp__chrome-devtools__evaluate_script` script: `({url: window.location.href, dish: document.querySelector("[class*='dish-name'], .deck-card-name")?.textContent?.trim()})`
7. Expected: `url` chứa `?mon=pho-bo`, `dish` = "PHỞ BÒ".

- [ ] **Step 4: Interactive — test FAQ accordion**

1. Navigate `http://localhost:3000`, scroll đáy
2. `mcp__chrome-devtools__take_snapshot` lấy uid `<summary>` đầu tiên
3. `mcp__chrome-devtools__click` uid của summary
4. `mcp__chrome-devtools__evaluate_script` script: `document.querySelector("details.seo-faq")?.open` → expected `true`

- [ ] **Step 5: Console check**

`mcp__chrome-devtools__list_console_messages`

Expected: 0 error, không có warning mới (hydration warning, missing key, etc.).

- [ ] **Step 6: Note kết quả vào plan output**

Mở 1 block markdown ghi summary: pass/fail từng breakpoint, screenshots paths, console output.

---

## Task 9: Lighthouse before/after report

- [ ] **Step 1: Stash changes tạm, chạy lighthouse baseline**

```bash
git stash
npm run build && npm run start &
sleep 5
```

- [ ] **Step 2: Lighthouse baseline**

Tool: `mcp__chrome-devtools__lighthouse_audit`
Params: `url: "http://localhost:3000"`, `categories: ["performance", "seo", "accessibility", "best-practices"]`

Note 4 điểm số → ghi vào "baseline" block.

- [ ] **Step 3: Stop server, unstash, build lại**

```bash
kill %1 2>/dev/null || true
git stash pop
npm run build && npm run start &
sleep 5
```

- [ ] **Step 4: Lighthouse after**

Tool: `mcp__chrome-devtools__lighthouse_audit` (same params)

Note 4 điểm → ghi vào "after" block.

- [ ] **Step 5: Diff & verify acceptance criteria từ spec**

So sánh:
- SEO: after ≥ 95 ✓?
- Performance: after không giảm > 3 điểm so với baseline ✓?
- Accessibility, Best Practices: không regression ✓?

Nếu fail → diagnose (xem report detail, có thể image weight, JS bundle), sửa, lặp lại.

- [ ] **Step 6: Final cleanup commit (nếu có file screenshots)**

Nếu `screenshots/` được commit:
```bash
echo "screenshots/" >> .gitignore
git add .gitignore
git commit -m "chore: ignore local screenshots"
```

(Hoặc keep nếu muốn, tuỳ ý.)

- [ ] **Step 7: Final report tổng hợp**

Output block gồm:
- Baseline vs after lighthouse scores
- Responsive screenshot status (5 breakpoints)
- Interactive test status (pill click, FAQ)
- Acceptance criteria checklist (từ spec section 5) — tick từng item.

---

## Self-review notes

- ✅ Spec section 3.1 (SEO content section) → Tasks 1-4
- ✅ Spec section 3.2 (useDish ?mon=) → Task 5
- ✅ Spec section 3.3 (meta + perf tweaks) → Task 6
- ✅ Spec section 4 (test plan) → Tasks 7-9
- ✅ Spec section 5 (acceptance criteria) → Task 9 step 5+7
- ✅ Content placeholder cho intro + FAQ → đã draft full trong Task 2 + Task 3 (user "làm hết" — user sẽ edit sau nếu cần)
- ✅ Mọi step có code đầy đủ hoặc exact command
- ✅ Type consistency: `Faq`, `SeoDishTag`, `SEO_DISH_TAGS`, `FAQS`, `SeoSection` — tên dùng nhất quán across tasks
