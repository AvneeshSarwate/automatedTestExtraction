// Learned from: ho-b-20261124 (a search request carries a category code derived from a choice the user made
// earlier: transport mode FCL / LCL → "sea", AIR → "air"). Pattern class: a grid enum translated to a coarser wire
// code by a fixed client-side dictionary (many-to-one or one-to-one). The dictionary is learned from the runs; every
// key must be backed by >= 2 different grid rows, and an unseen key yields no value (flagged), never a default.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.input-category';
const CODE = /^[A-Za-z][A-Za-z0-9_-]{0,23}$/;

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A short code field equals a dictionary translation of a low-cardinality grid input (e.g. FCL/LCL → sea, AIR → air), learned from the runs: consistent in every run, each key seen in >= 2 rows, >= 2 distinct codes, not a plain case change; unseen keys give no value.',
  register() {
    registerFn({
      name: 'category',
      arity: 1,
      partial: true,
      heuristic: ID,
      description: 'dictionary lookup params.map[value]; unknown value → no value',
      apply: ([s], p) => {
        const map = typeof p.map === 'string' ? (JSON.parse(p.map) as Record<string, string>) : undefined;
        return map && Object.prototype.hasOwnProperty.call(map, s) ? map[s] : undefined;
      },
    });
  },
  propose(f) {
    if (f.obs.length < 4) return [];
    const values = new Set(f.obs.map((o) => o.value));
    if (values.size < 2 || values.size > 6 || ![...values].every((v) => CODE.test(v))) return [];
    const rowsAll = new Set(f.obs.map((o) => o.run.rowId));
    const out: Candidate[] = [];
    for (const name of Object.keys(f.obs[0].run.inputs)) {
      if (/^(id|dataid|rowid|row)$/i.test(name)) continue;
      const map: Record<string, string> = {};
      const rows: Record<string, Set<string>> = {};
      let ok = true;
      for (const o of f.obs) {
        const iv = o.run.inputs[name];
        if (!iv || iv.secret || iv.value == null || String(iv.value) === '') {
          ok = false;
          break;
        }
        const k = String(iv.value);
        if (map[k] !== undefined && map[k] !== o.value) {
          ok = false;
          break;
        }
        map[k] = o.value;
        (rows[k] ??= new Set()).add(o.run.rowId);
      }
      if (!ok) continue;
      const keys = Object.keys(map);
      if (keys.length < 2 || keys.length > Math.max(2, Math.ceil(rowsAll.size / 2))) continue; // ID-like key
      if (keys.some((k) => rows[k].size < 2)) continue;
      if (keys.every((k) => map[k].toLowerCase() === k.toLowerCase())) continue; // case change: core covers it
      out.push({ expr: { op: 'fn', fn: 'category', args: [{ op: 'input', name }], params: { map: JSON.stringify(Object.fromEntries(keys.sort().map((k) => [k, map[k]]))) } }, class: 'transformed', note: 'input enum translated by a learned dictionary' });
    }
    return out;
  },
  fixtures: [
    {
      name: 'many-to-one dictionary, every key in two rows',
      runs: [
        { value: 'sea', inputs: { mode: 'FCL' } },
        { value: 'sea', inputs: { mode: 'FCL' } },
        { value: 'sea', inputs: { mode: 'LCL' } },
        { value: 'sea', inputs: { mode: 'LCL' } },
        { value: 'air', inputs: { mode: 'AIR' } },
        { value: 'air', inputs: { mode: 'AIR' } },
      ],
      expect: 'category(input.mode; {"map":"{\\"AIR\\":\\"air\\",\\"FCL\\":\\"sea\\",\\"LCL\\":\\"sea\\"}"})',
    },
    {
      name: 'a key backed by one row only is not trusted',
      runs: [
        { value: 'sea', inputs: { mode: 'FCL' } },
        { value: 'sea', inputs: { mode: 'FCL' } },
        { value: 'air', inputs: { mode: 'AIR' } },
        { value: 'air', inputs: { mode: 'AIR' } },
        { value: 'road', inputs: { mode: 'FTL' } },
      ],
      expect: null,
    },
    {
      name: 'inconsistent mapping stays flagged',
      runs: [
        { value: 'sea', inputs: { mode: 'FCL' } },
        { value: 'air', inputs: { mode: 'FCL' } },
        { value: 'air', inputs: { mode: 'AIR' } },
        { value: 'air', inputs: { mode: 'AIR' } },
      ],
      expect: null,
    },
  ],
};
