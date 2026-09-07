import Link from "next/link";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";

interface StaticPageShellProps {
  children: ReactNode;
}

export default function StaticPageShell({ children }: StaticPageShellProps) {
  return (
    <>
      <header className="sticky top-0 z-20 nav-glass">
        <div className="mx-auto max-w-[1100px] px-5 md:px-10 h-14 md:h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 select-none"
            aria-label="angiday — về trang chủ"
          >
            <span
              className="relative inline-flex items-center justify-center h-7 w-7 md:h-8 md:w-8 rounded-[8px] bg-blue text-white"
              aria-hidden
            >
              <span className="text-[1.05rem] md:text-[1.15rem] font-extrabold leading-none tracking-[-0.06em]">
                a
              </span>
              <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-yellow-400" />
            </span>
            <span
              className="text-[1.15rem] md:text-[1.25rem] tracking-[-0.04em] text-ink"
              style={{ fontWeight: 700 }}
            >
              angiday
            </span>
          </Link>
          <Link
            href="/"
            className="text-[0.85rem] md:text-[0.9rem] text-ink-3 hover:text-blue transition-colors"
          >
            ← Về trang chủ
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <Footer />
    </>
  );
}
