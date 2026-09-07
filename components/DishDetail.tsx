"use client";

import { forwardRef } from "react";
import QuanList from "./QuanList";
import LocationInput from "./LocationInput";
import type { Dish, UserLocation } from "@/lib/data/types";

interface DishDetailProps {
  dish: Dish;
  location: UserLocation | null;
  onSubmitAddress: (a: string) => boolean;
  onRequestGPS: () => void;
  locError: string | null;
  locRequesting: boolean;
  highlightTick?: number;
}

const DishDetail = forwardRef<HTMLElement, DishDetailProps>(function DishDetail(
  {
    dish,
    location,
    onSubmitAddress,
    onRequestGPS,
    locError,
    locRequesting,
    highlightTick,
  },
  ref,
) {
  return (
    <section
      ref={ref}
      id="dish-detail"
      aria-labelledby="dish-detail-heading"
      className="mt-8 md:mt-0"
    >
      <h2 id="dish-detail-heading" className="sr-only">
        Quán cho {dish.name}
      </h2>

      {!location && (
        <div className="mb-6 md:mb-8">
          <LocationInput
            onSubmit={onSubmitAddress}
            onRequestGPS={onRequestGPS}
            error={locError}
            requesting={locRequesting}
          />
        </div>
      )}

      <QuanList
        dishId={dish.id}
        dishName={dish.name}
        location={location}
        title={
          location
            ? location.type === "gps"
              ? "Quán gần bạn nhất"
              : "Quán cùng khu"
            : "Vài quán nổi tiếng"
        }
        subtitle={
          location?.type === "gps"
            ? "Tính theo khoảng cách thật"
            : location?.type === "manual" && location.district
              ? `Lọc theo ${location.district}`
              : !location
                ? "Có địa chỉ rồi sẽ sắp xếp theo gần nhất"
                : undefined
        }
        fadeOut={!location}
        highlightTick={highlightTick}
      />
    </section>
  );
});

export default DishDetail;
