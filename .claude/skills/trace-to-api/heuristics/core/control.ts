// Control-flow heuristics: branch presence conditions and poll termination.
import type { Heuristic } from '../../engine/heuristic.ts';
import type { Predicate } from '../../engine/types.ts';

/**
 * A step present in some runs and absent in others is explained by ONE feature whose value set on the
 * "present" side is disjoint from the "absent" side. Features = non-row-id inputs, row-stable response values,
 * and array lengths in earlier responses. The engine rejects any predicate that does not reproduce presence in
 * every run; the heuristic itself refuses features that are unique per run (IDs) or unstable within a row.
 */
export const partition: Heuristic = {
  id: 'core.branch.partition',
  version: 1,
  kind: 'branch',
  description: 'Branch = membership of one low-cardinality, row-stable feature (input, response value or array length) in the set of values seen when the step occurred.',
  proposePredicate(b) {
    const feats = new Set<string>();
    for (const r of b.runs) for (const k of Object.keys(r.features)) feats.add(k);
    const out: { predicate: Predicate; note?: string }[] = [];
    const rows = new Set(b.runs.map((r) => r.run.rowId));
    for (const f of [...feats].sort(featureOrder)) {
      if (!b.runs.every((r) => f in r.features)) continue;
      const byRow = new Map<string, Set<string>>();
      for (const r of b.runs) {
        if (!byRow.has(r.run.rowId)) byRow.set(r.run.rowId, new Set());
        byRow.get(r.run.rowId)!.add(r.features[f]);
      }
      if ([...byRow.values()].some((s) => s.size > 1)) continue; // not row-stable
      const distinct = new Set(b.runs.map((r) => r.features[f]));
      if (distinct.size < 2 || distinct.size > Math.max(2, Math.ceil(rows.size / 2))) continue; // constant, or ID-like
      const yes = new Set(b.runs.filter((r) => r.present).map((r) => r.features[f]));
      const no = new Set(b.runs.filter((r) => !r.present).map((r) => r.features[f]));
      if ([...yes].some((v) => no.has(v))) continue;
      const left = featureExpr(f);
      if (f.startsWith('len:')) {
        if (yes.size === 1) out.push({ predicate: { op: 'lenEq', left, value: Number([...yes][0]) }, note: 'array length' });
        else if (no.size === 1) out.push({ predicate: { op: 'not', p: { op: 'lenEq', left, value: Number([...no][0]) } }, note: 'array length' });
        continue;
      }
      // choose the smaller description; "not in(absent)" generalizes differently from "in(present)" — prefer in(present)
      const domain = [...distinct].sort();
      const missingAs = distinct.has('∅') ? { missingAs: '∅' } : {};
      out.push({ predicate: yes.size === 1 ? { op: 'eq', left, value: [...yes][0], domain, ...missingAs } : { op: 'in', left, values: [...yes].sort(), domain, ...missingAs } });
    }
    return out;
  },
};

const featureOrder = (a: string, b: string) => rank(a) - rank(b) || a.localeCompare(b);
const rank = (f: string) => (f.startsWith('len:') ? 0 : f.endsWith('|status') ? 1 : f.startsWith('resp:') ? 2 : 3);

function featureExpr(f: string) {
  // feature keys: "input:<name>", "resp:<step>|<loc>", "len:<step>|<arrayPtr>"
  if (f.startsWith('input:')) return { op: 'input', name: f.slice(6) } as const;
  const [step, loc] = f.slice(f.indexOf(':') + 1).split('|');
  return { op: 'ref', ref: { kind: 'resp', step, loc: f.startsWith('len:') ? 'len:' + loc : loc } } as const;
}

/** Polling: repeat the request until one response field reaches the value it had on the final attempt in every run. */
export const pollUntil: Heuristic = {
  id: 'core.poll.until',
  version: 1,
  kind: 'poll',
  description: 'Poll stops when a response field equals the (run-invariant) value seen only on the final attempt.',
  proposePoll(p) {
    const out: { until: Predicate; note?: string }[] = [];
    const first = p.runs[0];
    if (!first || first.attempts.length === 0) return out;
    const last = first.attempts[first.attempts.length - 1];
    for (const [loc, v] of Object.entries(last)) {
      const ok = p.runs.every((r) => {
        const a = r.attempts;
        return a[a.length - 1][loc] === v && a.slice(0, -1).every((x) => x[loc] !== v);
      });
      if (ok) out.push({ until: { op: 'eq', left: { op: 'ref', ref: { kind: 'resp', step: p.stepId, loc } }, value: v } });
    }
    return out;
  },
};
