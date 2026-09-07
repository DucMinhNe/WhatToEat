export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: "Hôm nay ăn gì khi không nghĩ ra món?",
    a: "Mở Ăn Gì Đây, vuốt deck món như Tinder — chỉ vài lần là ra được món hợp khẩu vị. Mỗi món có ảnh, mô tả vibe (cay, nhậu, nhanh, sang) và mức giá để bạn quyết nhanh. Không cần đăng ký, không cần tải app.",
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
    a: "Crawl từ Google Maps (rating, địa chỉ, giờ mở cửa) kết hợp lọc thủ công các quán có rating ≥ 4.0 và đủ review. Web cập nhật định kỳ. Nếu thấy quán đã đóng hoặc thông tin sai, mail ducminhldm@gmail.com để báo lại.",
  },
];
