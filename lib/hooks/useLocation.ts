"use client";

import { useCallback, useEffect, useState } from "react";
import { detectCity, parseDistrict } from "../utils";
import type { UserLocation } from "../data/types";

const STORAGE_KEY = "angiday-location-v1";

export function useLocation() {
  const [location, setLocationState] = useState<UserLocation | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as UserLocation;
          setLocationState(parsed);
        }
      } catch {
        // ignore
      }
      setHydrated(true);
    });
  }, []);

  const setLocation = useCallback((loc: UserLocation | null) => {
    setLocationState(loc);
    setError(null);
    try {
      if (loc) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(loc));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const setManualAddress = useCallback(
    (address: string) => {
      const trimmed = address.trim();
      if (trimmed.length < 3) {
        setError("Địa chỉ ngắn quá, viết kỹ hơn nhé");
        return false;
      }
      const district = parseDistrict(trimmed);
      setLocation({
        type: "manual",
        address: trimmed,
        district,
        city: "HCM",
      });
      return true;
    },
    [setLocation],
  );

  const requestGPS = useCallback(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setError("Trình duyệt không hỗ trợ định vị");
      return;
    }
    setRequesting(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocation({
          type: "gps",
          lat,
          lng,
          city: detectCity(lat, lng),
        });
        setRequesting(false);
      },
      (err) => {
        const messages: Record<number, string> = {
          1: "Bạn từ chối quyền định vị",
          2: "Không lấy được vị trí",
          3: "Quá thời gian chờ",
        };
        setError(messages[err.code] ?? err.message);
        setRequesting(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60_000 },
    );
  }, [setLocation]);

  const clearLocation = useCallback(() => {
    setLocation(null);
  }, [setLocation]);

  return {
    location,
    setLocation,
    setManualAddress,
    requestGPS,
    clearLocation,
    error,
    requesting,
    hydrated,
  };
}
