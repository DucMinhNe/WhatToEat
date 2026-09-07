// Scrape 1 quán cụ thể từ URL Google Maps → JSON file.
// Usage: node scripts/scrape-one.mjs <url> <dishId> <city>
// Vd:    node scripts/scrape-one.mjs "https://www.google.com/maps/place/..." kho-muc HCM

import fs from "fs";
import path from "path";
import { CITIES, OUT_DIR, openContext } from "./scrape-maps.mjs";

const [url, dishId, cityCode] = process.argv.slice(2);
if (!url || !dishId || !cityCode || !CITIES[cityCode]) {
  console.error('Usage: node scripts/scrape-one.mjs "<url>" <dishId> <city>');
  process.exit(1);
}

const city = CITIES[cityCode];
const ctx = await openContext(city);
const page = ctx.pages()[0] || (await ctx.newPage());

console.error(`→ ${url.slice(0, 80)}...`);
await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForSelector('[role="main"] h1', { state: "attached", timeout: 20000 });
await page.waitForTimeout(2500);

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

await ctx.close();

const quan = {
  id: `q-${dishId}-1`,
  name: d.h1,
  dishIds: [dishId],
  rating: d.rating,
  priceRange: "",
  district: d.district,
  city: cityCode,
  lat: d.lat,
  lng: d.lng,
  openHours: d.openHours || { open: 10, close: 22 },
  address: d.address,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const outFile = path.join(OUT_DIR, `${dishId}-${cityCode}.json`);
fs.writeFileSync(outFile, JSON.stringify([quan], null, 2) + "\n", "utf8");

console.error(`✓ ${d.h1}  ⭐${d.rating}(${d.reviewCount || "?"})  ${d.openHours ? `${d.openHours.open}-${d.openHours.close}` : "?"}`);
console.error(`→ saved: ${path.relative(process.cwd(), outFile)}`);
console.log(JSON.stringify(quan, null, 2));
