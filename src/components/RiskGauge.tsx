import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../types/khedma.ts';

interface RiskIndicatorProps {
  level: RiskLevel;
  label: string;
}

export function RiskStatusTag({ level, label }: RiskIndicatorProps) {
  if (level === 'HIGH RISK') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold tracking-wide border border-red-300 bg-red-50 text-red-800 dark:border-red-800/70 dark:bg-red-950/50 dark:text-red-300 rounded-md whitespace-nowrap shrink-0">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (level === 'MEDIUM RISK') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold tracking-wide border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-300 rounded-md whitespace-nowrap shrink-0">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold tracking-wide border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 rounded-md whitespace-nowrap shrink-0">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  scoreLabel: string;
  levelLabel: string;
}

export function RiskGauge({ score, level, scoreLabel, levelLabel }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const strokeColor =
    level === 'HIGH RISK'
      ? 'stroke-red-600 dark:stroke-red-500'
      : level === 'MEDIUM RISK'
      ? 'stroke-amber-500 dark:stroke-amber-400'
      : 'stroke-emerald-600 dark:stroke-emerald-500';

  const radius = 38;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-28 h-16 shrink-0 flex items-end justify-center">
        <svg viewBox="0 0 100 56" className="w-28 h-16 overflow-visible" aria-hidden="true">
          <path
            d="M 12 48 A 38 38 0 0 1 88 48"
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 12 48 A 38 38 0 0 1 88 48"
            fill="none"
            className={`${strokeColor} transition-all duration-500`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="absolute bottom-0 text-center leading-none">
          <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {clamped}
          </span>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">/100</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {scoreLabel}
        </span>
        <RiskStatusTag level={level} label={levelLabel} />
      </div>
    </div>
  );
}
