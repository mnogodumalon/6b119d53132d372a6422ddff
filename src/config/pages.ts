/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "plaetze-reservieren": {
    "slug": "plaetze-reservieren",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "subject",
        "entity": "auffuehrungen",
        "parentRef": null,
        "mode": "all",
        "conditions": [],
        "maxRecords": null,
        "title": "titel",
        "body": [
          "ort",
          "anzahl_plaetze",
          "preis_erwachsene",
          "preis_ermaessigt",
          "hinweis"
        ],
        "scopedByDoor": false
      },
      {
        "role": "count",
        "entity": "reservierte_plaetze",
        "per": "auffuehrung",
        "reads": [
          "auffuehrung",
          "reihe",
          "platznummer"
        ],
        "readsAlso": []
      }
    ],
    "creates": [
      {
        "role": "main",
        "entity": "reservierungen",
        "fields": [
          {
            "key": "besucher_firstname",
            "required": true
          },
          {
            "key": "besucher_lastname",
            "required": true
          },
          {
            "key": "email",
            "required": false
          },
          {
            "key": "telefon",
            "required": false
          },
          {
            "key": "freunde",
            "required": false
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": "reservierungscode",
        "linkRef": null,
        "shownRef": "auffuehrung",
        "derived": [
          {
            "field": "anzahl_erwachsene",
            "tree": {
              "kind": "count",
              "key": "preiskategorie",
              "value": "erwachsene"
            }
          },
          {
            "field": "anzahl_ermaessigt",
            "tree": {
              "kind": "count",
              "key": "preiskategorie",
              "value": "ermaessigt"
            }
          }
        ],
        "customBlocks": [
          {
            "id": "saalplan",
            "kind": "input",
            "binds": "reservierte_plaetze",
            "fields": [
              "reihe",
              "platznummer"
            ],
            "uses": [
              "reservierte_plaetze"
            ],
            "place": "after"
          }
        ]
      },
      {
        "role": "children",
        "entity": "reservierte_plaetze",
        "fields": [
          {
            "key": "reihe",
            "required": true,
            "stock": [
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "10"
            ]
          },
          {
            "key": "platznummer",
            "required": true,
            "stock": [
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "10",
              "11",
              "12"
            ]
          },
          {
            "key": "preiskategorie",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "ref": "reservierung",
        "subjectRef": "auffuehrung"
      }
    ],
    "selections": [
      {
        "kind": "one",
        "field": "auffuehrung",
        "source": "auffuehrungen"
      }
    ],
    "counters": [
      {
        "kind": "capacity",
        "stock": "anzahl_plaetze",
        "quantity": null,
        "waitlist": null,
        "mode": "count",
        "of": {
          "entity": "reservierte_plaetze",
          "per": "auffuehrung"
        },
        "free": {
          "statusField": "status",
          "freeKeys": [
            "storniert"
          ]
        }
      },
      {
        "kind": "unit",
        "of": "reservierte_plaetze",
        "per": "auffuehrung",
        "keys": [
          "reihe",
          "platznummer"
        ],
        "statusField": "status",
        "freeKeys": [
          "storniert"
        ]
      }
    ],
    "previews": [],
    "extras": [],
    "reads": {
      "auffuehrungen": [
        "anzahl_plaetze"
      ]
    }
  },
  "startseite-freie-plaetze": {
    "slug": "startseite-freie-plaetze",
    "shape": "list",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "directory",
        "entity": "auffuehrungen",
        "columns": [
          "titel",
          "beginn",
          "ort",
          "anzahl_plaetze"
        ],
        "title": "titel",
        "filterable": [],
        "searchable": [
          "titel",
          "ort"
        ],
        "geo": null
      },
      {
        "role": "count",
        "entity": "reservierte_plaetze",
        "per": "auffuehrung",
        "reads": [
          "auffuehrung",
          "reihe",
          "platznummer"
        ],
        "readsAlso": []
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [
      {
        "kind": "count",
        "of": "reservierte_plaetze",
        "per": "auffuehrung",
        "target": "auffuehrungen",
        "capacity": "anzahl_plaetze",
        "statusField": "status",
        "freeKeys": [
          "storniert"
        ],
        "quantity": null
      }
    ],
    "previews": [],
    "extras": [],
    "reads": {
      "auffuehrungen": [
        "anzahl_plaetze"
      ]
    }
  }
};
