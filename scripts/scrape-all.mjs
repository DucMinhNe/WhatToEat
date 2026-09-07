// Batch crawl tất cả keyword trong scripts/keywords.json.
// Skip nếu out file đã tồn tại + có data → resume an toàn.
//
// Usage:
//   node scripts/scrape-all.mjs              # crawl tất cả còn thiếu
//   node scripts/scrape-all.mjs --force      # crawl lại tất cả (ghi đè)
//   node scripts/scrape-all.mjs --only mi-cay,banh-mi   # chỉ crawl 1 số dishId

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { CITIES, OUT_DIR, openContext, scrapeOneKeyword } from "./scrape-maps.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KEYWORDS_FILE = path.join(__dirname, "keywords.json");

const args = process.argv.slice(2);
const force = args.includes("--force");
const onlyIdx = args.indexOf("--only");
const onlyList = onlyIdx >= 0 && args[onlyIdx + 1] ? args[onlyIdx + 1].split(",") : null;

const raw = JSON.parse(fs.readFileSync(KEYWORDS_FILE, "utf8"));
const entries = Object.entries(raw).filter(([k]) => !k.startsWith("_"));

fs.mkdirSync(OUT_DIR, { recursive: true });

const todo = [];
const skipped = [];
for (const [dishId, cfg] of entries) {
  if (onlyList && !onlyList.includes(dishId)) {
    skipped.push([`${dishId}`, "not-in-only"]);
    continue;
  }
  const cities = cfg.cities ?? [cfg.city];
  for (const city of cities) {
    const outFile = path.join(OUT_DIR, `${dishId}-${city}.json`);
    if (!force && fs.existsSync(outFile)) {
      try {
        const existing = JSON.parse(fs.readFileSync(outFile, "utf8"));
        if (Array.isArray(existing) && existing.length > 0) {
          skipped.push([`${dishId}-${city}`, `cached(${existing.length})`]);
          continue;
        }
      } catch {
        /* fallthrough — re-crawl */
      }
    }
    todo.push([dishId, { keyword: cfg.keyword, city }]);
  }
}

console.error(`Total: ${entries.length} | TODO: ${todo.length} | SKIP: ${skipped.length}`);
for (const [d, why] of skipped) console.error(`  · ${d}  [${why}]`);
if (todo.length === 0) {
  console.error("Không có gì để crawl. Dùng --force để ghi đè.");
  process.exit(0);
}

// Group todo theo city để khỏi mở/đóng context nhiều lần
const byCity = {};
for (const [dishId, cfg] of todo) (byCity[cfg.city] ??= []).push([dishId, cfg]);

const summary = { ok: 0, fail: 0, items: [] };
const startedAt = Date.now();

for (const cityCode of Object.keys(byCity)) {
  const city = CITIES[cityCode];
  if (!city) {
    console.error(`Skip city không hợp lệ: ${cityCode}`);
    continue;
  }
  console.error(`\n=== ${cityCode} (${byCity[cityCode].length} keywords) ===`);
  const ctx = await openContext(city);
  const page = ctx.pages()[0] || (await ctx.newPage());

  for (let i = 0; i < byCity[cityCode].length; i++) {
    const [dishId, cfg] = byCity[cityCode][i];
    const idx = `[${i + 1}/${byCity[cityCode].length}]`;
    try {
      const quans = await scrapeOneKeyword({
        page,
        city,
        cityCode,
        keyword: cfg.keyword,
        dishId,
        log: (msg) => console.error(`${idx} ${msg}`),
      });
      const outFile = path.join(OUT_DIR, `${dishId}-${cityCode}.json`);
      fs.writeFileSync(outFile, JSON.stringify(quans, null, 2) + "\n", "utf8");
      console.error(`${idx} ✓ ${dishId}: ${quans.length} quán → ${path.basename(outFile)}`);
      summary.ok++;
      summary.items.push({ dishId, count: quans.length });
    } catch (err) {
      console.error(`${idx} ✗ ${dishId}: ${err.message}`);
      summary.fail++;
      summary.items.push({ dishId, error: err.message });
    }
  }

  await ctx.close();
}

const elapsed = ((Date.now() - startedAt) / 1000 / 60).toFixed(1);
console.error(`\nDONE. ok=${summary.ok} fail=${summary.fail}  (${elapsed} phút)`);
if (summary.fail > 0) {
  console.error("Failed:");
  for (const it of summary.items.filter((i) => i.error)) console.error(`  · ${it.dishId}: ${it.error}`);
}
