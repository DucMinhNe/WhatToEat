import type { Dish } from "./types";

export const DISHES: Dish[] = [
  // ===== TREND GEN Z =====
  { id: "mi-cay", name: "MÌ CAY 7 CẤP ĐỘ", emoji: "🌶️", image: "/dishes/mi-cay.jpg", vibes: ["cay", "nhau", "nhanh"], color: "#E5484D", meta: "Trưa/tối · ~80k · Cay xé", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "group", region: "all" },
  { id: "mon-han", name: "MÓN HÀN QUỐC", emoji: "🥩", image: "/dishes/mon-han.jpg", vibes: ["sang", "nhau"], color: "#A32D2D", meta: "Tối · ~250k · Hẹn hò / nhóm", priceRange: "premium", timeOfDay: ["dinner"], group: "group", region: "all" },
  { id: "sushi", name: "SUSHI / SASHIMI", emoji: "🍣", image: "/dishes/sushi.jpg", vibes: ["sang"], color: "#0064E0", meta: "Trưa/tối · ~250k · Hẹn hò", priceRange: "premium", timeOfDay: ["lunch", "dinner"], group: "couple", region: "all" },
  { id: "ga-ran", name: "GÀ RÁN GIÒN", emoji: "🍗", image: "/dishes/ga-ran.jpg", vibes: ["nhanh", "nhau"], color: "#E5484D", meta: "Tối · ~80k · KFC vibe", priceRange: "medium", timeOfDay: ["lunch", "dinner", "snack"], group: "group", region: "all" },
  { id: "xien-ban", name: "XIÊN BẨN", emoji: "🍢", image: "/dishes/xien-ban.jpg", vibes: ["nhanh", "nhau"], color: "#993C1D", meta: "Chiều/tối · ~30k · Đứng đường ăn vặt", priceRange: "cheap", timeOfDay: ["snack", "dinner"], group: "group", region: "all" },

  // ===== VIỆT TRUYỀN THỐNG =====
  { id: "pho-bo", name: "PHỞ BÒ", emoji: "🍲", image: "/dishes/pho-bo.jpg", vibes: ["nhanh"], color: "#993C1D", meta: "Sáng/tối · ~55k · Truyền thống", priceRange: "medium", timeOfDay: ["morning", "lunch", "dinner"], group: "any", region: "bac" },
  { id: "bun-cha", name: "BÚN CHẢ HÀ NỘI", emoji: "🍢", image: "/dishes/bun-cha.jpg", vibes: ["nhanh"], color: "#993C1D", meta: "Trưa · ~55k · Hà Nội chuẩn", priceRange: "medium", timeOfDay: ["lunch"], group: "any", region: "bac" },
  { id: "bun-bo-hue", name: "BÚN BÒ HUẾ", emoji: "🍜", image: "/dishes/bun-bo-hue.jpg", vibes: ["cay"], color: "#A32D2D", meta: "Trưa · ~55k · Đậm đà miền Trung", priceRange: "medium", timeOfDay: ["morning", "lunch", "dinner"], group: "any", region: "trung" },
  { id: "com-tam", name: "CƠM TẤM SƯỜN", emoji: "🍚", image: "/dishes/com-tam.jpg", vibes: ["nhanh"], color: "#854F0B", meta: "Trưa · ~50k · No lâu", priceRange: "cheap", timeOfDay: ["morning", "lunch", "dinner"], group: "any", region: "nam" },
  { id: "hu-tieu", name: "HỦ TIẾU", emoji: "🍜", image: "/dishes/hu-tieu.jpg", vibes: ["nhanh"], color: "#993C1D", meta: "Sáng · ~50k · Đậm đà", priceRange: "medium", timeOfDay: ["morning", "lunch"], group: "any", region: "nam" },
  { id: "goi-cuon", name: "GỎI CUỐN TÔM THỊT", emoji: "🌯", image: "/dishes/goi-cuon.jpg", vibes: ["mat", "nhanh"], color: "#3B6D11", meta: "Trưa · ~45k · Thanh mát", priceRange: "cheap", timeOfDay: ["lunch", "snack"], group: "any", region: "nam" },
  { id: "com-ga", name: "CƠM GÀ NHA TRANG", emoji: "🍗", image: "/dishes/com-ga.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Trưa · ~65k · Đầy đặn", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "nam" },
  { id: "mi-quang", name: "MÌ QUẢNG", emoji: "🍜", image: "/dishes/mi-quang.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Trưa · ~50k · Đặc sản Quảng Nam", priceRange: "medium", timeOfDay: ["lunch"], group: "any", region: "trung" },
  { id: "banh-mi", name: "BÁNH MÌ SÀI GÒN", emoji: "🥖", image: "/dishes/banh-mi.jpg", vibes: ["nhanh"], color: "#854F0B", meta: "Sáng/trưa · ~30k · Tiện", priceRange: "cheap", timeOfDay: ["morning", "lunch", "snack"], group: "solo", region: "nam" },
  { id: "banh-mi-bo-com", name: "BÁNH MÌ BƠ CỐM", emoji: "🥖", image: "/dishes/banh-mi-bo-com.jpg", vibes: ["nhanh"], color: "#3B6D11", meta: "Sáng/chiều · ~35-50k · Bơ cốm thơm béo", priceRange: "cheap", timeOfDay: ["morning", "lunch", "snack"], group: "solo", region: "nam" },
  { id: "banh-cuon", name: "BÁNH CUỐN TÂY SƠN", emoji: "🥟", image: "/dishes/banh-cuon-tay-son.jpg", vibes: ["nhanh"], color: "#854F0B", meta: "Sáng/trưa · ~50k · Bánh cuốn nóng", priceRange: "cheap", timeOfDay: ["morning", "lunch"], group: "any", region: "all" },
  { id: "nem-nuong", name: "NEM NƯỚNG NHA TRANG", emoji: "🌯", image: "/dishes/nem-nuong.jpg", vibes: ["nhanh"], color: "#A32D2D", meta: "Trưa/chiều · ~70k · Cuốn rau giòn", priceRange: "medium", timeOfDay: ["lunch", "dinner", "snack"], group: "any", region: "trung" },
  { id: "bo-ne", name: "BÁNH MÌ CHẢO / BÒ NÉ", emoji: "🥩", image: "/dishes/bo-ne.jpg", vibes: ["nhanh"], color: "#A32D2D", meta: "Sáng/trưa · ~60-90k · Chảo nóng giòn", priceRange: "medium", timeOfDay: ["morning", "lunch"], group: "any", region: "all" },
  { id: "banh-can", name: "BÁNH CĂN", emoji: "🥞", image: "/dishes/banh-can.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Sáng/chiều · ~30-50k · Đặc sản Phan Rang / Đà Lạt", priceRange: "cheap", timeOfDay: ["morning", "snack", "dinner"], group: "any", region: "trung" },

  // ===== HÀ NỘI ĐẶC SẢN =====
  { id: "pho-cuon", name: "PHỞ CUỐN", emoji: "🌯", image: "/dishes/pho-cuon.jpg", vibes: ["nhanh", "mat"], color: "#3B6D11", meta: "Trưa/tối · ~50k · Đặc sản phố Ngũ Xã", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "bac" },
  { id: "bun-ngan", name: "BÚN NGAN", emoji: "🦆", image: "/dishes/bun-ngan.jpg", vibes: ["nhanh"], color: "#993C1D", meta: "Sáng/trưa · ~50-70k · Bún ngan Hà Nội", priceRange: "medium", timeOfDay: ["morning", "lunch"], group: "any", region: "bac" },
  { id: "com-rang-dua-bo", name: "CƠM RANG DƯA BÒ", emoji: "🍳", image: "/dishes/com-rang-dua-bo.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Trưa · ~60k · Đặc trưng Hà Nội", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "bac" },
  { id: "banh-goi", name: "BÁNH GỐI", emoji: "🥟", image: "/dishes/banh-goi.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Chiều · ~15-25k · Ăn vặt phố cổ", priceRange: "cheap", timeOfDay: ["snack", "dinner"], group: "any", region: "bac" },
  { id: "bun-thang", name: "BÚN THANG", emoji: "🍜", image: "/dishes/bun-thang.jpg", vibes: ["sang", "nhanh"], color: "#F5A524", meta: "Sáng/trưa · ~70-90k · Tinh tế Hà Nội", priceRange: "medium", timeOfDay: ["morning", "lunch"], group: "any", region: "bac" },
  { id: "cha-ca-la-vong", name: "CHẢ CÁ LÃ VỌNG", emoji: "🐟", image: "/dishes/cha-ca-la-vong.jpg", vibes: ["sang"], color: "#F5A524", meta: "Trưa/tối · ~150-200k · Đặc sản phố Chả Cá", priceRange: "premium", timeOfDay: ["lunch", "dinner"], group: "any", region: "bac" },

  // ===== Ý / WESTERN =====
  { id: "pizza", name: "PIZZA", emoji: "🍕", image: "/dishes/pizza.jpg", vibes: ["nhau", "sang"], color: "#A32D2D", meta: "Tối · ~150k · Đi nhóm", priceRange: "premium", timeOfDay: ["lunch", "dinner"], group: "group", region: "all" },
  { id: "mi-y", name: "MÌ Ý", emoji: "🍝", image: "/dishes/mi-y.jpg", vibes: ["sang"], color: "#A32D2D", meta: "Trưa/tối · ~110k · Sốt thịt bò", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "couple", region: "all" },
  { id: "burger", name: "BURGER MỸ", emoji: "🍔", image: "/dishes/burger.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Tối · ~90k · Mỹ", priceRange: "medium", timeOfDay: ["lunch", "dinner", "snack"], group: "solo", region: "all" },
  { id: "jollibee", name: "JOLLIBEE", emoji: "🐝", image: "/dishes/jollibee.jpg", vibes: ["nhanh"], color: "#E5484D", meta: "Trưa/tối · ~70-120k · Combo gà & mì Ý", priceRange: "medium", timeOfDay: ["lunch", "dinner", "snack"], group: "any", region: "all" },

  // ===== NHẬT =====
  { id: "ramen", name: "RAMEN", emoji: "🍜", image: "/dishes/ramen.jpg", vibes: ["nhanh", "sang"], color: "#A32D2D", meta: "Trưa/tối · ~110k · Mì Nhật chuẩn vị", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "all" },
  { id: "do-an-nhat", name: "ĐỒ ĂN NHẬT BẢN", emoji: "🍣", image: "/dishes/do-an-nhat.jpg", vibes: ["sang", "nhau"], color: "#A32D2D", meta: "Trưa/tối · ~200-600k · Sushi · Izakaya · Yakiniku", priceRange: "premium", timeOfDay: ["lunch", "dinner"], group: "couple", region: "all" },
  { id: "mi-udon", name: "MÌ UDON", emoji: "🍜", image: "/dishes/mi-udon.jpg", vibes: ["nhanh"], color: "#854F0B", meta: "Trưa · ~85k · Mì xào Nhật", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "all" },

  // ===== LẨU / NHẬU =====
  { id: "lau-ca", name: "LẨU CÁ 69K", emoji: "🍲", image: "/dishes/lau-ca.jpg", vibes: ["nhau"], color: "#A32D2D", meta: "Tối · ~69k · Lẩu giá sinh viên", priceRange: "cheap", timeOfDay: ["dinner"], group: "group", region: "nam" },
  { id: "dookki", name: "DOOKKI", emoji: "🌶️", image: "/dishes/dookki.jpg", vibes: ["cay", "nhau"], color: "#E5484D", meta: "Trưa/tối · ~199k buffet · Tokbokki Hàn Quốc", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "group", region: "all" },
  { id: "mi-tuong-den", name: "MÌ TƯƠNG ĐEN", emoji: "🍜", image: "/dishes/mi-tuong-den.jpg", vibes: ["nhanh"], color: "#1c1e21", meta: "Trưa/tối · ~80-120k · Jajangmyeon Hàn Quốc", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "all" },
  { id: "kho-muc", name: "KHÔ MỰC CHIÊN BƠ TỎI", emoji: "🦑", image: "/dishes/kho-muc.jpg", vibes: ["nhau", "nhanh"], color: "#854F0B", meta: "Chiều/tối · ~80-150k · Nhậu lai rai", priceRange: "medium", timeOfDay: ["snack", "dinner"], group: "group", region: "all" },
  { id: "goi-sua", name: "GỎI SỨA", emoji: "🪼", image: "/dishes/goi-sua.jpg", vibes: ["mat", "nhau"], color: "#3B6D11", meta: "Chiều/tối · ~100k · Hải sản giòn", priceRange: "medium", timeOfDay: ["snack", "dinner"], group: "group", region: "nam" },
  { id: "oc", name: "ỐC SÀI GÒN", emoji: "🐚", image: "/dishes/oc-sai-gon.jpg", vibes: ["nhau", "cay"], color: "#993C1D", meta: "Tối · ~150k · Nhậu hải sản", priceRange: "medium", timeOfDay: ["dinner"], group: "group", region: "nam" },

  // ===== THÁI =====
  { id: "pad-thai", name: "MÓN THÁI", emoji: "🍝", image: "/dishes/pad-thai.jpg", vibes: ["cay"], color: "#BA7517", meta: "Trưa · ~95k · Pad Thai / Tom Yum", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "all" },

  // ===== TRUNG QUỐC =====
  { id: "dimsum", name: "DIMSUM", emoji: "🥟", image: "/dishes/dimsum.jpg", vibes: ["sang"], color: "#F5A524", meta: "Trưa · ~150k · Hấp Hồng Kông", priceRange: "medium", timeOfDay: ["morning", "lunch"], group: "group", region: "all" },

  // ===== STREET FOOD / TRENDY =====
  { id: "banh-dong-xu", name: "BÁNH ĐỒNG XU", emoji: "🪙", image: "/dishes/banh-dong-xu.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Chiều · ~30k · Trend TikTok", priceRange: "cheap", timeOfDay: ["snack"], group: "any", region: "all" },
  { id: "mi-tron-kho", name: "MÌ TRỘN KHÔ", emoji: "🍜", image: "/dishes/mi-tron-kho.jpg", vibes: ["cay", "nhanh"], color: "#E5484D", meta: "Trưa/tối · ~40k · Sinh viên", priceRange: "cheap", timeOfDay: ["lunch", "dinner", "snack"], group: "solo", region: "all" },
  { id: "tacos", name: "TACOS", emoji: "🌮", image: "/dishes/tacos.jpg", vibes: ["nhanh", "nhau"], color: "#BA7517", meta: "Tối · ~120k · Mexico fusion", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "group", region: "all" },
  { id: "nem-chua-ran", name: "NEM CHUA RÁN", emoji: "🍢", image: "/dishes/nem-chua-ran.jpg", vibes: ["nhanh", "nhau"], color: "#BA7517", meta: "Chiều · ~20-30k · Ăn vặt Hà Nội", priceRange: "cheap", timeOfDay: ["snack", "dinner"], group: "group", region: "bac" },
  { id: "khoai-chien-soi", name: "KHOAI CHIÊN SỢI DÀI", emoji: "🍟", image: "/dishes/khoai-chien-soi.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Chiều · ~25k · Trend kéo sợi", priceRange: "cheap", timeOfDay: ["snack"], group: "any", region: "all" },
  { id: "lap-xuong", name: "LẠP XƯỞNG NƯỚNG ĐÁ", emoji: "🌭", image: "/dishes/lap-xuong.jpg", vibes: ["nhanh", "nhau"], color: "#A32D2D", meta: "Chiều/tối · ~15-30k · Trend Hà Khẩu", priceRange: "cheap", timeOfDay: ["snack", "dinner"], group: "any", region: "all" },
  { id: "banh-trang-nuong", name: "BÁNH TRÁNG NƯỚNG ĐÀ LẠT", emoji: "🥞", image: "/dishes/banh-trang-nuong.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Chiều · ~25-40k · Pizza Việt", priceRange: "cheap", timeOfDay: ["snack", "dinner"], group: "any", region: "all" },
  { id: "trung-cut-u-muoi-thao-moc", name: "TRỨNG CÚT Ủ MUỐI THẢO MỘC", emoji: "🥚", image: "/dishes/trung-cut-u-muoi.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Chiều · hotrend · Ship Q4 free", priceRange: "cheap", timeOfDay: ["snack"], group: "any", region: "all" },
  {id: "lau-ga-la-e", name: "LẨU GÀ LÁ É", emoji: "🍲", image: "/dishes/lau-ga-la-e.jpg", vibes: ["nhau"], color: "#A32D2D", meta: "Tối · ~150k · Lẩu gà lá é thơm nức", priceRange: "medium", timeOfDay: ["dinner"], group: "group", region: "nam" },
  {id:"banh-trang-tron", name: "BÁNH TRÁNG TRỘN", emoji: "🥗", image: "/dishes/banh-trang-tron.jpg", vibes: ["nhanh"], color: "#3B6D11", meta: "Chiều · ~30k · Bánh tráng trộn Sài Gòn", priceRange: "cheap", timeOfDay: ["snack"], group: "any", region: "nam" },
  {id:"bun-thit-nuong", name: "BÚN THỊT NƯỚNG", emoji: "🍜", image: "/dishes/bun-thit-nuong.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Trưa · ~50k · Bún thịt nướng Sài Gòn", priceRange: "medium", timeOfDay: ["lunch"], group: "any", region: "nam" },
  {id:"sup-cua", name: "SÚP CUA", emoji: "🦀", image: "/dishes/sup-cua.jpg", vibes: ["sang"], color: "#A32D2D", meta: "Trưa/tối · ~120k · Súp cua thơm ngon", priceRange: "medium", timeOfDay: ["lunch", "dinner"], group: "any", region: "all" },
  {id:"banh-xeo-banh-khot", name: "BÁNH XÈO / BÁNH KHỌT", emoji: "🥞", image: "/dishes/banh-xeo.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Trưa · ~50k · Bánh xèo miền Nam", priceRange: "medium", timeOfDay: ["lunch"], group: "any", region: "nam" },
  {id:"ga-nuong", name: "GÀ NƯỚNG", emoji: "🍗", image: "/dishes/ga-nuong.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Tối · ~100k · Gà nướng thơm ngon", priceRange: "medium", timeOfDay: ["dinner"], group: "any", region: "all" },
  {id:"banh-tom-ho-tay", name: "BÁNH TÔM HỒ TÂY", emoji: "🍤", image: "/dishes/banh-tom-ho-tay.jpg", vibes: ["nhanh"], color: "#BA7517", meta: "Trưa · ~50k · Bánh tôm giòn rụm", priceRange: "medium", timeOfDay: ["lunch"], group: "any", region: "bac" },
  {id:"xoi", name: "XÔI", emoji: "🍚", image: "/dishes/xoi.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Chiều · ~20k · Xôi Việt Nam", priceRange: "cheap", timeOfDay: ["snack"], group: "any", region: "all" },
  {id:"lau-tu-chon", name: "LẨU TỰ CHỌN", emoji: "🍲", image: "/dishes/lau-tu-chon.jpg", vibes: ["nhau"], color: "#A32D2D", meta: "Tối · ~150k · Lẩu tự chọn nhiều topping", priceRange: "medium", timeOfDay: ["dinner"], group: "group", region: "all" },
  {id:"banh-beo-bot-loc", name: "BÁNH BÈO / BỘT LỌC", emoji: "🥟", image: "/dishes/banh-beo-bot-loc.jpg", vibes: ["nhanh"], color: "#854F0B", meta: "Trưa · ~30k · Bánh bèo bột lọc miền Trung", priceRange: "cheap", timeOfDay: ["lunch"], group: "any", region: "trung" },
  {id:"bun-rieu", name:"BÚN RIÊU", emoji:"🍜", image:"/dishes/bun-rieu.jpg", vibes:["mat"], color:"#D94F30", meta:"Sáng/Trưa · ~30k · Bún riêu cua Hà Nội", priceRange:"cheap", timeOfDay:["morning","lunch"], group:"any", region:"bac" },
  {id:"banh-duc-nong", name:"BÁNH ĐÚC NÓNG", emoji:"🥣", image:"/dishes/banh-duc-nong.jpg", vibes:["nhanh"], color:"#C49A6C", meta:"Chiều/Tối · ~20k · Bánh đúc nóng thịt băm", priceRange:"cheap", timeOfDay:["snack","dinner"], group:"any", region:"bac" },
  {id:"mien-tron", name:"MIẾN TRỘN", emoji:"🍲", image:"/dishes/mien-tron.jpg", vibes:["nhanh"], color:"#E0B84C", meta:"Trưa · ~35k · Miến gà sinh viên (ĐH Kiến Trúc)", priceRange:"cheap", timeOfDay:["lunch"], group:"any", region:"bac" },
  {id:"chao-long", name:"CHÁO LÒNG", emoji:"🍚", image:"/dishes/chao-long.jpg", vibes:["sang"], color:"#8B5E3C", meta:"Sáng · ~30k · Cháo lòng truyền thống", priceRange:"cheap", timeOfDay:["morning"], group:"any", region:"all" },
  {id:"ha-cao", name:"HÁ CẢO", emoji:"🥟", image:"/dishes/ha-cao.jpg", vibes:["nhanh"], color:"#F2C94C", meta:"Chiều · ~25k · Há cảo hấp/chiên", priceRange:"cheap", timeOfDay:["snack"], group:"any", region:"all" }, { id: "bingsu", name: "BINGSU HÀN", emoji: "🍧", image: "/dishes/bingsu.jpg", vibes: ["mat", "sang"], color: "#0064E0", meta: "Chiều · ~120k · Đá bào Hàn", priceRange: "medium", timeOfDay: ["snack"], group: "couple", region: "all" },
  {id:"bun-dau", name:"BÚN ĐẬU MẮM TÔM", emoji:"🍱", image:"/dishes/bun-dau.jpg", vibes:["nhau"], color:"#3B6D11", meta:"Trưa/tối · ~50k · Quốc dân Hà Nội", priceRange:"cheap", timeOfDay:["lunch","dinner"], group:"group", region:"bac" },
  {id:"bun-mam", name:"BÚN MẮM", emoji:"🍜", image:"/dishes/bun-mam.jpg", vibes:["cay"], color:"#993C1D", meta:"Trưa · ~60k · Đậm mùi miền Tây", priceRange:"medium", timeOfDay:["lunch"], group:"any", region:"nam" },
  {id:"bo-la-lot", name:"BÒ LÁ LỐT", emoji:"🥩", image:"/dishes/bo-la-lot.jpg", vibes:["nhau"], color:"#854F0B", meta:"Chiều/tối · ~70k · Nướng thơm", priceRange:"medium", timeOfDay:["snack","dinner"], group:"group", region:"nam" },
  {id:"donut", name: "DONUT", emoji: "🍩", image: "/dishes/donut-caramel.jpg", vibes: ["sang"], color: "#BA7517", meta: "Chiều · ~45k · Bánh hot 2025", priceRange: "medium", timeOfDay: ["snack"], group: "solo", region: "all" },

  // ===== TREND TIKTOK 2026 =====
  { id: "khuc-bach-sau-rieng", name: "KHÚC BẠCH SẦU RIÊNG", emoji: "🍮", image: "/dishes/khuc-bach-sau-rieng.jpg", vibes: ["mat", "sang"], color: "#F2C94C", meta: "Chiều · ~45k · Phô mai dẻo + sầu riêng", priceRange: "cheap", timeOfDay: ["snack", "dinner"], group: "couple", region: "nam" },
  { id: "lau-kho-qua-suon-chia", name: "LẨU KHỔ QUA SƯỜN CHÌA", emoji: "🥬", image: "/dishes/lau-kho-qua-suon-chia.jpg", vibes: ["nhau"], color: "#3B6D11", meta: "Tối · ~150-200k · Đắng mà ghiền", priceRange: "medium", timeOfDay: ["dinner"], group: "group", region: "nam" },
  { id: "sushi-pop", name: "SUSHI POP", emoji: "🍣", image: "/dishes/sushi-pop.jpg", vibes: ["nhanh", "sang"], color: "#E5484D", meta: "Trưa/chiều · ~80-150k · Sushi mini handheld", priceRange: "medium", timeOfDay: ["lunch", "snack"], group: "couple", region: "bac" },
  { id: "muc-trung-cuon", name: "MỰC TRỨNG CUỐN RAU MUỐNG", emoji: "🦑", image: "/dishes/muc-trung-cuon.jpg", vibes: ["nhau", "nhanh"], color: "#D94F30", meta: "Tối · ~120-180k · Mực trứng nướng cuốn rau muống chấm muối ớt", priceRange: "medium", timeOfDay: ["snack", "dinner"], group: "group", region: "nam" },
  { id: "lau-cu-lao", name: "LẨU CÙ LAO", emoji: "🍲", image: "/dishes/lau-cu-lao.jpg", vibes: ["nhau"], color: "#A32D2D", meta: "Tối · ~200-300k · Lẩu cù lao miền Tây nồi than", priceRange: "medium", timeOfDay: ["dinner"], group: "group", region: "nam" },
  { id: "malatang", name: "MALATANG XIÊN CAY", emoji: "🌶️", image: "/dishes/malatang.jpg", vibes: ["cay", "nhanh"], color: "#E5484D", meta: "Trưa/tối · ~80-150k · Lẩu xiên cay tự chọn Trung Hoa", priceRange: "medium", timeOfDay: ["lunch", "snack", "dinner"], group: "group", region: "all" },
  { id: "goi-ga-mang-cut", name: "GỎI GÀ MĂNG CỤT XANH", emoji: "🥗", image: "/dishes/goi-ga-mang-cut.jpg", vibes: ["mat", "sang"], color: "#3B6D11", meta: "Trưa · ~120-180k · Gỏi gà trộn măng cụt non", priceRange: "medium", timeOfDay: ["lunch", "snack"], group: "any", region: "nam" },
  { id: "dau-hu-thui", name: "ĐẬU HỦ THÚI", emoji: "🧆", image: "/dishes/dau-hu-thui.jpg", vibes: ["nhau", "nhanh"], color: "#854F0B", meta: "Chiều · ~30-50k · Đậu hũ thúi chiên giòn chấm sốt", priceRange: "cheap", timeOfDay: ["snack"], group: "group", region: "all" },
  { id: "com-chay-cha-bong", name: "CƠM CHÁY CHÀ BÔNG", emoji: "🍘", image: "/dishes/com-chay-cha-bong.jpg", vibes: ["nhanh"], color: "#F5A524", meta: "Chiều · ~25-40k · Cơm cháy giòn chà bông mỡ hành", priceRange: "cheap", timeOfDay: ["snack"], group: "any", region: "nam" },
];

export const DISH_BY_ID: Record<string, Dish> = Object.fromEntries(
  DISHES.map((d) => [d.id, d]),
);
