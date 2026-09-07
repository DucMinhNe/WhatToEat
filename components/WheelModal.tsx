"use client";

import { useEffect, useState, useMemo } from "react";
import { X, Plus, Heart } from "lucide-react";
import { useFavorites } from "@/lib/hooks/useFavorites";
import type { WheelItem, Favorite } from "@/lib/data/wheel-types";
import WheelSpinner from "./WheelSpinner";
import WheelResult from "./WheelResult";

interface WheelModalProps {
  onClose: () => void;
}

function makeCustomId() {
  return `c_${Math.random().toString(36).slice(2, 10)}`;
}

export default function WheelModal({ onClose }: WheelModalProps) {
  const { favorites, remove } = useFavorites();
  // Parent unmount/remount modal mỗi lần open → useState initializer chạy lại
  // với favorites fresh, không cần reset effect.
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(favorites.map((f) => f.id)),
  );
  const [customs, setCustoms] = useState<Favorite[]>([]);
  const [draft, setDraft] = useState("");
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<WheelItem | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const allItems: Favorite[] = useMemo(
    () => [...favorites, ...customs],
    [favorites, customs],
  );

  const selectedItems: WheelItem[] = useMemo(
    () =>
      allItems
        .filter((f) => selected.has(f.id))
        .map((f) => ({ id: f.id, kind: f.kind, label: f.label })),
    [allItems, selected],
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const addCustom = () => {
    const label = draft.trim();
    if (!label) return;
    const dupe = allItems.some(
      (f) => f.label.toLowerCase() === label.toLowerCase(),
    );
    if (dupe) {
      setDraft("");
      return;
    }
    const id = makeCustomId();
    const item: Favorite = {
      id,
      kind: "custom",
      label,
      addedAt: Date.now(),
    };
    setCustoms((prev) => [...prev, item]);
    setSelected((prev) => new Set(prev).add(id));
    setDraft("");
  };

  const removeCustom = (id: string) => {
    setCustoms((prev) => prev.filter((c) => c.id !== id));
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const removeFavorite = (id: string) => {
    remove(id);
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const startSpin = () => {
    setWinner(null);
    setSpinning(true);
  };

  const handleSpinDone = (w: WheelItem) => {
    setSpinning(false);
    setWinner(w);
  };

  const resetToSelection = () => {
    setWinner(null);
    setSpinning(false);
  };

  return (
    <>
      <div className="wheel-modal-backdrop" onClick={onClose} aria-hidden />
      <div
        className="wheel-modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wheel-modal-title"
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-line shrink-0">
          <h2 id="wheel-modal-title" className="display text-[1.25rem] text-ink">
            Vòng quay ăn gì?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-full hover:bg-bg-soft text-ink-3"
          >
            <X size={20} strokeWidth={2.2} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {!spinning && !winner && (
            <>
              <section className="mb-6">
                <h3 className="eyebrow eyebrow-blue mb-3">
                  Món đã thích ({favorites.length})
                </h3>
                {favorites.length === 0 ? (
                  <p className="text-ink-3 text-[0.88rem]">
                    Chưa thích món nào. Vuốt deck và bấm ❤️, hoặc thêm tay ở dưới.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {favorites.map((f) => (
                      <li
                        key={f.id}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-bg-warm"
                      >
                        <input
                          type="checkbox"
                          id={`fav-${f.id}`}
                          checked={selected.has(f.id)}
                          onChange={() => toggle(f.id)}
                          className="w-4 h-4 accent-blue cursor-pointer"
                        />
                        <label
                          htmlFor={`fav-${f.id}`}
                          className="flex-1 text-ink-2 text-[0.92rem] cursor-pointer"
                        >
                          {f.label.toLowerCase()}
                        </label>
                        <button
                          type="button"
                          onClick={() => removeFavorite(f.id)}
                          aria-label={`Bỏ ${f.label} khỏi danh sách`}
                          className="text-ink-4 hover:text-tomato"
                        >
                          <Heart size={15} fill="currentColor" strokeWidth={2} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <h3 className="eyebrow eyebrow-blue mb-3">Thêm món</h3>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustom();
                      }
                    }}
                    placeholder="VD: Bún đậu mắm tôm"
                    className="flex-1 px-4 py-2.5 rounded-full border border-line text-[0.92rem] text-ink-2 placeholder:text-ink-5 focus:border-blue focus:outline-none"
                    maxLength={40}
                  />
                  <button
                    type="button"
                    onClick={addCustom}
                    disabled={!draft.trim()}
                    aria-label="Thêm món vào vòng quay"
                    className="btn btn-dark px-4"
                  >
                    <Plus size={16} strokeWidth={2.4} />
                    <span>Thêm</span>
                  </button>
                </div>
                {customs.length > 0 && (
                  <ul className="flex flex-wrap gap-2 mb-2">
                    {customs.map((c) => (
                      <li
                        key={c.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-bg text-blue text-[0.85rem] font-medium"
                      >
                        <input
                          type="checkbox"
                          id={`cus-${c.id}`}
                          checked={selected.has(c.id)}
                          onChange={() => toggle(c.id)}
                          className="w-3.5 h-3.5 accent-blue cursor-pointer"
                        />
                        <label htmlFor={`cus-${c.id}`} className="cursor-pointer">
                          {c.label.toLowerCase()}
                        </label>
                        <button
                          type="button"
                          onClick={() => removeCustom(c.id)}
                          aria-label={`Xoá ${c.label}`}
                          className="text-blue/60 hover:text-blue"
                        >
                          <X size={14} strokeWidth={2.4} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}

          {spinning && <WheelSpinner items={selectedItems} onDone={handleSpinDone} />}

          {winner && (
            <WheelResult
              winner={winner}
              onSpinAgain={resetToSelection}
              onClose={onClose}
            />
          )}
        </div>

        {!spinning && !winner && (
          <footer className="px-5 py-4 border-t border-line shrink-0">
            <button
              type="button"
              disabled={selectedItems.length < 2}
              onClick={startSpin}
              className="btn btn-primary btn-xl w-full"
            >
              🎰 QUAY NÀO!
            </button>
            {selectedItems.length < 2 && (
              <p className="text-center text-ink-4 text-[0.82rem] mt-2">
                Cần ít nhất 2 món để quay
              </p>
            )}
          </footer>
        )}
      </div>
    </>
  );
}
