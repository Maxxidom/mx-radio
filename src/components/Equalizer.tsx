export function Equalizer({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <div className="flex items-end gap-[3px] h-5">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="w-[3px] rounded-full bg-emerald-400"
          style={{
            animation: `eq ${0.4 + i * 0.15}s ease-in-out infinite alternate`,
            height: "4px",
          }}
        />
      ))}
    </div>
  );
}
