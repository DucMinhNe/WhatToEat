import type { MetadataRoute } from "next";
import { CORE_ROUTES, SITE_URL } from "@/lib/site";

const LAST_MODIFIED = new Date(process.env.NEXT_PUBLIC_BUILD_DATE || "2026-05-23T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return CORE_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: route.path === "/" ? "daily" : "monthly",
    priority: route.priority,
  }));
}
