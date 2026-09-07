import type { Metadata } from "next";
import { DISHES } from "@/lib/data/dishes";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://angiday.xyz";

export const SITE_NAME = "Ăn Gì Đây";
export const SITE_BRAND = "angiday";
export const SITE_HANDLE = "angiday.xyz";

export const SITE_TITLE =
  "Ăn Gì Đây — Hôm nay ăn gì? Gợi ý món & quán gần bạn";

export const SITE_DESCRIPTION =
  "Không biết hôm nay ăn gì? Ăn Gì Đây gợi ý món ngon, quán ăn gần bạn ở Sài Gòn và Hà Nội: phở, cơm tấm, bún chả, ramen, dimsum, lẩu, đồ ăn vặt.";

export const CORE_ROUTES = [
  {
    path: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    priority: 1,
  },
  {
    path: "/gioi-thieu",
    title: "Giới thiệu Ăn Gì Đây — Câu chuyện đằng sau angiday.xyz",
    description:
      "Ăn Gì Đây (angiday.xyz) là công cụ gợi ý hôm nay ăn gì cho người Việt. Tìm hiểu lý do ra đời, dữ liệu món và quán, cách hoạt động và ai đứng sau dự án.",
    priority: 0.8,
  },
  {
    path: "/lien-he",
    title: "Liên hệ Ăn Gì Đây — Hợp tác, đăng quán, góp ý",
    description:
      "Liên hệ Ăn Gì Đây để góp ý, báo lỗi, đề xuất món, đăng quán ăn miễn phí hoặc hợp tác truyền thông. Email ducminhldm@gmail.com.",
    priority: 0.6,
  },
  {
    path: "/chinh-sach",
    title: "Chính sách bảo mật & điều khoản — Ăn Gì Đây",
    description:
      "Chính sách bảo mật, cách Ăn Gì Đây xử lý vị trí GPS, cookie, dữ liệu cá nhân và điều khoản sử dụng angiday.xyz.",
    priority: 0.4,
  },
] as const;

export const CITY_LABELS = {
  HCM: "TP. Hồ Chí Minh",
  HN: "Hà Nội",
  DN: "Đà Nẵng",
} as const;

export function absoluteUrl(path = "/") {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function routeMetadata(route: (typeof CORE_ROUTES)[number]): Metadata {
  return {
    title: route.title,
    description: route.description,
    alternates: {
      canonical: route.path,
      languages: {
        "vi-VN": route.path,
        "x-default": route.path,
      },
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: absoluteUrl(route.path),
      siteName: SITE_NAME,
      title: route.title,
      description: route.description,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "Ăn Gì Đây - gợi ý hôm nay ăn gì",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: route.title,
      description: route.description,
      images: ["/opengraph-image"],
    },
  };
}

export const CONTACT_EMAIL = "ducminhldm@gmail.com";
export const SITE_FOUNDED = "2026";
export const SITE_AREA = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng"] as const;

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: [SITE_BRAND, SITE_HANDLE, "An Gi Day", "Ăn Gì Đây"],
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "vi-VN",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: [SITE_BRAND, SITE_HANDLE],
        url: SITE_URL,
        foundingDate: SITE_FOUNDED,
        founder: { "@type": "Person", name: "Đức Minh", url: "https://minhle.xyz" },
        areaServed: SITE_AREA.map((a) => ({ "@type": "City", name: a })),
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon.svg`,
          width: 512,
          height: 512,
        },
        contactPoint: {
          "@type": "ContactPoint",
          email: CONTACT_EMAIL,
          contactType: "customer support",
          areaServed: "VN",
          availableLanguage: ["Vietnamese", "English"],
        },
        sameAs: ["https://minhle.xyz"],
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#webapp`,
        name: SITE_NAME,
        applicationCategory: "LifestyleApplication",
        operatingSystem: "Any",
        url: SITE_URL,
        inLanguage: "vi-VN",
        description: SITE_DESCRIPTION,
        offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
        featureList: [
          "Gợi ý hôm nay ăn gì",
          "Random món ăn bằng thao tác vuốt",
          "Gợi ý quán ăn theo vị trí",
          "Danh sách món Việt Nam và món quốc tế phổ biến",
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#dishes`,
        name: "Danh sách món ăn được gợi ý trên Ăn Gì Đây",
        numberOfItems: DISHES.length,
        itemListElement: DISHES.map((dish, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: dish.name,
          image: `${SITE_URL}${dish.image}`,
          url: SITE_URL,
        })),
      },
    ],
  };
}

interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function aboutPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${SITE_URL}/gioi-thieu#about`,
    url: absoluteUrl("/gioi-thieu"),
    name: "Giới thiệu Ăn Gì Đây",
    inLanguage: "vi-VN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: `${SITE_URL}/opengraph-image`,
    },
    mainEntity: { "@id": `${SITE_URL}/#organization` },
  };
}

export function contactPageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${SITE_URL}/lien-he#contact`,
    url: absoluteUrl("/lien-he"),
    name: "Liên hệ Ăn Gì Đây",
    inLanguage: "vi-VN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "Organization",
      name: SITE_NAME,
      email: CONTACT_EMAIL,
      areaServed: "VN",
      contactPoint: {
        "@type": "ContactPoint",
        email: CONTACT_EMAIL,
        contactType: "customer support",
        availableLanguage: ["Vietnamese", "English"],
      },
    },
  };
}

export function privacyPageJsonLd(lastUpdatedISO: string) {
  return {
    "@context": "https://schema.org",
    "@type": "PrivacyPolicy",
    "@id": `${SITE_URL}/chinh-sach#privacy`,
    url: absoluteUrl("/chinh-sach"),
    name: "Chính sách bảo mật & điều khoản — Ăn Gì Đây",
    inLanguage: "vi-VN",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    dateModified: lastUpdatedISO,
  };
}

export function faqJsonLd(faqs: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "vi-VN",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
