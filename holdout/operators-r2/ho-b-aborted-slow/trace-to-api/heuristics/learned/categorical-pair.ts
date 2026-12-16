// Learned from: ho-b-20261124 (a quote request's body shape depends on TWO choices at once — transport mode
// FCL/LCL/AIR and a dangerous-goods yes/no — and a booking form's shape on insurance yes/no AND whether a card was
// entered). No single input partitions those runs, so core.branch.partition either flags them or picks a high-
// cardinality input that happens to fit (a list of typed values). Pattern class: "a step / body variant selected by the
// combination of two categorical choices", where an optional text field counts as the choice "filled / empty".
import type { Heuristic } from '../../engine/heuristic.ts';
import type { Expr, Predicate } from '../../engine/types.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.branch.categorical-pair';
const MAXCARD = 4;

type Feat = { key: string; expr: Expr; raw: boolean; val: (inputs: Record<string, string>) => string };

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'branch',
  description:
    'Branch / body variant = membership of the PAIR of two low-cardinality inputs (<= 4 values each; an optional input counts as filled/empty) in the combinations seen with the step. Only proposed when no single low-cardinality input explains it; each combination on the present side must occur in >= 2 rows; unseen combinations evaluate to unknown.',
  register() {
    registerFn({ name: 'filled', arity: 1, heuristic: ID, description: '"filled" if the value is non-empty, else "empty"', apply: ([s]) => (s.trim() === '' ? 'empty' : 'filled') });
    registerFn({ name: 'pair', arity: 2, heuristic: ID, description: 'join two values as "a|b" (a branch feature)', apply: ([a, b]) => a + '|' + b });
  },
  proposePredicate(b) {
    const runs = b.runs;
    const rows = new Set(runs.map((r) => r.run.rowId));
    if (rows.size < 4) return [];
    const inputs = (r: (typeof runs)[number]) => Object.fromEntries(Object.entries(r.features).filter(([k]) => k.startsWith('input:')).map(([k, v]) => [k.slice(6), v]));
    const names = [...new Set(runs.flatMap((r) => Object.keys(inputs(r))))].filter((n) => runs.every((r) => n in inputs(r))).sort();
    const feats: Feat[] = [];
    const partitions = new Set<string>();
    const addFeat = (f: Feat) => {
      // row-stable, 2..MAXCARD values, and not a duplicate partition of the rows of a feature already kept
      const byRow = new Map<string, string>();
      for (const r of runs) {
        const v = f.val(inputs(r));
        if (byRow.has(r.run.rowId) && byRow.get(r.run.rowId) !== v) return;
        byRow.set(r.run.rowId, v);
      }
      const vals = new Set(byRow.values());
      if (vals.size < 2 || vals.size > MAXCARD) return;
      const groups = new Map<string, string[]>();
      for (const [row, v] of byRow) groups.set(v, [...(groups.get(v) ?? []), row]);
      const sig = [...groups.values()].map((g) => g.sort().join(',')).sort().join(' / ');
      if (partitions.has(sig)) return;
      partitions.add(sig);
      feats.push(f);
    };
    for (const n of names) addFeat({ key: n, expr: { op: 'input', name: n }, raw: true, val: (i) => i[n] });
    for (const n of names) addFeat({ key: 'filled:' + n, expr: { op: 'fn', fn: 'filled', args: [{ op: 'input', name: n }] }, raw: false, val: (i) => (String(i[n]).trim() === '' ? 'empty' : 'filled') });
    const fits = (val: (r: (typeof runs)[number]) => string) => {
      const yes = new Set<string>(), no = new Set<string>();
      for (const r of runs) (r.present ? yes : no).add(val(r));
      return [...yes].every((v) => !no.has(v)) ? yes : undefined;
    };
    // a single low-cardinality input explains it: not a pair problem (core.branch.partition handles it)
    if (feats.some((f) => fits((r) => f.val(inputs(r))))) return [];
    // an earlier response (status, value, list length) explains it alone: that causal answer is better than a pair
    const other = [...new Set(runs.flatMap((r) => Object.keys(r.features)))].filter((k) => !k.startsWith('input:') && runs.every((r) => k in r.features));
    for (const k of other) {
      const byRow = new Map<string, Set<string>>();
      for (const r of runs) (byRow.get(r.run.rowId) ?? byRow.set(r.run.rowId, new Set()).get(r.run.rowId)!).add(r.features[k]);
      if ([...byRow.values()].some((s) => s.size > 1)) continue;
      const n = new Set(runs.map((r) => r.features[k])).size;
      if (n >= 2 && n <= MAXCARD && fits((r) => r.features[k])) return [];
    }
    const cands: { pred: Predicate; score: [number, number, string] }[] = [];
    for (let i = 0; i < feats.length; i++)
      for (let j = i + 1; j < feats.length; j++) {
        const A = feats[i], B = feats[j];
        const val = (r: (typeof runs)[number]) => A.val(inputs(r)) + '|' + B.val(inputs(r));
        const yes = fits(val);
        if (!yes) continue;
        // every present-side combination backed by >= 2 rows
        const rowsOf = new Map<string, Set<string>>();
        for (const r of runs) if (r.present) (rowsOf.get(val(r)) ?? rowsOf.set(val(r), new Set()).get(val(r))!).add(r.run.rowId);
        if ([...rowsOf.values()].some((s) => s.size < 2)) continue;
        const domain = [...new Set(runs.map(val))].sort();
        const left: Expr = { op: 'fn', fn: 'pair', args: [A.expr, B.expr] };
        const pred: Predicate = yes.size === 1 ? { op: 'eq', left, value: [...yes][0], domain } : { op: 'in', left, values: [...yes].sort(), domain };
        cands.push({ pred, score: [yes.size, (A.raw ? 0 : 1) + (B.raw ? 0 : 1), A.key + '|' + B.key] });
      }
    if (!cands.length) return [];
    // one answer: fewest combinations, then raw inputs before filled/empty flags, then name order
    cands.sort((x, y) => x.score[0] - y.score[0] || x.score[1] - y.score[1] || x.score[2].localeCompare(y.score[2]));
    // ties are returned together: the engine then reports them as competing (never a silent pick)
    const best = cands.filter((c) => c.score[0] === cands[0].score[0] && c.score[1] === cands[0].score[1]);
    return best.map((c) => ({ predicate: c.pred, note: 'combination of two choices' }));
  },
};
