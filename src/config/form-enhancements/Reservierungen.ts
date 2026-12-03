// Auto-generated. Per-entity form-enhancements config for "Reservierungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["auffuehrung", {"row": ["besucher_firstname", "besucher_lastname"]}, "reservierungscode", "status", {"row": ["anzahl_erwachsene", "anzahl_ermaessigt"], "cols": "1fr 1fr"}, "gesamtpreis", {"row": ["email", "telefon"], "cols": "1fr 1fr"}, "bezahlt_am", "freunde", "bemerkung"],
  defaults: {
    'anzahl_erwachsene': { kind: 'literal', value: 1 },
    'anzahl_ermaessigt': { kind: 'literal', value: 0 },
    'status': { kind: 'lookup', key: 'reserviert', label: 'Reserviert' },
  },
  computed: {
    'gesamtpreis': { op: 'add', left: { op: 'mul', left: { kind: 'field', key: 'anzahl_erwachsene' }, right: { kind: 'applookup', ownKey: 'auffuehrung', lookupKey: 'preis_erwachsene' } }, right: { op: 'mul', left: { kind: 'field', key: 'anzahl_ermaessigt' }, right: { kind: 'applookup', ownKey: 'auffuehrung', lookupKey: 'preis_ermaessigt' } } },
  },
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
