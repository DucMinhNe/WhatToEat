import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Store, Bug, Sparkles } from "lucide-react";
import StaticPageShell from "@/components/StaticPageShell";
import {
  breadcrumbJsonLd,
  contactPageJsonLd,
  CONTACT_EMAIL,
  CORE_ROUTES,
  routeMetadata,
} from "@/lib/site";

export const metadata: Metadata = routeMetadata(
  CORE_ROUTES.find((r) => r.path === "/lien-he")!,
);

const purposes = [
  {
    icon: Store,
    title: "Đăng quán ăn",
    text: "Bạn là chủ quán muốn xuất hiện trên Ăn Gì Đây? Gửi tên quán, địa chỉ, menu món chính, giá tham khảo. Hoàn toàn miễn phí.",
  },
  {
    icon: Sparkles,
    title: "Đề xuất món mới",
    text: "Có món bạn nghĩ nhiều người cần biết nhưng web chưa có? Gửi tên món, mô tả ngắn, kèm hình thì càng tốt.",
  },
  {
    icon: Bug,
    title: "Báo lỗi / phản hồi",
    text: "Web hiện sai vị trí, sai giờ mở cửa, sai giá, hình bị lỗi? Chụp màn hình gửi qua email — tụi mình xử lý trong 1-2 ngày.",
  },
  {
    icon: MessageCircle,
    title: "Hợp tác truyền thông",
    text: "Báo chí, blogger, podcast, sự kiện ẩm thực — gửi đề xuất qua email và mô tả ngắn về dự án của bạn.",
  },
];

export default function LienHePage() {
  const jsonLd = [
    contactPageJsonLd(),
    breadcrumbJsonLd([
      { name: "Trang chủ", path: "/" },
      { name: "Liên hệ", path: "/lien-he" },
    ]),
  ];

  return (
    <StaticPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="seo-section" aria-labelledby="contact-heading">
        <div className="mx-auto max-w-[1100px] px-5 md:px-10 py-14 md:py-20">
          <div className="seo-hero">
            <span className="eyebrow eyebrow-blue">Liên hệ</span>
            <h1
              id="contact-heading"
              className="display mt-3 text-[2rem] md:text-[3.4rem] text-ink max-w-3xl"
            >
              Gửi tin nhắn cho Ăn Gì Đây — tụi mình đọc hết.
            </h1>
            <p className="mt-4 text-[1rem] md:text-[1.12rem] text-ink-3 leading-7 max-w-3xl">
              Mọi góp ý, báo lỗi, đề xuất món, đăng quán ăn hay hợp tác đều gửi về một địa chỉ
              email duy nhất. Tụi mình thường phản hồi trong vòng 24-48 giờ.
            </p>
          </div>

          <div className="mt-8 md:mt-10 grid md:grid-cols-[1.1fr_0.9fr] gap-5 md:gap-8">
            <article className="card-flat p-6 md:p-8">
              <span className="eyebrow">Email chính</span>
              <h2 className="display mt-3 text-[1.6rem] md:text-[2rem] text-ink">
                Cách nhanh nhất để liên hệ
              </h2>
              <p className="mt-3 text-ink-3 leading-7">
                Email là kênh được kiểm tra mỗi ngày. Vui lòng ghi rõ chủ đề (đăng quán, báo lỗi,
                hợp tác...) ở dòng tiêu đề để tụi mình xử lý nhanh hơn.
              </p>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("[angiday] ")}`}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue text-white font-semibold px-5 py-3 hover:bg-blue-hover transition-colors"
              >
                <Mail size={16} strokeWidth={2.4} />
                {CONTACT_EMAIL}
              </a>
            </article>

            <article className="card-flat p-6 md:p-8">
              <span className="eyebrow">Vị trí</span>
              <h2 className="display mt-3 text-[1.6rem] md:text-[2rem] text-ink">
                Cơ sở vận hành
              </h2>
              <ul className="mt-3 space-y-2 text-ink-3 leading-7">
                <li className="flex items-start gap-2">
                  <MapPin size={16} className="mt-1 text-blue shrink-0" strokeWidth={2.2} />
                  <span>TP. Hồ Chí Minh, Việt Nam</span>
                </li>
                <li className="flex items-start gap-2">
                  <Mail size={16} className="mt-1 text-blue shrink-0" strokeWidth={2.2} />
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-ink hover:text-blue transition-colors break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
              </ul>
              <p className="mt-4 text-[0.9rem] text-ink-4 leading-6">
                Ăn Gì Đây là dự án cá nhân, không có tổng đài điện thoại. Email là kênh duy nhất
                để đảm bảo mọi yêu cầu đều được lưu và phản hồi.
              </p>
            </article>
          </div>

          <div id="ly-do-lien-he" className="mt-10 md:mt-14">
            <span className="eyebrow">Bạn muốn liên hệ vì?</span>
            <h2 className="display mt-3 text-[1.8rem] md:text-[2.4rem] text-ink max-w-3xl">
              Bốn trường hợp tụi mình hay nhận được nhất.
            </h2>
          </div>
          <div className="seo-grid mt-6 md:mt-8">
            {purposes.map(({ icon: Icon, title, text }) => (
              <article key={title} className="card-flat p-5 md:p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-bg text-blue">
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <h3 className="mt-3 text-[1.15rem] font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-[0.95rem] text-ink-3 leading-6">{text}</p>
              </article>
            ))}
          </div>

          <div id="dang-quan" className="mt-10 md:mt-14 card-flat p-6 md:p-8">
            <span className="eyebrow eyebrow-blue">Đăng quán</span>
            <h2 className="display mt-3 text-[1.6rem] md:text-[2.2rem] text-ink max-w-3xl">
              Chủ quán muốn đăng — gửi giúp tụi mình các thông tin sau
            </h2>
            <ul className="mt-4 grid md:grid-cols-2 gap-y-2 gap-x-6 text-ink-3 leading-7 list-disc list-inside">
              <li>Tên quán đầy đủ</li>
              <li>Địa chỉ chính xác (số nhà, đường, quận, thành phố)</li>
              <li>Giờ mở — đóng cửa</li>
              <li>3-5 món tủ và giá tham khảo</li>
              <li>Link Google Maps</li>
              <li>Một vài hình thực tế (không cần chuyên nghiệp)</li>
            </ul>
            <p className="mt-4 text-[0.92rem] text-ink-4 leading-6">
              Đăng quán hoàn toàn miễn phí. Tụi mình review thủ công trước khi lên web để giữ
              chất lượng cho người dùng.
            </p>
          </div>

          <div className="mt-10 md:mt-14 grid md:grid-cols-2 gap-3 md:gap-4">
            <Link
              href="/gioi-thieu"
              className="card-flat p-5 md:p-6 hover:border-blue/40 transition-colors"
            >
              <span className="eyebrow">Liên kết</span>
              <h3 className="mt-2 text-[1.15rem] font-semibold text-ink">Về Ăn Gì Đây</h3>
              <p className="mt-1 text-[0.95rem] text-ink-3">Câu chuyện, đội ngũ và cách hoạt động.</p>
            </Link>
            <Link
              href="/chinh-sach"
              className="card-flat p-5 md:p-6 hover:border-blue/40 transition-colors"
            >
              <span className="eyebrow">Liên kết</span>
              <h3 className="mt-2 text-[1.15rem] font-semibold text-ink">Chính sách bảo mật</h3>
              <p className="mt-1 text-[0.95rem] text-ink-3">Cách tụi mình xử lý dữ liệu và vị trí.</p>
            </Link>
          </div>
        </div>
      </section>
    </StaticPageShell>
  );
}
