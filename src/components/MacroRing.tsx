interface MacroRingProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
}

export function MacroRing({ label, current, target, unit, color }: MacroRingProps) {
  const strokeWidth = 8;
  const pct = Math.min(current / target, 1);
  const overTarget = current > target;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-full aspect-square">
        <svg viewBox="0 0 100 100" className="-rotate-90 w-full h-full">
          <circle
            cx="50"
            cy="50"
            r={`${(100 - strokeWidth) / 2}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-zinc-200"
          />
          <circle
            cx="50"
            cy="50"
            r={`${(100 - strokeWidth) / 2}`}
            fill="none"
            stroke={overTarget ? '#ef4444' : color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${2 * Math.PI * (100 - strokeWidth) / 2}`}
            strokeDashoffset={`${(1 - pct) * 2 * Math.PI * (100 - strokeWidth) / 2}`}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-base font-bold text-zinc-900">{Math.round(current)}</span>
          <span className="text-[9px] text-zinc-500 leading-tight">/ {target}{unit}</span>
        </div>
      </div>
      <span className="text-xs font-medium text-zinc-700">{label}</span>
    </div>
  );
}
