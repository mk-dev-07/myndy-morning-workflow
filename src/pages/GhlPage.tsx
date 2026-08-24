import { useMemo, useState } from 'react';
import {
  Ban,
  BarChart3,
  Check,
  Eye,
  Filter,
  MousePointerClick,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { abTestStats, dndCleanupSteps, smartlistLeads } from '@/lib/mockData';
import { Card, PageHeader, SectionHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

type ListFilter = 'all' | '01_Hot_Prospects' | 'Myndy_free';
type TemplateFilter = 'all' | 'A' | 'B';

export function GhlPage() {
  const { notify } = useToast();
  const [listFilter, setListFilter] = useState<ListFilter>('all');
  const [tplFilter, setTplFilter] = useState<TemplateFilter>('all');

  const filtered = useMemo(
    () =>
      smartlistLeads.filter(
        (l) =>
          (listFilter === 'all' || l.smartlist === listFilter) &&
          (tplFilter === 'all' || l.template === tplFilter),
      ),
    [listFilter, tplFilter],
  );

  const stats = useMemo(() => {
    const total = filtered.length || 1;
    return {
      delivered: Math.round((filtered.filter((l) => l.delivered).length / total) * 100),
      opened: Math.round((filtered.filter((l) => l.opened).length / total) * 100),
      clicked: Math.round((filtered.filter((l) => l.clicked).length / total) * 100),
      count: filtered.length,
    };
  }, [filtered]);

  const dndRemoved = smartlistLeads.filter((l) => l.dndStatus === 'removed');
  const dndFlagged = smartlistLeads.filter((l) => l.dndStatus === 'flagged');
  const clean = smartlistLeads.filter((l) => l.dndStatus === 'clean');

  const winner =
    abTestStats.templateA.openRate > abTestStats.templateB.openRate ? 'A' : 'B';

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      <PageHeader
        title="GHL Smartlists & Outreach"
        description="Monitor 01_Hot_Prospects and Myndy_free · DND cleanup · A/B testing"
        actions={
          <>
            <Button icon={<Filter className="h-4 w-4" />} onClick={() => notify('DND cleanup re-run scheduled for tonight', 'info')}>
              Re-run DND Cleanup
            </Button>
            <Button variant="primary" icon={<Send className="h-4 w-4" />} onClick={() => notify('New outreach campaign drafted — 10 recipients queued', 'success')}>
              New Outreach
            </Button>
          </>
        }
      />

      {/* DND Cleanup */}
      <Card className="p-5">
        <SectionHeader
          title="DND Cleanup Filtering"
          description="Compliance filter that scrubs do-not-contact numbers before any outreach send"
          icon={<ShieldCheck className="h-4 w-4" />}
          actions={<Badge tone="emerald" dot>Completed 06:14 AM</Badge>}
        />
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-0 lg:col-span-2">
            {dndCleanupSteps.map((step, idx) => (
              <div key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
                {idx < dndCleanupSteps.length - 1 && (
                  <span className="absolute left-[11px] top-7 h-full w-px bg-slate-700" aria-hidden />
                )}
                <div className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check className="h-3.5 w-3.5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-200">{step.label}</p>
                  <p className="text-xs text-slate-500">{step.detail}</p>
                </div>
                <span className="font-mono text-xs text-slate-400">{step.count}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            <DndStat label="Scanned" value={smartlistLeads.length} tone="slate" icon={Users} />
            <DndStat label="Flagged" value={dndFlagged.length} tone="amber" icon={Filter} />
            <DndStat label="Removed" value={dndRemoved.length} tone="rose" icon={Ban} />
          </div>
        </div>
      </Card>

      {/* A/B Test Panel */}
      <Card className="p-5">
        <SectionHeader
          title="A/B Test Results — Template A vs. Template B"
          description="24-hour delivery & engagement across both Smartlists"
          icon={<BarChart3 className="h-4 w-4" />}
          actions={<Badge tone="emerald">Winner: Template {winner}</Badge>}
        />
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <TemplateCard
            label="Template A"
            subject={abTestStats.templateA.subject}
            sent={abTestStats.templateA.sent}
            delivered={abTestStats.templateA.delivered}
            opened={abTestStats.templateA.opened}
            clicked={abTestStats.templateA.clicked}
            openRate={abTestStats.templateA.openRate}
            clickRate={abTestStats.templateA.clickRate}
            tone="sky"
            isWinner={winner === 'A'}
          />
          <TemplateCard
            label="Template B"
            subject={abTestStats.templateB.subject}
            sent={abTestStats.templateB.sent}
            delivered={abTestStats.templateB.delivered}
            opened={abTestStats.templateB.opened}
            clicked={abTestStats.templateB.clicked}
            openRate={abTestStats.templateB.openRate}
            clickRate={abTestStats.templateB.clickRate}
            tone="violet"
            isWinner={winner === 'B'}
          />
        </div>
      </Card>

      {/* Smartlist table */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-800 p-5">
          <SectionHeader
            title="Smartlist Leads"
            description={`${clean.length} clean · ${dndFlagged.length} flagged · ${dndRemoved.length} removed`}
            icon={<Users className="h-4 w-4" />}
          />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-800/60 p-1">
              {(['all', '01_Hot_Prospects', 'Myndy_free'] as ListFilter[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setListFilter(l)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${listFilter === l ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {l === 'all' ? 'All Lists' : l.replace('_', ' ')}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-slate-800/60 p-1">
              {(['all', 'A', 'B'] as TemplateFilter[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTplFilter(t)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${tplFilter === t ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  {t === 'all' ? 'All Templates' : `Template ${t}`}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MiniStat label="In view" value={String(stats.count)} />
            <MiniStat label="Delivered" value={`${stats.delivered}%`} icon={Send} />
            <MiniStat label="Opened" value={`${stats.opened}%`} icon={Eye} />
            <MiniStat label="Clicked" value={`${stats.clicked}%`} icon={MousePointerClick} />
          </div>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Lead</th>
                <th className="px-5 py-3">Smartlist</th>
                <th className="px-5 py-3">Template</th>
                <th className="px-5 py-3">DND</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Last Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((lead) => (
                <tr key={lead.id} className="group transition-colors hover:bg-slate-800/30">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-800 text-xs font-semibold text-slate-300">
                        {lead.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="leading-tight">
                        <p className="font-medium text-slate-100">{lead.name}</p>
                        <p className="text-xs text-slate-500">{lead.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={lead.smartlist === '01_Hot_Prospects' ? 'amber' : 'slate'}>
                      {lead.smartlist.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold ${lead.template === 'A' ? 'bg-sky-500/15 text-sky-300' : 'bg-violet-500/15 text-violet-300'}`}>
                      {lead.template}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {lead.dndStatus === 'clean' && <Badge tone="emerald">Clean</Badge>}
                    {lead.dndStatus === 'flagged' && <Badge tone="amber" dot>Flagged</Badge>}
                    {lead.dndStatus === 'removed' && <Badge tone="rose">Removed</Badge>}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      <Pill ok={lead.delivered} label="Sent" />
                      <Pill ok={lead.opened} label="Open" />
                      <Pill ok={lead.clicked} label="Click" />
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-slate-500">{lead.lastActivity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function DndStat({ label, value, tone, icon: Icon }: { label: string; value: number; tone: 'slate' | 'amber' | 'rose'; icon: typeof Users }) {
  const tones = {
    slate: 'text-slate-300',
    amber: 'text-amber-400',
    rose: 'text-rose-400',
  };
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-3">
      <Icon className={`h-4 w-4 ${tones[tone]}`} />
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function MiniStat({ label, value, icon: Icon }: { label: string; value: string; icon?: typeof Send }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-3">
      {Icon && <Icon className="mb-1 h-3 w-3 text-slate-400" />}
      <p className="text-lg font-semibold text-white">{value}</p>
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function Pill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium ${ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
      {ok && <Check className="h-2.5 w-2.5" />}
      {label}
    </span>
  );
}

function TemplateCard({
  label,
  subject,
  sent,
  delivered,
  opened,
  clicked,
  openRate,
  clickRate,
  tone,
  isWinner,
}: {
  label: string;
  subject: string;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  openRate: number;
  clickRate: number;
  tone: 'sky' | 'violet';
  isWinner: boolean;
}) {
  const colors = {
    sky: { text: 'text-sky-400', bar: 'bg-sky-500', ring: 'ring-sky-500/30' },
    violet: { text: 'text-violet-400', bar: 'bg-violet-500', ring: 'ring-violet-500/30' },
  };
  const c = colors[tone];
  return (
    <div className={`rounded-xl border border-slate-800 bg-slate-800/30 p-4 ring-1 ${c.ring} ${isWinner ? 'ring-2' : ''}`}>
      <div className="flex items-center justify-between">
        <p className={`text-sm font-semibold ${c.text}`}>{label}</p>
        {isWinner && <Badge tone="emerald" dot>Winner</Badge>}
      </div>
      <p className="mt-1 text-xs text-slate-400 italic">"{subject}"</p>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        <Stat label="Sent" value={sent} />
        <Stat label="Deliv." value={delivered} />
        <Stat label="Opened" value={opened} />
        <Stat label="Clicked" value={clicked} />
      </div>
      <div className="mt-4 space-y-3">
        <Bar label="Open Rate" pct={openRate} color={c.bar} />
        <Bar label="Click Rate" pct={clickRate} color={c.bar} />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-slate-900/60 py-2">
      <p className="text-base font-semibold text-white">{value}</p>
      <p className="text-[10px] text-slate-500">{label}</p>
    </div>
  );
}

function Bar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-semibold text-white">{pct}%</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-900">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
