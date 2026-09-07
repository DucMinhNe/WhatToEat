import { SEO_DISH_TAGS } from "@/lib/data/seo-tags";
import { FAQS } from "@/lib/data/seo-faqs";
import { faqJsonLd } from "@/lib/site";

export default function SeoSection() {
  return (
    <section className="seo-section" aria-labelledby="seo-heading">
      <div className="mx-auto max-w-[1100px] px-5 md:px-10 py-12 md:py-16">
        <div className="seo-hero">
          <h2
            id="seo-heading"
            className="display text-[1.7rem] md:text-[2.2rem] text-ink"
          >
            Hôm nay ăn gì? Để Ăn Gì Đây gợi ý cho bạn
          </h2>
          <p className="mt-4 text-ink-3 leading-relaxed max-w-[68ch]">
            Không biết hôm nay ăn gì? Mở Ăn Gì Đây, vuốt deck món như Tinder và
            để bộ não nghỉ ngơi — chỉ vài giây là có ngay món phở bò, cơm tấm,
            bún chả, ramen hay món Hàn cho bữa trưa, tối. Web random gợi ý từ
            hơn 50 món Việt và quốc tế phổ biến, ưu tiên món trend Gen Z (mì
            cay, KBBQ, xiên bẩn, bánh đồng xu) rồi sort quán ngon gần bạn nhất
            theo GPS — Sài Gòn, Hà Nội, Đà Nẵng đều có. Hoàn toàn miễn phí,
            không cần đăng ký.
          </p>
        </div>

        <div className="mt-10 md:mt-12">
          <h3 className="eyebrow eyebrow-blue mb-4">Món phổ biến</h3>
          <ul className="seo-tags" aria-label="Danh sách món ăn gợi ý">
            {SEO_DISH_TAGS.map((tag) => (
              <li key={tag.id}>
                {/* full-page nav để useDish re-mount + seed deck */}
                <a href={`/?mon=${tag.id}`} className="block">
                  {tag.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 md:mt-12">
          <h3 className="eyebrow eyebrow-blue mb-4">Câu hỏi thường gặp</h3>
          <div className="flex flex-col gap-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="seo-faq">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd(FAQS.map(({ q, a }) => ({ q, a })))),
        }}
      />
    </section>
  );
}
