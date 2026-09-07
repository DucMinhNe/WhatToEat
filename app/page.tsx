import type { Metadata } from "next";
import Footer from "@/components/Footer";
import HomeExperience from "@/components/HomeExperience";
import SeoSection from "@/components/SeoSection";
import { CORE_ROUTES, routeMetadata } from "@/lib/site";

export const metadata: Metadata = routeMetadata(CORE_ROUTES[0]);

export default function HomePage() {
  return (
    <>
      <HomeExperience />
      <SeoSection />
      <Footer />
    </>
  );
}
