import { Bell, RefreshCw, Search } from 'lucide-react';

interface HeaderProps {
  onSync: () => void;
  syncing: boolean;
}

export function Header({ onSync, syncing }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 glass">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-emerald-500 text-white">
            <span className="text-xs font-bold">M</span>
          </div>
          <span className="text-sm font-semibold text-white">Myndy</span>
        </div>

        <div className="relative hidden flex-1 sm:block sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search emails, leads, logs…"
            className="h-9 w-full rounded-lg border border-slate-700/80 bg-slate-800/50 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
          />
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={onSync}
            disabled={syncing}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm font-medium text-slate-200 transition-all hover:bg-slate-800 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">
              {syncing ? 'Syncing…' : 'Run Manual Daily Sync'}
            </span>
          </button>

          <button
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/50 text-slate-300 transition-colors hover:bg-slate-800"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>

          <div className="ml-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/50 py-1 pl-1 pr-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-slate-200 to-slate-400 text-xs font-semibold text-slate-900">
              AK
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-xs font-semibold text-white">Alex Kane</p>
              <p className="text-[10px] text-slate-400">Ops Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
