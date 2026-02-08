import { cn } from "@/utils/cn";
import type { Station } from "@/data/stations";

interface Props {
  station: Station;
  isPlaying: boolean;
  isLoading: boolean;
  isReconnecting: boolean;
  reconnectAttempt: number;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onStop: () => void;
}

export function NowPlaying({
  station,
  isPlaying,
  isLoading,
  isReconnecting,
  reconnectAttempt,
  onToggle,
  onPrev,
  onNext,
  onStop,
}: Props) {
  const statusText = isReconnecting
    ? `Переподключение... (${reconnectAttempt})`
    : isLoading
      ? "Подключение..."
      : isPlaying
        ? "В эфире"
        : "Пауза";

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="bg-gradient-to-t from-zinc-950 via-zinc-950/98 to-zinc-950/90 backdrop-blur-xl border-t border-zinc-800/50 pb-[env(safe-area-inset-bottom)]">
        {/* Reconnect indicator */}
        {isReconnecting && (
          <div className="px-4 pt-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-xs text-amber-400 font-medium">
                Восстановление связи... попытка {reconnectAttempt}
              </span>
            </div>
          </div>
        )}

        <div className="px-4 pt-3 pb-3">
          {/* Station info row */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className={cn(
                "w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 flex-shrink-0 relative",
                isPlaying && "ring-2 ring-emerald-400/50",
                isReconnecting && "ring-2 ring-amber-400/50"
              )}
            >
              <img
                src={station.cover}
                alt={station.title}
                className="w-full h-full object-cover relative z-10"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-zinc-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424" />
                </svg>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-semibold text-zinc-100 truncate">{station.title}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                {isPlaying && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
                {isReconnecting && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                )}
                <p className={cn(
                  "text-[13px]",
                  isReconnecting ? "text-amber-400" : "text-zinc-500"
                )}>
                  {statusText}
                </p>
              </div>
            </div>
            <button
              onClick={onStop}
              className="w-10 h-10 flex items-center justify-center text-zinc-500 active:text-zinc-300 touch-manipulation"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={onPrev}
              className="w-16 h-16 flex items-center justify-center rounded-2xl bg-zinc-800/80 active:bg-zinc-700 transition-colors touch-manipulation"
            >
              <svg className="w-7 h-7 text-zinc-200" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
              </svg>
            </button>

            <button
              onClick={onToggle}
              className="w-20 h-20 flex items-center justify-center rounded-full bg-emerald-500 active:bg-emerald-600 transition-all touch-manipulation active:scale-95"
            >
              {isLoading || isReconnecting ? (
                <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isPlaying ? (
                <svg className="w-9 h-9 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-9 h-9 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              onClick={onNext}
              className="w-16 h-16 flex items-center justify-center rounded-2xl bg-zinc-800/80 active:bg-zinc-700 transition-colors touch-manipulation"
            >
              <svg className="w-7 h-7 text-zinc-200" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
