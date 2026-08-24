import { type ReactNode } from 'react';

type Tone =
  | 'emerald'
  | 'sky'
  | 'amber'
  | 'rose'
  | 'slate'
  | 'violet'
  | 'indigo';

const tones: Record<Tone, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/25',
  sky: 'bg-sky-500/10 text-sky-300 ring-sky-400/25',
  amber: 'bg-amber-500/10 text-amber-300 ring-amber-400/25',
  rose: 'bg-rose-500/10 text-rose-300 ring-rose-400/25',
  slate: 'bg-slate-700/40 text-slate-300 ring-slate-500/30',
  violet: 'bg-violet-500/10 text-violet-300 ring-violet-400/25',
  indigo: 'bg-indigo-500/10 text-indigo-300 ring-indigo-400/25',
};

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({ tone = 'slate', children, className = '', dot = false }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
