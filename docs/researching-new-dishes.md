# Playbook: research món mới cho AnGiDay

Doc này dành cho Claude (hoặc bất kỳ AI agent nào) khi user yêu cầu **tìm món mới** / **gợi ý trend** / **bổ sung vào `lib/data/dishes.ts`**. Mục tiêu: ra đề xuất có bằng chứng realtime, không vẽ từ training data.

## Quy tắc cứng

1. **Craving-first, Maps-fallback**. Core value của AnGiDay là gợi ý món đúng intent. Maps/vị trí quán chỉ là phụ. Sort candidate theo TikTok view + recency, KHÔNG theo "số quán Maps". Reject món chỉ khi Maps = 0 quán đi được; còn ≥1 quán rating ≥4.0 là pass.
2. **Không dựa vào trí nhớ training**. Knowledge cutoff luôn cũ hơn TikTok ít nhất 6 tháng. Mọi món đề xuất phải có bằng chứng từ web realtime (TikTok / báo VN).
3. **Ưu tiên món ĂN** (mặn, có cơm/bún/mì/nướng/lẩu/cuốn). Dessert/drink chỉ thêm khi craving signal cực mạnh (TikTok trend rõ ràng) — không cắm bừa để fill list.
4. **Né overlap**. Đọc `lib/data/dishes.ts` trước; nếu món đã có hoặc vibe trùng món khác (vd: dookki ~ mì cay, donut-caramel ~ croffle), bỏ qua.
5. **Đề xuất trước, apply sau**. User dùng "đưa thử / tìm / duyệt" = chỉ trình bày. Chỉ ghi vào `dishes.ts` + `keywords.json` khi user duyệt rõ ràng.

## Pipeline 4 bước (dùng chrome-devtools MCP)

### Bước 1 — Khảo trend trên TikTok VN

```text
mcp__chrome-devtools__new_page  url=https://www.tiktok.com/tag/anuongsaigon
mcp__chrome-devtools__take_snapshot
```

Hashtag/keyword đáng quét:
- `#anuongsaigon`, `#anuonghanoi`, `#foodtour`, `#monngonsaigon`
- `#fyp food vietnam`, `#tiktokfood`
- Tìm video có view cao (>500k), note tên món xuất hiện ≥3 lần độc lập.

Nếu TikTok chặn (login wall): pivot sang YouTube Shorts với cùng keyword, hoặc Google `site:tiktok.com "<keyword>"`.

### Bước 2 — Cross-check trên báo VN

```text
mcp__chrome-devtools__navigate_page  url=https://www.google.com/search?q=%22mon+hot%22+%22sai+gon%22+2026&tbs=qdr:m
```

Site đáng đọc:
- `kenh14.vn`, `soha.vn`, `vnexpress.net/giai-tri`, `dantri.com.vn/giai-tri`
- Tìm bài tổng hợp "món hot tháng X", "quán mới mở", "trend ẩm thực Gen Z".
- Nếu cùng 1 món xuất hiện ở ≥2 nguồn độc lập trong 3 tháng gần nhất → đủ tín hiệu.

### Bước 3 — Validate trên Google Maps

Trước khi đề xuất, phải chắc Maps có đủ quán để pipeline `scripts/scrape-maps.mjs` crawl ra data ngon.

```text
mcp__chrome-devtools__navigate_page  url=https://www.google.com/maps/search/<keyword>+ho+chi+minh
mcp__chrome-devtools__wait_for  text=" kết quả"
mcp__chrome-devtools__take_snapshot
```

Tiêu chí pass (đã hạ ngưỡng — Maps là phụ):
- **≥1 quán "chuyên" rating ≥4.0** — đủ để user click vô món có chỗ đi ăn.
- Có ảnh quán → dùng `list_network_requests` lọc `*.jpg` từ `*.googleusercontent.com` để lấy URL ảnh thật.

Chỉ fail khi 0 quán đúng món (toàn quán generic không bán món đó). Số lượng quán không phải tiêu chí xếp hạng — đừng loại món hot TikTok chỉ vì Maps có ít quán.

### Bước 4 — Lấy ảnh thật của món

KHÔNG dùng Wikimedia generic. Ưu tiên:
1. Ảnh quán trên Google Maps (`googleusercontent.com`) — sạch về visual, đúng món Việt.
2. Ảnh thumbnail TikTok (nếu Bước 1 ra được).
3. Ảnh từ bài báo VN (Bước 2) — thường có credit, OK cho non-commercial.

Dùng `mcp__chrome-devtools__evaluate_script` để extract URL:

```js
() => Array.from(document.querySelectorAll('img'))
  .map(i => i.src)
  .filter(s => /googleusercontent|tiktokcdn|kenh14cdn/.test(s) && /\.(jpg|jpeg|webp)/.test(s))
  .slice(0, 10)
```

Sau khi có URL, dùng `curl` qua Bash để tải về `public/dishes/<id>.jpg`. Convert PNG→JPG bằng `sips -s format jpeg` nếu cần.

## Format đề xuất gửi user duyệt

Mỗi món phải kèm bằng chứng. Format đề xuất:

```
| Món | Hashtag/view TikTok | Bài báo VN | Số quán Maps SG/HN | Ảnh sample |
|-----|---------------------|------------|--------------------|------------|
| Tên | #xxx — 2.3M view    | kenh14 link| 27 / 14            | thumb.jpg  |
```

Kèm sketch entry cho `dishes.ts` (id, emoji, vibes, color, meta, priceRange, timeOfDay, group, region) và keyword cho `keywords.json` — nhưng **chỉ dán vào response**, không edit file cho đến khi user OK.

## Sau khi user duyệt

1. Edit `lib/data/dishes.ts` — thêm entry vào section phù hợp.
2. Edit `scripts/keywords.json` — thêm `"<id>": { "keyword": "...", "cities": ["HCM", "HN"] }`.
3. Đảm bảo `public/dishes/<id>.jpg` đã có.
4. Chạy crawl (yêu cầu user chạy, không tự chạy):
   ```bash
   node scripts/scrape-all.mjs --only <id>
   node scripts/build-quans.mjs
   ```
5. Test local: `npm run dev`, vuốt deck đến món mới, check có quán ra không.

## Anti-patterns đã mắc

- ❌ Đề xuất món dựa trí nhớ ("croffle hot năm 2023") thay vì check realtime.
- ❌ Dùng Wikimedia generic image cho món Việt → visual lệch tệp Gen Z.
- ❌ Đề xuất drink/dessert thay vì bữa ăn → lệch concept "Ăn Gì Đây".
- ❌ Trùng vibe với món đã có trong `dishes.ts`.
- ❌ Tự edit `dishes.ts` / `keywords.json` khi user mới nói "đưa thử".
