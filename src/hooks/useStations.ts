import { useState, useEffect, useCallback } from "react";
import type { Station } from "@/data/stations";
import { defaultStations } from "@/data/stations";

const STORAGE_KEY = "radio_stations";

function loadStations(): Station[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return defaultStations;
}

function saveStations(stations: Station[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stations));
}

export function useStations() {
  const [stations, setStations] = useState<Station[]>(loadStations);

  useEffect(() => {
    saveStations(stations);
  }, [stations]);

  const cities = Array.from(
    new Map(stations.map((s) => [s.city.id, s.city])).values()
  );

  const addStationsFromJson = useCallback(
    (newStations: Station[]): { added: number; skipped: number } => {
      const existingIds = new Set(stations.map((s) => s.id));
      const uniqueNew = newStations.filter((s) => !existingIds.has(s.id));
      if (uniqueNew.length > 0) {
        setStations((prev) => [...prev, ...uniqueNew]);
      }
      return { added: uniqueNew.length, skipped: newStations.length - uniqueNew.length };
    },
    [stations]
  );

  const removeStations = useCallback((ids: Set<number>) => {
    setStations((prev) => prev.filter((s) => !ids.has(s.id)));
  }, []);

  const resetToDefaults = useCallback(() => {
    setStations(defaultStations);
  }, []);

  return {
    stations,
    cities,
    addStationsFromJson,
    removeStations,
    resetToDefaults,
  };
}
