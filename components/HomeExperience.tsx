"use client";

import { useEffect, useRef, useState } from "react";
import Header from "@/components/Header";
import SwipeDeck from "@/components/SwipeDeck";
import DishDetail from "@/components/DishDetail";
import WheelButton from "@/components/WheelButton";
import WheelModal from "@/components/WheelModal";
import TeamVotingModal from "@/components/TeamVotingModal";
import { useDish } from "@/lib/hooks/useDish";
import { useLocation } from "@/lib/hooks/useLocation";
import { useFavorites } from "@/lib/hooks/useFavorites";

export default function HomeExperience() {
  const detailRef = useRef<HTMLElement | null>(null);
  const [highlightTick, setHighlightTick] = useState(0);
  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isVotingOpen, setIsVotingOpen] = useState(false);
  const { favorites } = useFavorites();

  const {
    activeDish,
    deck,
    skip,
    accept,
    onAccept,
    hasMounted,
  } = useDish();

  const {
    location,
    setManualAddress,
    requestGPS,
    clearLocation,
    error: locError,
    requesting,
  } = useLocation();

  useEffect(() => {
    return onAccept(() => {
      // Desktop: detail panel đã ở bên phải → highlight thay vì scroll.
      // Mobile/tablet hẹp: detail nằm dưới deck → scroll như cũ.
      if (window.innerWidth >= 768) {
        setHighlightTick((t) => t + 1);
      } else {
        detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, [onAccept]);

  return (
    <div className="flex flex-col min-h-dvh md:h-dvh md:min-h-0">
      <Header
        location={location}
        onChangeLocation={clearLocation}
        onOpenWheel={() => setIsWheelOpen(true)}
        onOpenVoting={() => setIsVotingOpen(true)}
      />

      <h1 className="sr-only">
        angiday — Hôm nay ăn gì? Vuốt deck món, ra ngay quán ngon gần bạn ở Sài Gòn và Hà Nội.
      </h1>

      <main className="flex-1 md:min-h-0 md:overflow-hidden">
        <div className="mx-auto w-full max-w-[1100px] h-full px-5 md:px-10 py-6 md:py-6 md:flex md:flex-col md:min-h-0">
          <div className="md:grid md:grid-cols-[minmax(0,400px)_minmax(0,1fr)] md:gap-8 md:flex-1 md:min-h-0 md:items-stretch">
            <div className="md:h-full md:min-h-0">
              {hasMounted ? (
                <SwipeDeck
                  activeDish={activeDish}
                  deck={deck}
                  onSkip={skip}
                  onAccept={accept}
                />
              ) : (
                <div className="py-2" aria-label="Đang tải">
                  <div
                    className="rounded-[28px] bg-bg-soft animate-pulse mx-auto"
                    style={{ aspectRatio: "3 / 4", maxWidth: 420 }}
                  />
                </div>
              )}
            </div>

            <div className="md:h-full md:min-h-0 md:overflow-y-auto mt-8 md:mt-0">
              <DishDetail
                ref={detailRef}
                dish={activeDish}
                location={location}
                onSubmitAddress={setManualAddress}
                onRequestGPS={requestGPS}
                locError={locError}
                locRequesting={requesting}
                highlightTick={highlightTick}
              />
            </div>
          </div>
        </div>
      </main>

      <WheelButton
        variant="fab"
        count={favorites.length}
        onClick={() => setIsWheelOpen(true)}
      />
      {isWheelOpen && <WheelModal onClose={() => setIsWheelOpen(false)} />}
      {isVotingOpen && <TeamVotingModal onClose={() => setIsVotingOpen(false)} userLocation={location} />}
    </div>
  );
}
