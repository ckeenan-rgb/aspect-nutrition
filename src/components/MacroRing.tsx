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

interface MiniRingProps {
  current: number;
  target: number;
  label: string;
  color: string;
}

export function MiniMacroRing({ current, target, label, color }: MiniRingProps) {
  const sw = 5;
  const r = (36 - sw) / 2;
  const circ = 2 * Math.PI * r;
  const pct = target > 0 ? Math.min(current / target, 1) : 0;
  const over = current > target * 1.1;
  const hit = current >= target * 0.9 && current <= target * 1.1;
  const ringColor = over ? '#f59e0b' : hit ? '#22c55e' : color;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-9 h-9">
        <svg viewBox="0 0 36 36" className="-rotate-90 w-full h-full">
          <circle cx="18" cy="18" r={r} fill="none" stroke="#e4e4e7" strokeWidth={sw} />
          <circle cx="18" cy="18" r={r} fill="none" stroke={ringColor} strokeWidth={sw}
            strokeDasharray={circ} strokeDashoffset={(1 - pct) * circ}
            strokeLinecap="round" className="transition-all duration-300" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[8px] font-bold text-zinc-700">{Math.round(current)}</span>
        </div>
      </div>
      <span className="text-[8px] text-zinc-500 leading-none mt-0.5">{label}</span>
    </div>
  );
}
