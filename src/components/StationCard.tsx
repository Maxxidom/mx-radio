import { cn } from "@/utils/cn";
import { Equalizer } from "./Equalizer";
import type { Station } from "@/data/stations";

interface Props {
  station: Station;
  isActive: boolean;
  isPlaying: boolean;
  isLoading: boolean;
  editMode: boolean;
  isSelected: boolean;
  onPlay: (station: Station) => void;
  onToggleSelect: (id: number) => void;
}

export function StationCard({
  station,
  isActive,
  isPlaying,
  isLoading,
  editMode,
  isSelected,
  onPlay,
  onToggleSelect,
}: Props) {
  const handleClick = () => {
    if (editMode) {
      onToggleSelect(station.id);
    } else {
      onPlay(station);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center gap-3 w-full p-3.5 rounded-2xl transition-all duration-200 active:scale-[0.97] min-h-[76px]",
        "touch-manipulation select-none",
        editMode && isSelected
          ? "bg-red-500/10 ring-1 ring-red-500/40"
          : isActive
            ? "bg-zinc-800/90 ring-1 ring-emerald-500/40"
            : "bg-zinc-900/60 active:bg-zinc-800/80"
      )}
    >
      {/* Checkbox in edit mode */}
      {editMode && (
        <div
          className={cn(
            "w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center transition-colors border-2",
            isSelected
              ? "bg-red-500 border-red-500"
              : "border-zinc-600 bg-transparent"
          )}
        >
          {isSelected && (
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      )}

      {/* Cover */}
      <div
        className={cn(
          "w-14 h-14 rounded-xl flex-shrink-0 overflow-hidden bg-zinc-800 relative",
          isActive && isPlaying && !editMode && "ring-2 ring-emerald-400/60"
        )}
      >
        <img
          src={station.cover}
          alt={station.title}
          className="w-full h-full object-cover relative z-10"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        {/* Fallback icon */}
        <div className="absolute inset-0 flex items-center justify-center text-zinc-600">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
          </svg>
        </div>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 text-left">
        <p
          className={cn(
            "text-[15px] font-semibold truncate",
            editMode && isSelected
              ? "text-red-400"
              : isActive
                ? "text-emerald-400"
                : "text-zinc-100"
          )}
        >
          {station.title}
        </p>
        <p className="text-[13px] text-zinc-500 mt-0.5">{station.city.name}</p>
      </div>

      {/* Status */}
      {!editMode && (
        <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center">
          {isActive && isLoading ? (
            <div className="w-5 h-5 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
          ) : isActive && isPlaying ? (
            <Equalizer active />
          ) : (
            <svg
              className={cn("w-6 h-6", isActive ? "text-emerald-400" : "text-zinc-500")}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M8 5.14v14l11-7-11-7z" />
            </svg>
          )}
        </div>
      )}
    </button>
  );
}
