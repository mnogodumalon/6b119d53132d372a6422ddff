// Auto-generated. Per-entity form-enhancements config for "Reservierte Plätze".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["reservierung", "auffuehrung", {"row": ["reihe", "platznummer"], "cols": "1fr 1fr"}, {"row": ["preiskategorie", "status"], "cols": "1fr 1fr"}, "preis"],
  defaults: {
    'status': { kind: 'lookup', key: 'aktiv', label: 'Aktiv' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
