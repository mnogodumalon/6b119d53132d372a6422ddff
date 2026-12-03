import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface Auffuehrungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    titel?: string;
    beginn?: string; // Format: YYYY-MM-DD oder ISO String
    ort?: string;
    anzahl_plaetze?: number;
    preis_erwachsene?: number;
    preis_ermaessigt?: number;
    hinweis?: string;
  };
}

export interface Reservierungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    auffuehrung?: RecordUrl; // applookup -> URL zu 'Auffuehrungen' Record
    besucher_firstname?: string;
    besucher_lastname?: string;
    email?: string;
    telefon?: string;
    reservierungscode?: string;
    anzahl_erwachsene?: number;
    anzahl_ermaessigt?: number;
    gesamtpreis?: number;
    freunde?: string;
    status?: LookupValue;
    bezahlt_am?: string; // Format: YYYY-MM-DD oder ISO String
    bemerkung?: string;
  };
}

export interface ReserviertePlaetze {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    reservierung?: RecordUrl; // applookup -> URL zu 'Reservierungen' Record
    auffuehrung?: RecordUrl; // applookup -> URL zu 'Auffuehrungen' Record
    reihe?: number;
    platznummer?: number;
    preiskategorie?: LookupValue;
    preis?: number;
    status?: LookupValue;
  };
}

export const APP_IDS = {
  AUFFUEHRUNGEN: '6b119d3fdaf8902d1fbd086f',
  RESERVIERUNGEN: '6b119d43e8006c984ef82f33',
  RESERVIERTE_PLAETZE: '6b119d44a66c41535d20bad3',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'reservierungen': {
    status: [{ key: "reserviert", get label() { return lookupLabel('reservierungen', 'status', "reserviert") ?? "Reserviert"; } }, { key: "bezahlt", get label() { return lookupLabel('reservierungen', 'status', "bezahlt") ?? "Bezahlt"; } }, { key: "storniert", get label() { return lookupLabel('reservierungen', 'status', "storniert") ?? "Storniert"; } }, { key: "verfallen", get label() { return lookupLabel('reservierungen', 'status', "verfallen") ?? "Verfallen"; } }],
  },
  'reservierte_plaetze': {
    preiskategorie: [{ key: "erwachsene", get label() { return lookupLabel('reservierte_plaetze', 'preiskategorie', "erwachsene") ?? "Erwachsene"; } }, { key: "ermaessigt", get label() { return lookupLabel('reservierte_plaetze', 'preiskategorie', "ermaessigt") ?? "Ermäßigt"; } }],
    status: [{ key: "aktiv", get label() { return lookupLabel('reservierte_plaetze', 'status', "aktiv") ?? "Aktiv"; } }, { key: "storniert", get label() { return lookupLabel('reservierte_plaetze', 'status', "storniert") ?? "Storniert"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'auffuehrungen': {
    'titel': 'string/text',
    'beginn': 'date/datetimeminute',
    'ort': 'string/text',
    'anzahl_plaetze': 'number',
    'preis_erwachsene': 'number',
    'preis_ermaessigt': 'number',
    'hinweis': 'string/textarea',
  },
  'reservierungen': {
    'auffuehrung': 'applookup/select',
    'besucher_firstname': 'string/text',
    'besucher_lastname': 'string/text',
    'email': 'string/email',
    'telefon': 'string/tel',
    'reservierungscode': 'string/text',
    'anzahl_erwachsene': 'number',
    'anzahl_ermaessigt': 'number',
    'gesamtpreis': 'number',
    'freunde': 'string/textarea',
    'status': 'lookup/radio',
    'bezahlt_am': 'date/datetimeminute',
    'bemerkung': 'string/textarea',
  },
  'reservierte_plaetze': {
    'reservierung': 'applookup/select',
    'auffuehrung': 'applookup/select',
    'reihe': 'number',
    'platznummer': 'number',
    'preiskategorie': 'lookup/radio',
    'preis': 'number',
    'status': 'lookup/radio',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateAuffuehrungen = StripLookup<Auffuehrungen['fields']>;
export type CreateReservierungen = StripLookup<Reservierungen['fields']>;
export type CreateReserviertePlaetze = StripLookup<ReserviertePlaetze['fields']>;