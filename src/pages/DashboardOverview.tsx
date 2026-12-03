import { useMemo, useState } from 'react';
import { format, parseISO, addMinutes } from 'date-fns';
import { IconAlertTriangle, IconSearch, IconTicket, IconCash, IconArmchair, IconX } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { EnrichedReservierungen } from '@/types/enriched';
import { extractRecordId } from '@/services/livingAppsService';
import { formatCurrency, lookupKey } from '@/lib/formatters';
import { tx, appLabel, dateFnsLocale } from '@/i18n';
import { useClock, gruss, namen } from '@/lib/polish';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { Button } from '@/components/ui/button';

type StatusFilter = 'all' | 'reserviert' | 'bezahlt' | 'inaktiv';

const CUTOFF_MIN = 15;

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { auffuehrungen, reservierungen, reserviertePlaetze } = data;
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'reservierungen') return undefined;
      const rec = top.record;
      if (lookupKey(rec.fields.status) !== 'reserviert') return undefined;
      const go = flowActionFor('reservierungen', 'status', rec.record_id, 'bezahlt');
      return go ? { label: tx('Als bezahlt abhaken'), onClick: go } : undefined;
    },
  });
  const enrichedReservierungen = crud.enriched.reservierungen;
  const clock = useClock();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  const statusOf = (r: { fields: { status?: unknown } }) => lookupKey(r.fields.status) ?? 'reserviert';

  const sorted = useMemo(
    () => [...auffuehrungen].sort((a, b) => (a.fields.beginn ?? '').localeCompare(b.fields.beginn ?? '')),
    [auffuehrungen],
  );
  const nowKey = format(clock, "yyyy-MM-dd'T'HH:mm");
  const next = sorted.find(a => (a.fields.beginn ?? '') >= nowKey) ?? sorted[sorted.length - 1];
  const activeId = selectedId ?? next?.record_id ?? null;
  const selected = sorted.find(a => a.record_id === activeId);

  // Belegung: aktive Plätze einer noch gültigen Reservierung
  const occupied = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of reserviertePlaetze) {
      if ((lookupKey(p.fields.status) ?? 'aktiv') !== 'aktiv') continue;
      const resId = extractRecordId(p.fields.reservierung);
      const parent = resId ? reservierungen.find(r => r.record_id === resId) : undefined;
      if (parent && ['storniert', 'verfallen'].includes(statusOf(parent))) continue;
      const aId = extractRecordId(p.fields.auffuehrung);
      if (!aId) continue;
      m.set(aId, (m.get(aId) ?? 0) + 1);
    }
    return m;
  }, [reserviertePlaetze, reservierungen]);

  const freeOf = (id: string, total?: number) => Math.max(0, (total ?? 120) - (occupied.get(id) ?? 0));

  const startOf = (r: EnrichedReservierungen) => {
    const a = r.fields.auffuehrung ? data.auffuehrungenMap.get(extractRecordId(r.fields.auffuehrung) ?? '') : undefined;
    return a?.fields.beginn ?? '';
  };

  // Nicht abgeholt: 15 Minuten vor Beginn ist die Frist abgelaufen
  const expired = enrichedReservierungen.filter(r => {
    if (statusOf(r) !== 'reserviert') return false;
    const s = startOf(r);
    return !!s && format(addMinutes(parseISO(s), -CUTOFF_MIN), "yyyy-MM-dd'T'HH:mm") <= nowKey;
  });

  const fullName = (r: EnrichedReservierungen) => `${r.fields.besucher_firstname ?? ''} ${r.fields.besucher_lastname ?? ''}`.trim() || '—';
  const seatCount = (r: EnrichedReservierungen) => (r.fields.anzahl_erwachsene ?? 0) + (r.fields.anzahl_ermaessigt ?? 0);

  const forSelected = enrichedReservierungen.filter(r => extractRecordId(r.fields.auffuehrung) === activeId);
  const counts = {
    reserviert: forSelected.filter(r => statusOf(r) === 'reserviert').length,
    bezahlt: forSelected.filter(r => statusOf(r) === 'bezahlt').length,
    inaktiv: forSelected.filter(r => ['storniert', 'verfallen'].includes(statusOf(r))).length,
  };

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;
  const base = searching ? enrichedReservierungen : forSelected;
  const rows = base
    .filter(r => {
      if (searching) {
        const hay = `${r.fields.reservierungscode ?? ''} ${fullName(r)} ${r.fields.email ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const st = statusOf(r);
      if (filter === 'all') return true;
      if (filter === 'inaktiv') return st === 'storniert' || st === 'verfallen';
      return st === filter;
    })
    .sort((a, b) => fullName(a).localeCompare(fullName(b)));

  const fmtStart = (iso?: string) => {
    if (!iso) return '—';
    try { return format(parseISO(iso), 'EEE dd.MM. HH:mm', { locale: dateFnsLocale() }); } catch { return iso; }
  };

  const statusWord = (r: EnrichedReservierungen) => {
    const st = statusOf(r);
    if (st === 'bezahlt') return <span className="font-medium text-emerald-600">{tx('Bezahlt')}</span>;
    if (st === 'reserviert') return <span className="font-medium text-amber-600">{tx('Zahlung offen')}</span>;
    if (st === 'verfallen') return <span className="font-medium text-muted-foreground">{tx('Verfallen')}</span>;
    return <span className="font-medium text-muted-foreground">{tx('Storniert')}</span>;
  };

  const payAction = (r: EnrichedReservierungen) => {
    if (statusOf(r) !== 'reserviert') return undefined;
    const go = flowActionFor('reservierungen', 'status', r.record_id, 'bezahlt');
    return go ? { label: tx('Bezahlt'), onClick: go } : undefined;
  };

  const openRes = (id: string) => {
    const r = reservierungen.find(x => x.record_id === id);
    if (r) crud.reservierungen.openDetail(r);
  };

  const selectedFree = selected ? freeOf(selected.record_id, selected.fields.anzahl_plaetze) : 0;
  const openToCollect = enrichedReservierungen
    .filter(r => statusOf(r) === 'reserviert' && !expired.includes(r))
    .sort((a, b) => startOf(a).localeCompare(startOf(b)));
  const latest = [...enrichedReservierungen]
    .sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? ''))
    .slice(0, 5);

  const secondLineFor = (r: EnrichedReservierungen) => (
    <>
      {statusWord(r)}
      <span className="text-muted-foreground"> · {r.auffuehrungName} · {fmtStart(startOf(r))}</span>
    </>
  );

  const context = (() => {
    if (!next) return tx('Lege die erste Aufführung an, dann erscheint hier die Belegung.');
    const nf = freeOf(next.record_id, next.fields.anzahl_plaetze);
    if (expired.length > 0) {
      return tx`Bei ${namen(expired.map(fullName))} ist die Abholfrist abgelaufen — „${next.fields.titel ?? ''}“ hat noch ${nf} freie Plätze.`;
    }
    if (openToCollect.length > 0) {
      return tx`Nächste Aufführung „${next.fields.titel ?? ''}“, ${fmtStart(next.fields.beginn)} — noch ${nf} Plätze frei, ${namen(openToCollect.map(fullName))} zahlen an der Abendkasse.`;
    }
    return tx`Nächste Aufführung „${next.fields.titel ?? ''}“, ${fmtStart(next.fields.beginn)} — noch ${nf} Plätze frei.`;
  })();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
        <p className="text-sm text-muted-foreground">{context}</p>
      </div>

      <DashboardGrid
        variant="wide"
        hero={expired.length > 0 ? (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={{ label: tx('Reservierung prüfen'), onClick: () => crud.reservierungen.openEdit(expired[0]) }}
          >
            <b>{namen(expired.map(fullName))}</b>{' '}
            {tx`${countOf('reservierungen', expired.length, appLabel('reservierungen'))} nicht abgeholt — die Plätze verfallen ${CUTOFF_MIN} Minuten vor Beginn.`}
          </HeroBanner>
        ) : undefined}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Freie Plätze')}
              value={selected ? `${selectedFree} / ${selected.fields.anzahl_plaetze ?? 120}` : '—'}
              icon={<IconArmchair size={16} className="text-muted-foreground" />}
              tone={selectedFree === 0 && selected ? 'destructive' : 'default'}
            />
            <StatStripItem
              title={tx('Zahlung offen')}
              value={counts.reserviert}
              icon={<IconCash size={16} className="text-muted-foreground" />}
              tone={counts.reserviert > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'reserviert' ? 'all' : 'reserviert'))}
              active={filter === 'reserviert'}
            />
            <StatStripItem
              title={tx('Bezahlt')}
              value={counts.bezahlt}
              icon={<IconTicket size={16} className="text-muted-foreground" />}
              tone={counts.bezahlt > 0 ? 'success' : 'default'}
              onClick={() => setFilter(f => (f === 'bezahlt' ? 'all' : 'bezahlt'))}
              active={filter === 'bezahlt'}
            />
            <StatStripItem
              title={tx('Storniert / verfallen')}
              value={counts.inaktiv}
              icon={<IconX size={16} className="text-muted-foreground" />}
              onClick={() => setFilter(f => (f === 'inaktiv' ? 'all' : 'inaktiv'))}
              active={filter === 'inaktiv'}
            />
          </StatStrip>
        }
        primary={
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {sorted.map(a => {
                const total = a.fields.anzahl_plaetze ?? 120;
                const free = freeOf(a.record_id, total);
                const used = total - free;
                const isSel = a.record_id === activeId;
                return (
                  <button
                    key={a.record_id}
                    type="button"
                    onClick={() => setSelectedId(a.record_id)}
                    className={`min-w-0 overflow-hidden rounded-xl border p-3 text-left transition-colors ${isSel ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted'}`}
                  >
                    <div className="truncate text-xs text-muted-foreground">{fmtStart(a.fields.beginn)}</div>
                    <div className="truncate text-sm font-medium">{a.fields.titel}</div>
                    <div className="mt-2 text-lg font-semibold tabular-nums">
                      {free}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">{tx('frei')}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={`h-full ${free === 0 ? 'bg-destructive' : 'bg-primary'}`} style={{ width: `${Math.min(100, (used / total) * 100)}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center gap-3 border-b border-border p-3">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold">
                    {searching ? tx('Suchergebnisse') : selected ? tx`Reservierungen — ${selected.fields.titel ?? ''}` : appLabel('reservierungen')}
                  </h2>
                  <p className="truncate text-xs text-muted-foreground">{tx('Code, Name oder E-Mail eingeben — die Suche gilt für alle Abende')}</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <IconSearch size={16} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder={tx('Reservierungscode')}
                    className="h-10 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-sm outline-none focus:border-primary"
                  />
                </div>
                {crud.reservierungen.canWrite && (
                  <Button size="sm" onClick={() => crud.reservierungen.openCreate({ auffuehrung: activeId ?? undefined, status: 'reserviert' })}>
                    {tx('Neue Reservierung')}
                  </Button>
                )}
              </div>
              {rows.length === 0 ? (
                <p className="p-6 text-center text-sm text-muted-foreground">
                  {searching ? tx('Keine Reservierung mit diesem Code gefunden.') : tx('Für diese Auswahl gibt es keine Reservierungen.')}
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {rows.map(r => {
                    const act = payAction(r);
                    return (
                      <li
                        key={r.record_id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openRes(r.record_id)}
                        onKeyDown={e => { if (e.key === 'Enter') openRes(r.record_id); }}
                        className="flex cursor-pointer flex-wrap items-center gap-3 px-3 py-3 hover:bg-muted/50"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{fullName(r)}</div>
                          <div className="truncate text-xs">
                            {statusWord(r)}
                            <span className="text-muted-foreground">
                              {' · '}{seatCount(r) === 1 ? tx`${seatCount(r)} Platz` : tx`${seatCount(r)} Plätze`}
                              {' · '}{formatCurrency(r.fields.gesamtpreis)}
                              {searching ? ` · ${r.auffuehrungName}` : ''}
                            </span>
                          </div>
                        </div>
                        <code className="rounded bg-muted px-2 py-1 text-xs font-mono">{r.fields.reservierungscode ?? '—'}</code>
                        {act && (
                          <Button size="sm" onClick={e => { e.stopPropagation(); act.onClick(); }}>
                            {tx('Bezahlt abhaken')}
                          </Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        }
        aside={
          <>
            <WorkList
              title={tx('An der Abendkasse offen')}
              items={openToCollect.map(r => ({
                id: r.record_id,
                title: fullName(r),
                secondLine: secondLineFor(r),
                action: payAction(r),
              }))}
              onItemClick={openRes}
              empty={{ text: next ? tx`Nichts offen — nächste Aufführung: „${next.fields.titel ?? ''}“` : tx('Nichts offen.') }}
            />
            <WorkList
              title={tx('Zuletzt reserviert')}
              items={latest.map(r => ({
                id: r.record_id,
                title: fullName(r),
                secondLine: secondLineFor(r),
              }))}
              onItemClick={openRes}
              empty={{ text: tx('Noch keine Reservierungen eingegangen.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
