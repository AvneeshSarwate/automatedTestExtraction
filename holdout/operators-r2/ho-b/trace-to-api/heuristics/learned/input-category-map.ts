// Learned from: ho-b (a categorical grid choice is sent as a coarser category code: several UI choices map to
// one wire value, e.g. three transport modes → two search kinds).
// Pattern class: "categorical input → wire code through a dictionary" (many-to-one allowed). The dictionary is
// learned from the runs; every key must be backed by >= 2 different grid rows and an unseen key gives no value
// (flagged at replay), never a default.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';

const ID = 'learned.explain.input-category-map';
const CODE = /^[A-Za-z][A-Za-z0-9_-]{0,31}$/;

export const heuristic: Heuristic = {
  id: ID,
  version: 2,
  kind: 'explainer',
  description:
    'A short code-like field is a dictionary image of one categorical grid input (many-to-one allowed): learned map, every key backed by >= 2 grid rows, at least 2 distinct outputs and fewer outputs than keys (the map coarsens), value not itself a grid input; unseen keys give no value. Uses the `label` dictionary fn.',
  propose(f) {
    const obs = f.obs;
    if (obs.length < 4) return [];
    if (!obs.every((x) => CODE.test(x.value))) return [];
    const outs = new Set(obs.map((x) => x.value));
    if (outs.size < 2) return [];
    // the value is itself a grid input in every run: a plain input explanation is simpler (and a "dictionary"
    // from another input would only be a correlation between two grid columns)
    if (obs.every((x) => Object.values(x.run.inputs).some((iv) => !iv.secret && iv.value != null && String(iv.value) === x.value))) return [];
    const names = new Set<string>();
    for (const x of obs) for (const [n, iv] of Object.entries(x.run.inputs)) if (!iv.secret && iv.value != null) names.add(n);
    const cands: { keys: number; c: Candidate }[] = [];
    for (const name of names) {
      const map: Record<string, string> = {};
      const rows: Record<string, Set<string>> = {};
      let ok = true;
      for (const x of obs) {
        const iv = x.run.inputs[name];
        if (!iv || iv.secret || iv.value == null) { ok = false; break; }
        const k = String(iv.value);
        if (!CODE.test(k) || (map[k] !== undefined && map[k] !== x.value)) { ok = false; break; }
        map[k] = x.value;
        (rows[k] ??= new Set()).add(x.run.rowId);
      }
      if (!ok) continue;
      const keys = Object.keys(map);
      if (keys.length < 2 || keys.length > 12 || keys.some((k) => rows[k].size < 2)) continue;
      // a category map must COARSEN: fewer distinct outputs than keys. A one-to-one map from a key to an
      // id/attribute is a record lookup in disguise (keyed-lookup / pickButton handle those from traffic)
      if (new Set(Object.values(map)).size >= keys.length) continue;
      cands.push({
        keys: keys.length,
        c: { expr: { op: 'fn', fn: 'label', args: [{ op: 'input', name }], params: { map: JSON.stringify(Object.fromEntries(keys.sort().map((k) => [k, map[k]]))) } }, class: 'transformed', note: 'categorical input mapped to a code' },
      });
    }
    if (!cands.length) return [];
    // the simplest dictionary (fewest keys) wins; ties are all proposed so the engine reports them as competing
    const best = Math.min(...cands.map((x) => x.keys));
    return cands.filter((x) => x.keys === best).map((x) => x.c);
  },
  fixtures: [
    {
      name: 'many-to-one category map, every key on two rows',
      runs: [
        { value: 'sea', inputs: { id: 'r1', mode: 'FCL' } },
        { value: 'sea', inputs: { id: 'r2', mode: 'FCL' } },
        { value: 'sea', inputs: { id: 'r3', mode: 'LCL' } },
        { value: 'sea', inputs: { id: 'r4', mode: 'LCL' } },
        { value: 'air', inputs: { id: 'r5', mode: 'AIR' } },
        { value: 'air', inputs: { id: 'r6', mode: 'AIR' } },
      ],
      expect: 'label(input.mode; {"map":"{\\"AIR\\":\\"air\\",\\"FCL\\":\\"sea\\",\\"LCL\\":\\"sea\\"}"})',
    },
    {
      name: 'a key backed by one row only is not trusted',
      runs: [
        { value: 'sea', inputs: { id: 'r1', mode: 'FCL' } },
        { value: 'sea', inputs: { id: 'r2', mode: 'FCL' } },
        { value: 'sea', inputs: { id: 'r3', mode: 'LCL' } },
        { value: 'air', inputs: { id: 'r4', mode: 'AIR' } },
      ],
      expect: null,
    },
    {
      name: 'inconsistent mapping stays flagged',
      runs: [
        { value: 'sea', inputs: { id: 'r1', mode: 'FCL' } },
        { value: 'air', inputs: { id: 'r2', mode: 'FCL' } },
        { value: 'sea', inputs: { id: 'r3', mode: 'LCL' } },
        { value: 'air', inputs: { id: 'r4', mode: 'LCL' } },
      ],
      expect: null,
    },
    {
      name: 'one-to-one key -> id map is a lookup, not a category: stays flagged',
      runs: [
        { value: 'acct_1', inputs: { id: 'r1', code: 'GX' } },
        { value: 'acct_1', inputs: { id: 'r2', code: 'GX' } },
        { value: 'acct_2', inputs: { id: 'r3', code: 'IN' } },
        { value: 'acct_2', inputs: { id: 'r4', code: 'IN' } },
      ],
      expect: null,
    },
  ],
};
