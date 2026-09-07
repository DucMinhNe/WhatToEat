// Crawl Google Maps cho 1 keyword → top N quán → JSON Quan[]
// Usage:
//   node scripts/scrape-maps.mjs --login
//   node scripts/scrape-maps.mjs <city> "<keyword>" <dishId>
//   vd:
//     node scripts/scrape-maps.mjs HCM "lạp xưởng nướng đá" lap-xuong
//
// city: HCM (Sài Gòn) | HN (Hà Nội) | DN (Đà Nẵng)
// Output: JSON Quan[] in ra stdout + ghi vào scripts/out/<dishId>-<city>.json
//
// File này cũng export hàm `scrapeOneKeyword`, `openContext`, `CITIES` để
// scrape-all.mjs dùng lại logic chung.

import { chromium } from "playwright";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const USER_DATA_DIR = path.join(__dirname, ".chrome-profile");
export const OUT_DIR = path.join(__dirname, "out");

export const TOP_N = 5;
export const MIN_RATING = 4.3;
export const MIN_REVIEWS = 5;
export const STOPWORDS = [
  "banh",
  "mi",
  "pho",
  "com",
  "bun",
  "lau",
  "goi",
  "chao",
  "sup",
  "an",
  "vat",
  "quan",
  "tiem",
  "cua",
  "hang",
];

const HN_DISTRICTS =
  "Hoàn Kiếm|Ba Đình|Đống Đa|Hai Bà Trưng|Tây Hồ|Cầu Giấy|Thanh Xuân|Hoàng Mai|Long Biên|Hà Đông|Nam Từ Liêm|Bắc Từ Liêm|Sơn Tây|Thanh Trì|Gia Lâm|Đông Anh|Sóc Sơn";
const HCM_DISTRICTS =
  "Phú Nhuận|Bình Thạnh|Tân Bình|Tân Phú|Gò Vấp|Bình Tân|Thủ Đức|Hóc Môn|Củ Chi|Nhà Bè|Cần Giờ";
const DN_DISTRICTS = "Hải Châu|Sơn Trà|Ngũ Hành Sơn|Thanh Khê|Cẩm Lệ|Liên Chiểu|Hòa Vang";

export const CITIES = {
  HCM: {
    label: "Sài Gòn",
    center: { lat: 10.7769, lng: 106.7009, zoom: 12 },
    bbox: { latMin: 10.65, latMax: 10.9, lngMin: 106.55, lngMax: 106.85 },
    districtRegex: `^(Quận\\s*\\d+|Q\\.?\\s*\\d+|Huyện\\s|${HCM_DISTRICTS})`,
  },
  HN: {
    label: "Hà Nội",
    center: { lat: 21.0285, lng: 105.8542, zoom: 12 },
    bbox: { latMin: 20.95, latMax: 21.1, lngMin: 105.75, lngMax: 105.95 },
    districtRegex: `^(Quận\\s|Huyện\\s|${HN_DISTRICTS})`,
  },
  DN: {
    label: "Đà Nẵng",
    center: { lat: 16.0544, lng: 108.2022, zoom: 12 },
    bbox: { latMin: 15.97, latMax: 16.13, lngMin: 108.13, lngMax: 108.3 },
    districtRegex: `^(Quận\\s|Huyện\\s|${DN_DISTRICTS})`,
  },
};

export async function openContext(cityCfg) {
  return chromium.launchPersistentContext(USER_DATA_DIR, {
    channel: "chrome",
    headless: false,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    geolocation: { latitude: cityCfg.center.lat, longitude: cityCfg.center.lng },
    permissions: ["geolocation"],
    viewport: { width: 1366, height: 800 },
  });
}

// Scrape 1 keyword → return Quan[]
export async function scrapeOneKeyword({ page, city, cityCode, keyword, dishId, log = () => {} }) {
  const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(keyword)}/@${city.center.lat},${city.center.lng},${city.center.zoom}z?hl=vi`;
  log(`→ ${cityCode} | "${keyword}" → ${dishId}`);
  await page.goto(searchUrl, { waitUntil: "domcontentloaded" });

  await page.waitForSelector('[role="feed"]', { timeout: 20000 });
  await page.evaluate(async () => {
    const feed = document.querySelector('[role="feed"]');
    let lastH = 0;
    for (let i = 0; i < 12; i++) {
      feed.scrollTop = feed.scrollHeight;
      await new Promise((r) => setTimeout(r, 1800));
      if (feed.scrollHeight === lastH) break;
      lastH = feed.scrollHeight;
    }
  });

  const { top, debug } = await page.evaluate(
    ({ bbox, keyword, stopwords, minRating, minReviews, n }) => {
      const vnNorm = (s) =>
        (s || "")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[̀-ͯ]/g, "")
          .replace(/đ/g, "d");
      const kNorm = vnNorm(keyword);
      const kTokens = kNorm.split(/\s+/).filter((t) => t.length >= 2);
      const required = kTokens.filter((t) => !stopwords.includes(t));
      const wordBoundary = (token, n) =>
        new RegExp("(^|[^a-z0-9])" + token + "([^a-z0-9]|$)").test(n);
      const matchScore = (name) => {
        const n = vnNorm(name);
        if (n.includes(kNorm)) return 10;
        if (required.length > 0 && required.every((t) => wordBoundary(t, n))) return 5;
        if (required.length > 0 && required.some((t) => wordBoundary(t, n))) return 2;
        return 0;
      };
      const quality = (c) => {
        const rs = ((c.rating || 0) - 4) * 1.0;
        const vs = Math.min(Math.log10((c.reviewCount || 0) + 1) / 3, 1);
        return rs * 0.5 + vs * 0.5;
      };
      const inBbox = (c) =>
        c.lat != null &&
        c.lng != null &&
        c.lat >= bbox.latMin &&
        c.lat <= bbox.latMax &&
        c.lng >= bbox.lngMin &&
        c.lng <= bbox.lngMax;

      const feed = document.querySelector('[role="feed"]');
      const cards = Array.from(feed.querySelectorAll('a[href*="/maps/place/"]'));
      const parsed = cards.map((a) => {
        const article = a.closest('[role="article"]') || a.parentElement;
        const text = (article ? article.innerText : a.innerText).replace(/\n/g, " | ");
        const ratingMatch = text.match(/(\d[,.]\d)\((\d[\d.,]*)\)/);
        const rating = ratingMatch ? parseFloat(ratingMatch[1].replace(",", ".")) : null;
        const reviewCount = ratingMatch
          ? parseInt(ratingMatch[2].replace(/[.,]/g, ""))
          : null;
        const llMatch = a.href.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
        const lat = llMatch ? parseFloat(llMatch[1]) : null;
        const lng = llMatch ? parseFloat(llMatch[2]) : null;
        const priceMatch = text.match(/(\d[\d.,]*)\s*-\s*(\d[\d.,]*)\s*₫/);
        const priceRange = priceMatch ? `${priceMatch[1]}-${priceMatch[2]}đ` : null;
        const name = (a.getAttribute("aria-label") || "").split("·")[0].trim();
        return { href: a.href, name, rating, reviewCount, lat, lng, priceRange };
      });
      const scored = parsed.map((c) => ({ ...c, matchScore: matchScore(c.name) }));

      const sortByQuality = (arr) => arr.sort((a, b) => quality(b) - quality(a));
      const result = [];
      const tryAdd = (arr) => {
        for (const c of arr) {
          if (result.length >= n) break;
          if (result.find((r) => r.href === c.href)) continue;
          result.push(c);
        }
      };
      const tiers = [
        sortByQuality(
          scored.filter(
            (c) =>
              c.matchScore >= 5 &&
              c.rating >= minRating &&
              c.reviewCount >= minReviews &&
              inBbox(c),
          ),
        ),
        sortByQuality(
          scored.filter(
            (c) => c.matchScore >= 5 && c.rating >= minRating && c.reviewCount >= 1 && inBbox(c),
          ),
        ),
        sortByQuality(
          scored.filter(
            (c) =>
              c.matchScore >= 2 &&
              c.rating >= minRating &&
              c.reviewCount >= minReviews &&
              inBbox(c),
          ),
        ),
      ];
      for (const t of tiers) {
        tryAdd(t);
        if (result.length >= n) break;
      }

      return {
        top: result.slice(0, n),
        debug: {
          totalCards: cards.length,
          withMatch: scored.filter((c) => c.matchScore > 0).length,
          tierCounts: tiers.map((t) => t.length),
          required,
        },
      };
    },
    {
      bbox: city.bbox,
      keyword,
      stopwords: STOPWORDS,
      minRating: MIN_RATING,
      minReviews: MIN_REVIEWS,
      n: TOP_N,
    },
  );

  log(
    `   feed:${debug.totalCards} | match:${debug.withMatch} | tiers:[${debug.tierCounts.join(",")}] | required:[${debug.required.join(",")}]`,
  );

  const quans = [];
  for (let i = 0; i < top.length; i++) {
    const t = top[i];
    log(`   [${i + 1}/${top.length}] ${t.name}`);
    await page.goto(t.href, { waitUntil: "domcontentloaded" });
    await page
      .waitForSelector('[role="main"] h1', { timeout: 15000 })
      .catch(() => {});
    await page.waitForTimeout(1500);

    const d = await page.evaluate((dPatternSrc) => {
      const main = document.querySelector('[role="main"]');
      const h1 = main?.querySelector("h1")?.innerText || "";
      const address =
        main
          ?.querySelector('[data-item-id="address"]')
          ?.getAttribute("aria-label")
          ?.replace(/^Địa chỉ:\s*/, "")
          .trim() || "";
      const ratingText = main?.querySelector("div.fontDisplayLarge")?.innerText || "";
      const rating = parseFloat(ratingText.replace(",", ".")) || null;
      let reviewCount = null;
      for (const el of main?.querySelectorAll("[aria-label]") || []) {
        const a = el.getAttribute("aria-label") || "";
        const m = a.match(/(\d[\d.,]*)\s*bài đánh giá/i);
        if (m) {
          reviewCount = parseInt(m[1].replace(/[.,]/g, ""));
          break;
        }
      }
      const hoursLabels = Array.from(main?.querySelectorAll("[aria-label]") || [])
        .map((el) => el.getAttribute("aria-label"))
        .filter((a) => a && /(Thứ|Chủ Nhật)/.test(a) && /\d{1,2}:\d{2}/.test(a));
      const allHours = hoursLabels
        .map((a) => {
          const m = a.match(/(\d{1,2}):(\d{2})\s*đến\s*(\d{1,2}):(\d{2})/);
          if (!m) return null;
          let open = parseInt(m[1]) + (parseInt(m[2]) >= 30 ? 1 : 0);
          let close = parseInt(m[3]) + (parseInt(m[4]) >= 30 ? 1 : 0);
          if (close <= open) close = close === 0 ? 24 : close + 24;
          return { open, close };
        })
        .filter(Boolean);
      const openHours = allHours[0] || null;
      const urlMatch = location.href.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
      const lat = urlMatch ? parseFloat(urlMatch[1]) : null;
      const lng = urlMatch ? parseFloat(urlMatch[2]) : null;
      const parts = address
        .split(",")
        .map((p) => p.trim())
        .filter(Boolean);
      let district = "";
      const dPattern = new RegExp(dPatternSrc, "i");
      for (const p of parts) if (dPattern.test(p)) { district = p; break; }
      if (!district && parts.length >= 3) district = parts[parts.length - 3];
      return { h1, address, district, lat, lng, rating, reviewCount, openHours };
    }, city.districtRegex);

    quans.push({
      id: `q-${dishId}-${i + 1}`,
      name: d.h1 || t.name,
      dishIds: [dishId],
      rating: d.rating ?? t.rating,
      priceRange: t.priceRange || "",
      district: d.district || "",
      city: cityCode,
      lat: d.lat ?? t.lat,
      lng: d.lng ?? t.lng,
      openHours: d.openHours || { open: 10, close: 22 },
      address: d.address || "",
    });
  }

  return quans;
}

// ─── CLI ───────────────────────────────────────────────────────────────────
const isDirectInvoke = import.meta.url === `file://${process.argv[1]}`;
if (isDirectInvoke) {
  const args = process.argv.slice(2);

  if (args[0] === "--login") {
    const ctx = await openContext(CITIES.HCM);
    const page = ctx.pages()[0] || (await ctx.newPage());
    await page.goto("https://accounts.google.com/");
    console.error("→ Login Google trên cửa sổ vừa mở. Đóng browser khi xong.");
    await page.waitForEvent("close", { timeout: 0 }).catch(() => {});
    await ctx.close();
    process.exit(0);
  }

  const [cityArg, keyword, dishId] = args;
  if (!cityArg || !keyword || !dishId || !CITIES[cityArg]) {
    console.error(
      [
        "Usage:",
        "  node scripts/scrape-maps.mjs --login",
        '  node scripts/scrape-maps.mjs <HCM|HN|DN> "<keyword>" <dishId>',
      ].join("\n"),
    );
    process.exit(1);
  }

  const city = CITIES[cityArg];
  const ctx = await openContext(city);
  const page = ctx.pages()[0] || (await ctx.newPage());

  const quans = await scrapeOneKeyword({
    page,
    city,
    cityCode: cityArg,
    keyword,
    dishId,
    log: (msg) => console.error(msg),
  });

  await ctx.close();

  const json = JSON.stringify(quans, null, 2);
  console.log(json);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const outFile = path.join(OUT_DIR, `${dishId}-${cityArg}.json`);
  fs.writeFileSync(outFile, json + "\n", "utf8");
  console.error(`→ saved: ${path.relative(process.cwd(), outFile)}`);
}
