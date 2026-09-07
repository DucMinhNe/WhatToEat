import type { Metadata } from "next";
import Link from "next/link";
import StaticPageShell from "@/components/StaticPageShell";
import { DISHES } from "@/lib/data/dishes";
import { QUANS } from "@/lib/data/quans";
import {
  aboutPageJsonLd,
  breadcrumbJsonLd,
  CITY_LABELS,
  CORE_ROUTES,
  faqJsonLd,
  routeMetadata,
} from "@/lib/site";

export const metadata: Metadata = routeMetadata(
  CORE_ROUTES.find((r) => r.path === "/gioi-thieu")!,
);

const faqs = [
  {
    q: "Ăn Gì Đây dùng để làm gì?",
    a: "Ăn Gì Đây giúp bạn chọn nhanh hôm nay ăn gì bằng cách vuốt qua các món và xem danh sách quán gợi ý gần bạn.",
  },
  {
    q: "Tìm an gi day không dấu có ra website không?",
    a: "Có. Website dùng cả tên có dấu và không dấu (Ăn Gì Đây, an gi day, angiday) để Google hiểu các cách người dùng thường tìm kiếm.",
  },
  {
    q: "Sáng nay ăn gì cho nhanh và rẻ?",
    a: "Bữa sáng nhanh gọn có thể chọn phở bò, bánh mì Sài Gòn, hủ tiếu, bánh cuốn hoặc xôi. Mở Ăn Gì Đây và lọc theo thời điểm “sáng” để xem món hợp.",
  },
  {
    q: "Trưa nay ăn gì để no lâu mà không ngán?",
    a: "Bữa trưa phổ biến: cơm tấm, bún chả, bún bò Huế, mì Quảng, cơm gà. Vuốt qua các món trên Ăn Gì Đây để chốt nhanh và xem quán gần bạn.",
  },
  {
    q: "Tối nay ăn gì để đổi gió hoặc đi nhóm?",
    a: "Bữa tối hợp đi nhóm hoặc hẹn hò: lẩu, ốc Sài Gòn, ramen, sushi, món Hàn, pizza, dimsum. Ăn Gì Đây gợi ý theo mood và vị trí của bạn.",
  },
  {
    q: "Website có dùng vị trí của tôi không?",
    a: "Chỉ khi bạn chủ động bấm dùng GPS. Khi có vị trí, danh sách quán được sắp xếp theo khoảng cách gần hơn. Vị trí không lưu lên máy chủ.",
  },
  {
    q: "Ăn Gì Đây có miễn phí không?",
    a: "Có. Web miễn phí hoàn toàn, không cần đăng ký, không quảng cáo pop-up, không bán dữ liệu người dùng.",
  },
];

const valueBlocks = [
  {
    title: "Quyết định nhanh",
    text: "Một thao tác vuốt là chốt được món. Không cần mở 3 app, không cần tranh luận với cả nhóm.",
  },
  {
    title: "Dữ liệu thật, người Việt",
    text: "Danh sách món và quán chọn lọc thủ công ở Sài Gòn, Hà Nội, Đà Nẵng — không phải tổng hợp máy.",
  },
  {
    title: "Miễn phí, không cần đăng nhập",
    text: "Mở web là dùng được luôn. Không tài khoản, không quảng cáo bật pop-up, không bán dữ liệu.",
  },
  {
    title: "Tối ưu cho điện thoại",
    text: "Web hoạt động mượt trên iOS và Android, có thể thêm vào màn hình chính như một app.",
  },
];

const howItWorks = [
  {
    step: "01",
    title: "Cho phép vị trí (tùy chọn)",
    text: "Nếu bật GPS, danh sách quán được sắp theo khoảng cách gần nhất. Không bật cũng dùng bình thường.",
  },
  {
    step: "02",
    title: "Vuốt để chọn món",
    text: "Vuốt phải nếu thích, vuốt trái nếu không. Mỗi món kèm thông tin giá, mood, thời điểm phù hợp.",
  },
  {
    step: "03",
    title: "Xem quán gợi ý",
    text: "Khi chốt món, web hiển thị các quán ăn món đó gần bạn — bấm vào để xem địa chỉ, giờ mở cửa.",
  },
];

export default function GioiThieuPage() {
  const dishCount = DISHES.length;
  const quanCount = QUANS.length;
  const cityCount = new Set(QUANS.map((q) => q.city)).size;
  const cityNames = [...new Set(QUANS.map((q) => CITY_LABELS[q.city] ?? q.city))];

  const jsonLd = [
    aboutPageJsonLd(),
    breadcrumbJsonLd([
      { name: "Trang chủ", path: "/" },
      { name: "Giới thiệu", path: "/gioi-thieu" },
    ]),
    faqJsonLd(faqs),
  ];

  return (
    <StaticPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="seo-section" aria-labelledby="about-heading">
        <div className="mx-auto max-w-[1100px] px-5 md:px-10 py-14 md:py-20">
          <div className="seo-hero">
            <span className="eyebrow eyebrow-blue">Giới thiệu</span>
            <h1
              id="about-heading"
              className="display mt-3 text-[2rem] md:text-[3.4rem] text-ink max-w-3xl"
            >
              Ăn Gì Đây — đỡ mất 30 phút mỗi ngày chỉ để chọn món.
            </h1>
            <p className="mt-4 text-[1rem] md:text-[1.12rem] text-ink-3 leading-7 max-w-3xl">
              <strong>Ăn Gì Đây</strong> (đọc không dấu là <strong>an gi day</strong>, domain{" "}
              <strong>angiday.xyz</strong>) là công cụ gợi ý <em>hôm nay ăn gì</em> dành cho
              người Việt. Sinh ra từ một câu hỏi quen thuộc — “trưa nay ăn gì?” — và lặp đi lặp
              lại mỗi ngày, mỗi bữa. Web tổng hợp {dishCount} món và {quanCount} quán tại{" "}
              {cityNames.join(", ")} để bạn vuốt một phát là chốt được, đỡ phải nghĩ.
            </p>
          </div>

          <div className="mt-10 md:mt-14">
            <span className="eyebrow">Câu chuyện</span>
            <h2 className="display mt-3 text-[1.8rem] md:text-[2.4rem] text-ink max-w-3xl">
              Bắt đầu từ một bữa trưa không ai chịu chốt món.
            </h2>
            <div className="mt-5 grid md:grid-cols-2 gap-5 md:gap-8 text-ink-3 leading-7">
              <p>
                Ăn Gì Đây ra đời năm 2026 ở TP. Hồ Chí Minh, sau hàng trăm lần nhóm bạn nhắn “ăn
                gì đây?” trong group chat mà không ai chịu chốt. Các app giao đồ ăn thì quá nhiều
                lựa chọn, Google Maps thì hiện theo độ nổi tiếng chứ không theo mood, còn TikTok
                thì xem xong đói thêm chứ không quyết được gì.
              </p>
              <p>
                Tụi mình muốn một thứ ngược lại: ít lựa chọn hơn, quyết định nhanh hơn. Vuốt như
                Tinder, nhưng cho món ăn. Mỗi món có sẵn vài quán gần bạn để khỏi mất thêm bước
                tìm địa điểm. Mục tiêu duy nhất của Ăn Gì Đây là rút ngắn quãng đường từ “đói” tới
                “đang ăn”.
              </p>
            </div>
          </div>

          <div className="mt-10 md:mt-14 grid sm:grid-cols-3 gap-3 md:gap-4">
            <article className="card-flat p-5 md:p-6">
              <div className="text-[2rem] md:text-[2.6rem] font-semibold text-blue tracking-[-0.04em]">
                {dishCount}+
              </div>
              <p className="mt-1 text-[0.95rem] text-ink-3">Món ăn được tuyển chọn</p>
            </article>
            <article className="card-flat p-5 md:p-6">
              <div className="text-[2rem] md:text-[2.6rem] font-semibold text-blue tracking-[-0.04em]">
                {quanCount}+
              </div>
              <p className="mt-1 text-[0.95rem] text-ink-3">Quán ăn thực tế đã đi và check</p>
            </article>
            <article className="card-flat p-5 md:p-6">
              <div className="text-[2rem] md:text-[2.6rem] font-semibold text-blue tracking-[-0.04em]">
                {cityCount}
              </div>
              <p className="mt-1 text-[0.95rem] text-ink-3">Thành phố đang phủ sóng</p>
            </article>
          </div>

          <div id="gia-tri" className="mt-10 md:mt-14">
            <span className="eyebrow">Khác biệt</span>
            <h2 className="display mt-3 text-[1.8rem] md:text-[2.4rem] text-ink max-w-3xl">
              Vì sao Ăn Gì Đây không giống các app review hay giao đồ ăn.
            </h2>
          </div>
          <div className="seo-grid mt-6 md:mt-8">
            {valueBlocks.map((block) => (
              <article key={block.title} className="card-flat p-5 md:p-6">
                <h3 className="text-[1.15rem] font-semibold text-ink">{block.title}</h3>
                <p className="mt-2 text-[0.95rem] text-ink-3 leading-6">{block.text}</p>
              </article>
            ))}
          </div>

          <div id="cach-dung" className="mt-10 md:mt-14">
            <span className="eyebrow">Cách hoạt động</span>
            <h2 className="display mt-3 text-[1.8rem] md:text-[2.4rem] text-ink max-w-3xl">
              Ba bước, dưới một phút.
            </h2>
          </div>
          <ol className="mt-6 md:mt-8 grid md:grid-cols-3 gap-4 md:gap-5">
            {howItWorks.map((item) => (
              <li key={item.step} className="card-flat p-5 md:p-6">
                <span className="text-[0.78rem] font-semibold text-blue tracking-[0.12em]">
                  {item.step}
                </span>
                <h3 className="mt-2 text-[1.15rem] font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-[0.95rem] text-ink-3 leading-6">{item.text}</p>
              </li>
            ))}
          </ol>

          <div id="ai-lam" className="mt-10 md:mt-14 grid md:grid-cols-[0.9fr_1.1fr] gap-8 md:gap-12">
            <div>
              <span className="eyebrow">Đội ngũ</span>
              <h2 className="display mt-3 text-[1.8rem] md:text-[2.4rem] text-ink">
                Một dự án nhỏ, làm bởi người mê ăn.
              </h2>
            </div>
            <div className="text-ink-3 leading-7 space-y-3">
              <p>
                Ăn Gì Đây được phát triển bởi <strong>Đức Minh</strong> — một developer ở Sài
                Gòn, hay đói lúc 11 rưỡi và lười nghĩ tới mức phải tự code ra công cụ chốt món.
                Toàn bộ dữ liệu món và quán được tuyển thủ công, không phải scrape tự động, để
                giữ chất lượng gợi ý.
              </p>
              <p>
                Nếu bạn muốn đề xuất món, đăng quán, hợp tác hoặc báo lỗi, ghé{" "}
                <Link href="/lien-he" className="text-blue hover:text-blue-hover underline">
                  trang liên hệ
                </Link>
                . Mọi đóng góp đều được đọc.
              </p>
            </div>
          </div>

          <div id="faq" className="mt-10 md:mt-14">
            <span className="eyebrow">FAQ</span>
            <h2 className="display mt-3 text-[1.8rem] md:text-[2.4rem] text-ink max-w-3xl">
              Câu hỏi thường gặp về Ăn Gì Đây.
            </h2>
            <div className="mt-4 grid gap-3">
              {faqs.map((item) => (
                <details key={item.q} className="seo-faq">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="mt-10 md:mt-14 card-flat p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="display text-[1.4rem] md:text-[1.8rem] text-ink">
                Sẵn sàng chốt món chưa?
              </h2>
              <p className="mt-2 text-ink-3">
                Mở Ăn Gì Đây, vuốt vài lần, đi ăn — chỉ vậy thôi.
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full bg-blue text-white font-semibold px-6 py-3 hover:bg-blue-hover transition-colors"
            >
              Chốt món ngay
            </Link>
          </div>
        </div>
      </section>
    </StaticPageShell>
  );
}
