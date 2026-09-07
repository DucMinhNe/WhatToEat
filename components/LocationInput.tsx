"use client";

import { Crosshair, MapPin, Loader2, ArrowRight } from "lucide-react";
import { useState } from "react";

interface LocationInputProps {
  onSubmit: (address: string) => boolean;
  onRequestGPS: () => void;
  error: string | null;
  requesting: boolean;
}

export default function LocationInput({
  onSubmit,
  onRequestGPS,
  error,
  requesting,
}: LocationInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit(value)) setValue("");
  };

  return (
    <section className="px-5 md:px-0 pb-8 md:pb-10">
      <div className="card-tinted p-6 md:p-8 relative overflow-hidden">
        <div className="glow-blue absolute inset-0 pointer-events-none" aria-hidden />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <MapPin size={14} className="text-blue" strokeWidth={2.6} />
            <span className="eyebrow eyebrow-blue">Định vị</span>
          </div>
          <h2 className="display text-[1.55rem] md:text-[2rem] text-ink mb-2">
            Bạn đang ở đâu?
          </h2>
          <p className="text-[0.92rem] text-ink-3 mb-5 max-w-md leading-relaxed">
            Cho biết khu của bạn để gợi ý quán gần nhất. Không lưu, không gửi đi đâu cả.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2 bg-white rounded-full border border-line focus-within:border-blue focus-within:shadow-[0_0_0_4px_rgba(0,100,224,0.12)] transition-all px-5 py-1">
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="VD: Nguyễn Huệ, Q1"
                className="flex-1 bg-transparent outline-none text-[0.95rem] py-2.5 text-ink placeholder:text-ink-5"
                aria-label="Địa chỉ của bạn"
                autoComplete="street-address"
                inputMode="text"
                enterKeyHint="search"
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
              />
              <button
                type="submit"
                className="text-ink-3 hover:text-blue transition-colors p-2 -mr-2 disabled:opacity-40"
                aria-label="Xác nhận địa chỉ"
                disabled={value.trim().length < 3}
              >
                <ArrowRight size={18} strokeWidth={2.2} />
              </button>
            </div>

            <div className="flex items-center gap-3 my-1">
              <span className="flex-1 h-px bg-line" />
              <span className="eyebrow text-ink-5">Hoặc</span>
              <span className="flex-1 h-px bg-line" />
            </div>

            <button
              type="button"
              onClick={onRequestGPS}
              disabled={requesting}
              className="btn btn-primary w-full md:w-auto md:px-8"
            >
              {requesting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Crosshair size={16} strokeWidth={2.4} />
              )}
              <span>{requesting ? "Đang xác định…" : "Dùng vị trí hiện tại"}</span>
            </button>

            {error && (
              <p className="text-[0.82rem] text-error pt-1 leading-snug" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
