// Aggregate scripts/out/*.json → lib/data/quans.ts
// Đọc keywords.json để giữ thứ tự món, đọc các file out/<dishId>-<city>.json,
// sinh ra TS file đúng format hiện tại.
//
// Usage: node scripts/build-quans.mjs

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "out");
const KEYWORDS = JSON.parse(fs.readFileSync(path.join(__dirname, "keywords.json"), "utf8"));
const QUANS_FILE = path.join(__dirname, "..", "lib", "data", "quans.ts");

const dishOrder = Object.keys(KEYWORDS).filter((k) => !k.startsWith("_"));

const lines = ['import type { Quan } from "./types";', "", "export const QUANS: Quan[] = ["];

let totalCount = 0;
const missing = [];

for (const dishId of dishOrder) {
  const cfg = KEYWORDS[dishId];
  const cities = cfg.cities ?? [cfg.city];
  const all = [];
  for (const city of cities) {
    const file = path.join(OUT_DIR, `${dishId}-${city}.json`);
    if (!fs.existsSync(file)) continue;
    try {
      const quans = JSON.parse(fs.readFileSync(file, "utf8"));
      if (Array.isArray(quans)) all.push(...quans);
    } catch {
      /* skip */
    }
  }
  if (all.length === 0) {
    missing.push(dishId);
    continue;
  }
  // Re-id to keep sequential numbering across cities
  all.forEach((q, i) => (q.id = `q-${dishId}-${i + 1}`));
  lines.push(`  // ===== ${dishId} =====`);
  for (const q of all) lines.push(`  ${formatQuan(q)},`);
  totalCount += all.length;
}

lines.push("];");
lines.push("");

fs.writeFileSync(QUANS_FILE, lines.join("\n"), "utf8");
console.log(`✓ Wrote ${totalCount} quan across ${dishOrder.length - missing.length}/${dishOrder.length} dishes → lib/data/quans.ts`);
if (missing.length) console.log(`! Missing data: ${missing.join(", ")}`);

function formatQuan(q) {
  const oh = q.openHours || { open: 10, close: 22 };
  return (
    "{ " +
    [
      `id: ${JSON.stringify(q.id)}`,
      `name: ${JSON.stringify(q.name)}`,
      `dishIds: ${JSON.stringify(q.dishIds)}`,
      `rating: ${q.rating}`,
      `priceRange: ${JSON.stringify(q.priceRange || "")}`,
      `district: ${JSON.stringify(q.district || "")}`,
      `city: ${JSON.stringify(q.city)}`,
      `lat: ${round6(q.lat)}`,
      `lng: ${round6(q.lng)}`,
      `openHours: { open: ${oh.open}, close: ${oh.close} }`,
      `address: ${JSON.stringify(q.address || "")}`,
    ].join(", ") +
    " }"
  );
}

function round6(n) {
  if (n == null) return 0;
  return Math.round(n * 1e6) / 1e6;
}
