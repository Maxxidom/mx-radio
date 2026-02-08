import { useState, useCallback, useEffect, useRef } from "react";
import type { Station } from "@/data/stations";
import { useStations } from "@/hooks/useStations";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { StationCard } from "@/components/StationCard";
import { NowPlaying } from "@/components/NowPlaying";
import { Toast } from "@/components/Toast";
import { cn } from "@/utils/cn";

type ToastData = { message: string; type: "success" | "error" | "info" };

export function App() {
  const { stations, cities, addStationsFromJson, removeStations, resetToDefaults } = useStations();
  const { currentStation, isPlaying, isLoading, isReconnecting, reconnectAttempt, play, stop } =
    useAudioPlayer();

  const [selectedCity, setSelectedCity] = useState<number | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<ToastData | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<Event | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter stations by city
  const filteredStations = selectedCity
    ? stations.filter((s) => s.city.id === selectedCity)
    : stations;

  // Current station index in full list
  const currentIndex = currentStation
    ? stations.findIndex((s) => s.id === currentStation.id)
    : -1;

  const showToast = useCallback((data: ToastData) => {
    setToast(data);
    setToastVisible(true);
  }, []);

  const handlePrev = useCallback(() => {
    if (stations.length === 0) return;
    if (currentIndex <= 0) {
      play(stations[stations.length - 1]);
    } else {
      play(stations[currentIndex - 1]);
    }
  }, [currentIndex, play, stations]);

  const handleNext = useCallback(() => {
    if (stations.length === 0) return;
    if (currentIndex >= stations.length - 1) {
      play(stations[0]);
    } else {
      play(stations[currentIndex + 1]);
    }
  }, [currentIndex, play, stations]);

  const handleToggle = useCallback(() => {
    if (currentStation) {
      play(currentStation);
    }
  }, [currentStation, play]);

  // ---- Edit mode ----
  const handleToggleEdit = () => {
    if (editMode) {
      // Exit edit mode
      setEditMode(false);
      setSelectedIds(new Set());
    } else {
      setEditMode(true);
      setSelectedIds(new Set());
      setShowMenu(false);
    }
  };

  const handleToggleSelect = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleSelectAll = () => {
    if (selectedIds.size === filteredStations.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredStations.map((s) => s.id)));
    }
  };

  const handleDeleteSelected = () => {
    if (selectedIds.size === 0) return;

    // Stop if current playing station is being deleted
    if (currentStation && selectedIds.has(currentStation.id)) {
      stop();
    }

    const count = selectedIds.size;
    removeStations(selectedIds);
    setSelectedIds(new Set());
    setEditMode(false);
    showToast({ message: `Удалено ${count} станци${count === 1 ? "я" : count < 5 ? "и" : "й"}`, type: "info" });
  };

  // ---- JSON Import ----
  const handleImportClick = () => {
    setShowMenu(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const parsed = JSON.parse(text);

        // Validate it's an array
        if (!Array.isArray(parsed)) {
          showToast({ message: "Неверный формат: ожидается массив JSON", type: "error" });
          return;
        }

        // Validate each station has required fields
        const validStations: Station[] = parsed
          .filter(
            (item: Record<string, unknown>) =>
              item &&
              typeof item.id === "number" &&
              typeof item.title === "string" &&
              typeof item.src === "string" &&
              item.city &&
              typeof (item.city as Record<string, unknown>).id === "number"
          )
          .map((item: Record<string, unknown>) => ({
            id: item.id as number,
            title: item.title as string,
            artist: (item.artist as string) || null,
            cover: (item.cover as string) || "",
            views: (item.views as number) || 0,
            src: item.src as string,
            city: item.city as { id: number; name: string },
          }));

        if (validStations.length === 0) {
          showToast({ message: "Не найдено валидных станций в файле", type: "error" });
          return;
        }

        const { added, skipped } = addStationsFromJson(validStations);
        if (added > 0) {
          showToast({
            message: `Добавлено: ${added}${skipped > 0 ? `, пропущено: ${skipped}` : ""}`,
            type: "success",
          });
        } else {
          showToast({ message: `Все ${skipped} станций уже есть в списке`, type: "info" });
        }
      } catch {
        showToast({ message: "Ошибка чтения файла. Проверьте формат JSON", type: "error" });
      }
    };
    reader.readAsText(file);

    // Reset input so same file can be imported again
    e.target.value = "";
  };

  const handleReset = () => {
    stop();
    resetToDefaults();
    setShowMenu(false);
    setEditMode(false);
    setSelectedIds(new Set());
    showToast({ message: "Список станций сброшен", type: "info" });
  };

  // PWA install prompt
  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstallBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Media Session controls
  useEffect(() => {
    if ("mediaSession" in navigator) {
      navigator.mediaSession.setActionHandler("previoustrack", handlePrev);
      navigator.mediaSession.setActionHandler("nexttrack", handleNext);
      navigator.mediaSession.setActionHandler("play", handleToggle);
      navigator.mediaSession.setActionHandler("pause", handleToggle);
    }
  }, [handlePrev, handleNext, handleToggle]);

  // Close menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    const handler = () => setShowMenu(false);
    const timer = setTimeout(() => document.addEventListener("click", handler), 10);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", handler);
    };
  }, [showMenu]);

  const handleInstall = async () => {
    if (!installPrompt) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (installPrompt as any).prompt();
    setShowInstallBanner(false);
    setInstallPrompt(null);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Hidden file input for JSON import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toastVisible}
          onHide={() => setToastVisible(false)}
        />
      )}

      {/* Header */}
      <div className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/40">
        <div className="pt-[env(safe-area-inset-top)]">
          <div className="px-4 pt-4 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                  <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Радио</h1>
                  <p className="text-[11px] text-zinc-600 font-medium">{stations.length} станций</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Edit / Done button */}
                <button
                  onClick={handleToggleEdit}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium transition-colors touch-manipulation min-h-[40px]",
                    editMode
                      ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                      : "bg-zinc-800/60 text-zinc-400 active:bg-zinc-700"
                  )}
                >
                  {editMode ? "Готово" : "Изменить"}
                </button>

                {/* Menu button */}
                {!editMode && (
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMenu(!showMenu);
                      }}
                      className="w-10 h-10 flex items-center justify-center rounded-xl bg-zinc-800/60 text-zinc-400 active:bg-zinc-700 touch-manipulation"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="5" r="2" />
                        <circle cx="12" cy="12" r="2" />
                        <circle cx="12" cy="19" r="2" />
                      </svg>
                    </button>

                    {/* Dropdown Menu */}
                    {showMenu && (
                      <div
                        className="absolute right-0 top-12 w-56 py-2 rounded-2xl bg-zinc-800 border border-zinc-700/50 shadow-2xl z-50"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={handleImportClick}
                          className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-zinc-200 active:bg-zinc-700 touch-manipulation"
                        >
                          <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                          </svg>
                          Импорт JSON
                        </button>
                        <button
                          onClick={handleReset}
                          className="flex items-center gap-3 w-full px-4 py-3 text-left text-sm text-zinc-200 active:bg-zinc-700 touch-manipulation"
                        >
                          <svg className="w-5 h-5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                          </svg>
                          Сбросить список
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Edit mode actions bar */}
          {editMode && (
            <div className="px-4 pb-3 flex items-center gap-2">
              <button
                onClick={handleSelectAll}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-800/60 text-zinc-400 active:bg-zinc-700 touch-manipulation min-h-[40px]"
              >
                {selectedIds.size === filteredStations.length ? "Снять все" : "Выбрать все"}
              </button>
              <div className="flex-1" />
              {selectedIds.size > 0 && (
                <button
                  onClick={handleDeleteSelected}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-500/15 text-red-400 ring-1 ring-red-500/30 active:bg-red-500/25 touch-manipulation min-h-[40px] flex items-center gap-2"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                  Удалить ({selectedIds.size})
                </button>
              )}
            </div>
          )}

          {/* City filter */}
          {!editMode && (
            <div className="px-4 pb-3 flex gap-2 overflow-x-auto scrollbar-hide">
              <button
                onClick={() => setSelectedCity(null)}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors touch-manipulation min-h-[40px]",
                  selectedCity === null
                    ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                    : "bg-zinc-800/60 text-zinc-400 active:bg-zinc-700"
                )}
              >
                Все
              </button>
              {cities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => setSelectedCity(city.id)}
                  className={cn(
                    "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors touch-manipulation min-h-[40px]",
                    selectedCity === city.id
                      ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                      : "bg-zinc-800/60 text-zinc-400 active:bg-zinc-700"
                  )}
                >
                  {city.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Install Banner */}
      {showInstallBanner && !editMode && (
        <div className="mx-4 mt-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-200">Установить приложение</p>
            <p className="text-xs text-zinc-500 mt-0.5">Быстрый доступ с рабочего стола</p>
          </div>
          <button
            onClick={handleInstall}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-sm font-semibold active:bg-emerald-600 touch-manipulation"
          >
            Установить
          </button>
          <button
            onClick={() => setShowInstallBanner(false)}
            className="w-8 h-8 flex items-center justify-center text-zinc-500 touch-manipulation"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Station List */}
      <div className={cn("px-4 pt-3 pb-8 space-y-2", currentStation && !editMode && "pb-52")}>
        {filteredStations.map((station) => (
          <StationCard
            key={station.id}
            station={station}
            isActive={currentStation?.id === station.id}
            isPlaying={currentStation?.id === station.id && isPlaying}
            isLoading={currentStation?.id === station.id && isLoading}
            editMode={editMode}
            isSelected={selectedIds.has(station.id)}
            onPlay={play}
            onToggleSelect={handleToggleSelect}
          />
        ))}

        {filteredStations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-600">
            <svg className="w-12 h-12 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424" />
            </svg>
            <p className="text-sm mb-4">Нет станций</p>
            <button
              onClick={handleImportClick}
              className="px-6 py-3 rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30 text-sm font-semibold active:bg-emerald-500/25 touch-manipulation flex items-center gap-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Импортировать JSON
            </button>
          </div>
        )}
      </div>

      {/* Now Playing Bar (hidden in edit mode) */}
      {currentStation && !editMode && (
        <NowPlaying
          station={currentStation}
          isPlaying={isPlaying}
          isLoading={isLoading}
          isReconnecting={isReconnecting}
          reconnectAttempt={reconnectAttempt}
          onToggle={handleToggle}
          onPrev={handlePrev}
          onNext={handleNext}
          onStop={stop}
        />
      )}
    </div>
  );
}
