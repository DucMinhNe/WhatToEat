# Prompt Build Dự Án "Ăn Gì Đây" Trên Google AI Studio

> File được tự động tổng hợp từ codebase dự án **Ăn Gì Đây** (`angiday.xyz`).

---

## 📌 1. Tổng Quan Dự Án Đã Scan

- **Tên app**: Ăn Gì Đây (`angiday.xyz`) — Web discovery giải quyết câu hỏi muôn thuở "Hôm nay ăn gì?".
- **Tech Stack chính**:
  - Next.js 16 (App Router) + React 19
  - TypeScript 5
  - Tailwind CSS v4
  - Framer Motion (Swipe deck, physics animation, wheel spinner)
  - Lucide React (Icon library)
  - Playwright (Crawler dữ liệu quán từ Google Maps)

- **Các tính năng cốt lõi**:
  1. **Swipe Deck**: Vuốt thẻ món ăn phong cách Tinder (trái = qua món, phải / heart = chốt món).
  2. **Dish Detail & TikTok Review**: Chi tiết món ăn, tag vibe (cay, mát, nhanh, sang, nhậu), nhúng video TikTok review trực tiếp.
  3. **Location & Distance Engine**: Gợi ý quán ngon gần bạn (tính khoảng cách GPS/địa chỉ theo công thức Haversine cho TP.HCM, Hà Nội, Đà Nẵng).
  4. **Vòng quay may mắn (Spin Wheel Modal)**: Quay ngẫu nhiên chọn món từ danh sách món đã thả tim hoặc tự thêm món thủ công.
  5. **SEO & PWA**: JSON-LD Schema (`WebSite`, `Organization`, `WebApplication`, `ItemList`, `FAQPage`), sitemap.xml, robots.txt, manifest.

---

## 🚀 2. Prompt Hoàn Chỉnh Cho Google AI Studio

> Copy toàn bộ đoạn Markdown bên dưới và dán vào phần **System Instructions** hoặc khung **Prompt** của **Google AI Studio**.

```markdown
You are an expert Senior Full-Stack Web Developer. Your goal is to build a complete, state-of-the-art Web Application called "Ăn Gì Đây" (Food Discovery & Decision Helper App) tailored for Vietnamese users in HCM, Hanoi, and Danang.

---

### 🎨 TECH STACK & DESIGN SYSTEM
- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript 5
- **Styling**: Tailwind CSS v4 + Warm, vibrant food-themed color palette (light/dark mode support, glowing tomato/amber accent colors `#ff4d4f`, `#ff7a00`, soft cream background `#faf9f5`, modern rounded corners `28px`/`full`).
- **Animations**: `framer-motion` for smooth swipe card physics, drag gestures, deck transitions, and wheel spinner rotation.
- **Icons**: `lucide-react`
- **Typography**: Clean modern sans-serif typography with strong emphasis on visual food cards and clear contrast.

---

### 🧩 CORE FEATURES TO IMPLEMENT

#### 1. 🎴 Swipe Deck Component (`SwipeDeck.tsx`, `DishCard.tsx`)
- Tinder-style swipeable card deck displaying Vietnamese and international popular dishes.
- **Controls**: 
  - Swipe Right or click ❤️ (Accept/Chốt món) -> Moves dish to active selection & saves to favorites.
  - Swipe Left or click ❌ (Skip) -> Moves to the next dish in the stack.
  - Reset deck when dishes run out.
- **Card Content**: High-res dish image, dish name, price tier (`cheap`, `medium`, `premium`), vibes tags (e.g., `cay` 🔥, `mát` 🧊, `nhanh` ⚡, `sang` ✨, `nhậu` 🍻), region (`bac`, `trung`, `nam`), and meal times (`morning`, `lunch`, `snack`, `dinner`).
- Dynamic Framer Motion animations with velocity detection, drag constraints, rotational tilt on swipe, and shadow elevation.

#### 2. 🍲 Dish Detail & TikTok Embed (`DishDetail.tsx`, `TikTokEmbed.tsx`)
- Displays detailed information of the currently selected/active dish.
- **TikTok Review Video Embed**: Responsive video container embedding review TikTok clip for the selected dish.
- **Filter/Vibe Tags**: Interactive badge filters.

#### 3. 📍 Location Engine & Nearby Restaurants (`LocationInput.tsx`, `QuanList.tsx`, `QuanCard.tsx`)
- Location provider supporting **GPS auto-locate** (Geolocation API) and **Manual address input** for TP.HCM, Hà Nội, and Đà Nẵng.
- Calculate real distance using the **Haversine Distance Formula** (`lib/utils.ts`).
- Filter & sort restaurants (`Quan`) serving the selected dish by distance (closest first).
- Render restaurant card showing: Name, rating ⭐, address, district, open hours status (open/closed), estimated price, and Google Maps direct navigation link.

#### 4. 🎡 Random Wheel of Fortune Modal (`WheelModal.tsx`, `WheelSpinner.tsx`, `WheelResult.tsx`)
- Floating Action Button (FAB) showing saved favorite count.
- Modal opens a interactive spin wheel for indecisive users:
  - Select items from user's liked dishes (favorites).
  - Allow adding custom text items (e.g. "Bún đậu mắm tôm").
  - Animated Canvas/SVG spin wheel with realistic ease-out deceleration physics.
  - Winning modal popup highlighting the chosen dish with instant action to find nearby restaurants.

#### 5. 🔍 SEO & JSON-LD Integration
- Complete Vietnamese SEO metadata, Open Graph dynamic card, and JSON-LD structured data schema (`WebSite`, `WebApplication`, `ItemList`, `FAQPage`).

---

### 📊 DATA STRUCTURE (TypeScript Definitions)

```typescript
export type PriceRange = "cheap" | "medium" | "premium";
export type TimeOfDay = "morning" | "lunch" | "snack" | "dinner";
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

---

### 🎯 LAYOUT ARCHITECTURE
- **Desktop Grid**: Split screen layout (`minmax(0, 400px)` left column for Swipe Deck, right column auto-scrollable for Dish Detail & Nearby Restaurants).
- **Mobile Responsive**: Stacked layout with sticky Header, compact swipe deck, and smooth scroll down to restaurant list.

Please generate the complete codebase step-by-step with production-ready, clean, well-typed TypeScript code and full UI styling.
```

---

## 🛠️ 3. Hướng Dẫn Sử Dụng Trong Google AI Studio

1. **Truy cập**: Vào [Google AI Studio](https://aistudio.google.com/).
2. **Tạo Prompt**: Chọn **Create New Prompt** (hoặc Chat Prompt).
3. **Model**: Chọn `Gemini 2.0 Flash` (hoặc `Gemini 1.5 Pro`).
4. **Cấu hình**:
   - Dán prompt trên vào **System Instructions**.
   - Đặt `Temperature` từ `0.2` đến `0.4`.
5. **Gửi lệnh**: Ở ô user prompt gõ:
   > *"Hãy sinh toàn bộ code cấu trúc dự án và các component chính cho web app Ăn Gì Đây theo như System Instructions."*
