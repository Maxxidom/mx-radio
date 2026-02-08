import { useEffect } from "react";
import { cn } from "@/utils/cn";

interface Props {
  message: string;
  type: "success" | "error" | "info";
  visible: boolean;
  onHide: () => void;
}

export function Toast({ message, type, visible, onHide }: Props) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onHide, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  return (
    <div className="fixed top-[env(safe-area-inset-top)] left-0 right-0 z-[100] px-4 pt-4 pointer-events-none">
      <div
        className={cn(
          "mx-auto max-w-sm px-4 py-3 rounded-2xl text-sm font-medium text-center shadow-2xl pointer-events-auto",
          "animate-[slideDown_0.3s_ease-out]",
          type === "success" && "bg-emerald-500/90 text-white backdrop-blur-sm",
          type === "error" && "bg-red-500/90 text-white backdrop-blur-sm",
          type === "info" && "bg-zinc-700/90 text-zinc-100 backdrop-blur-sm"
        )}
      >
        {message}
      </div>
    </div>
  );
}
