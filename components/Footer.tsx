import Link from "next/link";

const navLinks = [
  { href: "/gioi-thieu", label: "Giới thiệu" },
  { href: "/lien-he", label: "Liên hệ" },
  { href: "/chinh-sach", label: "Chính sách" },
];

export default function Footer() {
  return (
    <footer className="bg-dark text-white" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto max-w-[1100px] px-5 md:px-10 py-5 md:py-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-[0.78rem] text-white/60">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-semibold text-white/85">angiday.xyz</span>
          <nav aria-label="Liên kết phụ" className="flex items-center gap-3 flex-wrap">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-white/70 hover:text-blue-light transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <span>
          © 2026 ·{" "}
          <a
            href="https://minhle.xyz"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/85 hover:text-blue-light transition-colors"
          >
            minhle.xyz
          </a>
        </span>
      </div>
    </footer>
  );
}
