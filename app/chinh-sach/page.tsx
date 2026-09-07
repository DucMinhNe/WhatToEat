import type { Metadata } from "next";
import Link from "next/link";
import StaticPageShell from "@/components/StaticPageShell";
import {
  breadcrumbJsonLd,
  CONTACT_EMAIL,
  CORE_ROUTES,
  privacyPageJsonLd,
  routeMetadata,
} from "@/lib/site";

export const metadata: Metadata = routeMetadata(
  CORE_ROUTES.find((r) => r.path === "/chinh-sach")!,
);

const LAST_UPDATED_ISO = "2026-05-04";
const LAST_UPDATED = "04/05/2026";

const sections = [
  {
    id: "thong-tin-thu-thap",
    heading: "1. Thông tin Ăn Gì Đây thu thập",
    body: [
      "Ăn Gì Đây không yêu cầu đăng ký tài khoản, không thu thập tên, số điện thoại hay địa chỉ email khi bạn dùng web. Tụi mình chỉ thu thập đúng những gì cần thiết để web chạy được:",
    ],
    list: [
      "Vị trí địa lý (chỉ khi bạn chủ động bấm cho phép) — dùng để sắp xếp danh sách quán theo khoảng cách.",
      "Dữ liệu kỹ thuật ẩn danh: loại trình duyệt, kích thước màn hình, ngôn ngữ — dùng để cải thiện trải nghiệm.",
      "Lựa chọn của bạn (món đã vuốt thích) lưu cục bộ trên trình duyệt qua localStorage, không gửi về máy chủ.",
    ],
  },
  {
    id: "vi-tri-gps",
    heading: "2. Cách xử lý vị trí GPS",
    body: [
      "Vị trí GPS chỉ được dùng tại thời điểm bạn yêu cầu để tính khoảng cách từ bạn đến các quán gợi ý. Tụi mình KHÔNG lưu lại vị trí của bạn lên máy chủ, KHÔNG chia sẻ với bên thứ ba và KHÔNG dùng cho mục đích tiếp thị.",
      "Bạn có thể bấm vào nút vị trí trên đầu trang bất kỳ lúc nào để đổi hoặc xóa quyền truy cập. Trong cài đặt trình duyệt, bạn cũng có thể tắt hoàn toàn quyền truy cập vị trí của angiday.xyz.",
    ],
  },
  {
    id: "cookie",
    heading: "3. Cookie và lưu trữ cục bộ",
    body: [
      "Ăn Gì Đây dùng localStorage và sessionStorage của trình duyệt để ghi nhớ các tuỳ chọn cá nhân (ví dụ: vị trí gần đây, các món đã thấy) nhằm mang lại trải nghiệm liền mạch khi bạn quay lại. Đây là dữ liệu lưu cục bộ trên thiết bị của bạn, không phải cookie tracking.",
      "Tụi mình không dùng cookie quảng cáo, không gắn pixel theo dõi của Facebook, không bán hay chia sẻ dữ liệu với mạng quảng cáo nào.",
    ],
  },
  {
    id: "phan-tich",
    heading: "4. Phân tích lưu lượng",
    body: [
      "Để biết web có chạy ổn không, có lỗi ở đâu không, tụi mình có thể dùng các công cụ phân tích ẩn danh (như Vercel Analytics hoặc Google Search Console). Các công cụ này KHÔNG nhận dạng cá nhân bạn — chỉ thấy dữ liệu tổng hợp như số lượt truy cập, trang được xem nhiều, từ khoá tìm kiếm.",
    ],
  },
  {
    id: "ben-thu-ba",
    heading: "5. Liên kết đến bên thứ ba",
    body: [
      "Trang quán có thể chứa link tới Google Maps, ứng dụng giao đồ ăn (ShopeeFood, GrabFood, beFood) hoặc fanpage Facebook của quán. Khi bạn bấm vào, bạn rời khỏi angiday.xyz và áp dụng chính sách của bên đó. Tụi mình không chịu trách nhiệm về nội dung hoặc dữ liệu họ thu thập.",
    ],
  },
  {
    id: "dieu-khoan",
    heading: "6. Điều khoản sử dụng",
    body: [
      "Ăn Gì Đây là công cụ gợi ý mang tính tham khảo. Thông tin về món, quán, giá, giờ mở cửa được cập nhật thủ công nên có thể chưa khớp 100% với thực tế. Khuyến khích bạn xác nhận lại với quán trước khi đi xa.",
      "Bạn không được sao chép toàn bộ dữ liệu của angiday.xyz cho mục đích thương mại nếu chưa có sự đồng ý bằng văn bản. Sử dụng thông thường (vào web, dùng tính năng, chia sẻ link) thì hoàn toàn miễn phí và tự do.",
    ],
  },
  {
    id: "tre-em",
    heading: "7. Trẻ em",
    body: [
      "Web không hướng tới đối tượng dưới 13 tuổi và không cố ý thu thập dữ liệu của trẻ em. Nếu bạn là phụ huynh và phát hiện con mình đã chia sẻ dữ liệu cá nhân qua web, vui lòng liên hệ để tụi mình xoá ngay.",
    ],
  },
  {
    id: "thay-doi",
    heading: "8. Thay đổi chính sách",
    body: [
      "Chính sách này có thể được cập nhật khi web bổ sung tính năng mới. Phiên bản mới sẽ được đăng tại đây kèm ngày cập nhật ở đầu trang. Việc tiếp tục sử dụng angiday.xyz sau khi thay đổi đồng nghĩa bạn chấp nhận phiên bản mới.",
    ],
  },
];

export default function ChinhSachPage() {
  const jsonLd = [
    privacyPageJsonLd(LAST_UPDATED_ISO),
    breadcrumbJsonLd([
      { name: "Trang chủ", path: "/" },
      { name: "Chính sách", path: "/chinh-sach" },
    ]),
  ];

  return (
    <StaticPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="seo-section" aria-labelledby="policy-heading">
        <div className="mx-auto max-w-[900px] px-5 md:px-10 py-14 md:py-20">
          <div className="seo-hero">
            <span className="eyebrow eyebrow-blue">Chính sách</span>
            <h1
              id="policy-heading"
              className="display mt-3 text-[2rem] md:text-[3rem] text-ink"
            >
              Chính sách bảo mật & điều khoản sử dụng.
            </h1>
            <p className="mt-4 text-[1rem] md:text-[1.1rem] text-ink-3 leading-7">
              Tụi mình tin một câu đơn giản: dữ liệu của bạn là của bạn. Trang này mô tả rõ Ăn
              Gì Đây thu thập gì, dùng vào việc gì, và không làm gì.
            </p>
            <p className="mt-3 text-[0.85rem] text-ink-4">
              Cập nhật lần cuối: <strong>{LAST_UPDATED}</strong>
            </p>
          </div>

          <nav
            aria-label="Mục lục"
            className="mt-8 md:mt-10 card-flat p-5 md:p-6"
          >
            <span className="eyebrow">Mục lục</span>
            <ol className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-[0.95rem] text-ink-2">
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="hover:text-blue transition-colors">
                    {s.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-8 md:mt-10 space-y-8 md:space-y-10">
            {sections.map((s) => (
              <article key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="display text-[1.4rem] md:text-[1.7rem] text-ink">
                  {s.heading}
                </h2>
                <div className="mt-3 space-y-3 text-ink-3 leading-7 text-[0.98rem]">
                  {s.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                  {s.list && (
                    <ul className="list-disc list-outside pl-5 space-y-1.5">
                      {s.list.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 card-flat p-6 md:p-8">
            <span className="eyebrow">Câu hỏi?</span>
            <h2 className="display mt-2 text-[1.4rem] md:text-[1.7rem] text-ink">
              Bạn muốn yêu cầu xoá dữ liệu hay khiếu nại?
            </h2>
            <p className="mt-3 text-ink-3 leading-7">
              Gửi email tới{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-blue hover:text-blue-hover underline"
              >
                {CONTACT_EMAIL}
              </a>{" "}
              kèm mô tả ngắn — tụi mình phản hồi trong 48 giờ. Xem thêm tại{" "}
              <Link href="/lien-he" className="text-blue hover:text-blue-hover underline">
                trang liên hệ
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </StaticPageShell>
  );
}
