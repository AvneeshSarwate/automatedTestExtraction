// Learned from: ho-b (a search request carries a coarse category derived client-side from a categorical grid input:
// several input values map to the same request value, e.g. two transport variants -> one search scope).
// Pattern class: "lookup table on a categorical input" — UIs translate a choice into an API enum (plan tier ->
// billing code, country -> region, mode -> search kind). The table is learned from the runs; it is only proposed
// when every key was seen in >= 2 distinct grid rows, and an unseen key yields NO value (stays unpredicted).
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.category-map';
const MAX_KEYS = 8;
const MIN_ROWS_PER_KEY = 3; // v2: 2 rows per key let grid pairings (e.g. agency<->user) pass as tables
import { sha256 } from '../../engine/expr.ts';

export const heuristic: Heuristic = {
  id: ID,
  version: 2,
  kind: 'explainer',
  description:
    'A field is a many-to-one lookup of a categorical grid input (table learned from the runs; every key seen in >= 3 rows; never for values equal to a secret input; >= 2 distinct outputs; not the identity). Unseen keys produce no value. Not used for outcomes, secrets or empty inputs.',
  register() {
    registerFn({
      name: 'mapInput',
      arity: 1,
      heuristic: ID,
      description: 'look arg 1 up in params.map (JSON object); undefined for unseen keys',
      apply: ([s], p) => {
        if (typeof p.map !== 'string') return undefined; // the table must be explicit (no generic one-arg use)
        let m: Record<string, string>;
        try {
          m = JSON.parse(p.map);
        } catch {
          return undefined;
        }
        return Object.prototype.hasOwnProperty.call(m, s) ? m[s] : undefined;
      },
    });
  },
  propose(f) {
    if (f.obs.length < 6) return [];
    // v2: business outcomes are not client-side lookups (a table from an input to a status is a grid coincidence)
    if (f.field.startsWith('outcome')) return [];
    // never explain a secret (e.g. a password) as a lookup of another input
    if (f.obs.some((o) => Object.values(o.run.inputs).some((iv) => iv.secret && iv.sha256 === sha256(o.value)))) return [];
    if (f.obs.some((o) => o.value.includes('\u00absecret:'))) return [];
    const out: Candidate[] = [];
    const names = new Set<string>();
    for (const o of f.obs) for (const [n, iv] of Object.entries(o.run.inputs)) if (!iv.secret) names.add(n);
    for (const name of names) {
      const map = new Map<string, string>();
      const rows = new Map<string, Set<string>>();
      let ok = true;
      for (const o of f.obs) {
        const iv = o.run.inputs[name];
        if (!iv || iv.secret || iv.value == null) {
          ok = false;
          break;
        }
        const k = String(iv.value);
        if (k.trim() === '') {
          ok = false; // an empty input is absence, not a category
          break;
        }
        if (map.has(k) && map.get(k) !== o.value) {
          ok = false;
          break;
        }
        map.set(k, o.value);
        if (!rows.has(k)) rows.set(k, new Set());
        rows.get(k)!.add(o.run.rowId);
      }
      if (!ok || map.size < 2 || map.size > MAX_KEYS) continue;
      const outputs = new Set(map.values());
      if (outputs.size < 2) continue; // a constant is simpler
      if (outputs.size === map.size) continue; // one-to-one: a plain input / transform is the simpler story; needs many-to-one evidence
      if ([...map].every(([k, v]) => k === v)) continue;
      if ([...rows.values()].some((r) => r.size < MIN_ROWS_PER_KEY)) continue; // every key needs >= 3 rows of evidence
      const obj: Record<string, string> = {};
      for (const k of [...map.keys()].sort()) obj[k] = map.get(k)!;
      out.push({ expr: { op: 'fn', fn: 'mapInput', args: [{ op: 'input', name }], params: { map: JSON.stringify(obj) } }, class: 'transformed', note: 'categorical lookup table' });
    }
    return out;
  },
  fixtures: [
    {
      name: 'many-to-one category table',
      runs: [
        { value: 'sea', inputs: { id: 'a', mode: 'FULL' } },
        { value: 'sea', inputs: { id: 'b', mode: 'FULL' } },
        { value: 'sea', inputs: { id: 'c', mode: 'PART' } },
        { value: 'sea', inputs: { id: 'd', mode: 'PART' } },
        { value: 'sea', inputs: { id: 'g', mode: 'FULL' } },
        { value: 'sea', inputs: { id: 'h', mode: 'PART' } },
        { value: 'air', inputs: { id: 'e', mode: 'FLY' } },
        { value: 'air', inputs: { id: 'f', mode: 'FLY' } },
        { value: 'air', inputs: { id: 'i', mode: 'FLY' } },
      ],
      expect: 'mapInput(input.mode; {"map":"{\\"FLY\\":\\"air\\",\\"FULL\\":\\"sea\\",\\"PART\\":\\"sea\\"}"})',
    },
    {
      name: 'a key seen in only one row is not evidence',
      runs: [
        { value: 'sea', inputs: { id: 'a', mode: 'FULL' } },
        { value: 'sea', inputs: { id: 'b', mode: 'FULL' } },
        { value: 'sea', inputs: { id: 'c', mode: 'PART' } },
        { value: 'air', inputs: { id: 'e', mode: 'FLY' } },
      ],
      expect: null,
    },
    {
      name: 'only two rows per key (a grid pairing, not a table): stays flagged',
      runs: [
        { value: 'u1', inputs: { id: 'a', agency: 'A1' } },
        { value: 'u1', inputs: { id: 'b', agency: 'A1' } },
        { value: 'u1', inputs: { id: 'c', agency: 'A2' } },
        { value: 'u1', inputs: { id: 'd', agency: 'A2' } },
        { value: 'u2', inputs: { id: 'e', agency: 'A3' } },
        { value: 'u2', inputs: { id: 'f', agency: 'A3' } },
      ],
      expect: null,
    },
    {
      name: 'empty input is not a category key',
      runs: [
        { value: 'x', inputs: { id: 'a', billing: '' } },
        { value: 'x', inputs: { id: 'b', billing: '' } },
        { value: 'x', inputs: { id: 'c', billing: '' } },
        { value: 'y', inputs: { id: 'd', billing: 'AG' } },
        { value: 'y', inputs: { id: 'e', billing: 'DI' } },
        { value: 'y', inputs: { id: 'f', billing: 'AG' } },
        { value: 'y', inputs: { id: 'g', billing: 'DI' } },
        { value: 'y', inputs: { id: 'h', billing: 'AG' } },
        { value: 'y', inputs: { id: 'i', billing: 'DI' } },
      ],
      expect: null,
    },
    {
      name: 'inconsistent table: no map',
      runs: [
        { value: 'sea', inputs: { id: 'a', mode: 'FULL' } },
        { value: 'air', inputs: { id: 'b', mode: 'FULL' } },
        { value: 'sea', inputs: { id: 'c', mode: 'PART' } },
        { value: 'air', inputs: { id: 'd', mode: 'PART' } },
      ],
      expect: null,
    },
  ],
};
