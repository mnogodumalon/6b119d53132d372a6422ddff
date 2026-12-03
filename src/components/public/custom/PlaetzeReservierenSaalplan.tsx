// block-brief: d2ae2d299654
import type { UnitsBlockContract } from '@/lib/journey/usePublicEntry';
import { IconX, IconCheck } from '@tabler/icons-react';

export default function PlaetzeReservierenSaalplan(props: UnitsBlockContract) {
  const { fields, stock, taken, value, max, rejected, locked, onChange } = props;
  const rowField = fields[0] ?? 'reihe';
  const seatField = fields[1] ?? 'platznummer';
  const rows = stock[rowField] ?? [];
  const seats = stock[seatField] ?? [];

  const same = (a: Record<string, string>, r: string, s: string) =>
    a[rowField] === r && a[seatField] === s;
  const has = (list: Array<Record<string, string>>, r: string, s: string) =>
    list.some((u) => same(u, r, s));

  const full = max !== null && value.length >= max;

  const toggle = (r: string, s: string) => {
    if (locked || has(taken, r, s)) return;
    if (has(value, r, s)) {
      onChange(value.filter((u) => !same(u, r, s)));
      return;
    }
    if (full) return;
    onChange([...value, { [rowField]: r, [seatField]: s }]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="inline-block h-4 w-4 rounded border border-border bg-background" /> Frei
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-primary text-primary-foreground">
            <IconCheck size={12} />
          </span>
          Gewählt
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-border bg-muted">
            <IconX size={12} />
          </span>
          Reserviert
        </span>
        {max !== null && (
          <span aria-live="polite">
            {value.length} von {max} Plätzen gewählt
          </span>
        )}
      </div>

      {full && (
        <p className="text-sm text-muted-foreground" role="status">
          Höchstzahl erreicht: Es sind höchstens {max} Plätze wählbar.
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-border p-3">
        <div className="mx-auto w-max">
          <div className="mb-4 rounded-md bg-muted py-2 text-center text-sm font-medium text-muted-foreground">
            Bühne
          </div>
          <div className="space-y-1">
            {rows.map((r) => (
              <div key={r} className="flex items-center gap-1" role="group" aria-label={`Reihe ${r}`}>
                <span className="w-14 shrink-0 text-sm text-muted-foreground">Reihe {r}</span>
                {seats.map((s) => {
                  const unit = { [rowField]: r, [seatField]: s };
                  const isTaken = has(taken, r, s);
                  const chosen = has(value, r, s);
                  const refused = rejected.some((x) => same(x.value, r, s));
                  const blocked = locked || (!chosen && full);
                  const cls = isTaken
                    ? 'border-border bg-muted text-muted-foreground line-through cursor-not-allowed'
                    : chosen
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background hover:bg-muted';
                  return (
                    <button
                      key={s}
                      type="button"
                      data-block-value={JSON.stringify(unit)}
                      {...(isTaken ? { 'data-block-unavailable': '' } : {})}
                      {...(chosen ? { 'data-block-chosen': '' } : {})}
                      {...(refused ? { 'data-block-rejected': '' } : {})}
                      aria-pressed={chosen}
                      aria-disabled={isTaken || blocked}
                      aria-label={`Reihe ${r}, Platz ${s}${isTaken ? ', reserviert' : chosen ? ', gewählt' : ', frei'}`}
                      onClick={() => toggle(r, s)}
                      className={`relative inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded border text-sm font-medium transition-colors ${cls} ${
                        refused ? 'ring-2 ring-destructive' : ''
                      } ${!isTaken && blocked && !chosen ? 'opacity-60' : ''}`}
                    >
                      {isTaken ? <IconX size={14} className="mr-0.5" aria-hidden /> : null}
                      <span>{s}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {rejected.length > 0 && (
        <ul className="space-y-1 text-sm text-destructive" role="alert">
          {rejected.map((x, i) => (
            <li key={i}>
              Reihe {x.value[rowField]}, Platz {x.value[seatField]}: {x.reason}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
