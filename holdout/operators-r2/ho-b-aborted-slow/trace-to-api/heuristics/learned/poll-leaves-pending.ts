// Learned from: ho-b-20261124 (a document is polled while status = "SCANNING"; polling stops at whichever outcome
// arrives — "ACCEPTED" or "REJECTED" — so no single final value exists). Pattern class: async job polling that
// stops when a status field leaves its pending value (PENDING / PROCESSING / SCANNING → any result).
import type { Heuristic } from '../../engine/heuristic.ts';
import type { Predicate } from '../../engine/types.ts';

export const heuristic: Heuristic = {
  id: 'learned.poll.leaves-pending',
  version: 1,
  kind: 'poll',
  description:
    'Poll stops when a response field no longer has the one value it had on every non-final attempt of every run (the pending value), and the final values differ across runs (otherwise core.poll.until applies).',
  proposePoll(p) {
    const out: { until: Predicate; note?: string }[] = [];
    const multi = p.runs.filter((r) => r.attempts.length >= 2);
    if (multi.length < 2) return out; // need evidence of the pending state in >= 2 runs
    const locs = new Set<string>();
    for (const r of multi) for (const k of Object.keys(r.attempts[0])) locs.add(k);
    for (const loc of locs) {
      if (loc === 'status' || loc.startsWith('header.')) continue;
      const pending = multi[0].attempts[0][loc];
      if (pending === undefined || pending === '') continue;
      const finals = new Set<string>();
      const ok = p.runs.every((r) => {
        const a = r.attempts;
        const last = a[a.length - 1][loc];
        if (last === undefined || last === pending) return false;
        finals.add(last);
        return a.slice(0, -1).every((x) => x[loc] === pending);
      });
      if (ok && finals.size >= 2)
        out.push({ until: { op: 'not', p: { op: 'eq', left: { op: 'ref', ref: { kind: 'resp', step: p.stepId, loc } }, value: pending } }, note: 'until it leaves the pending value' });
    }
    return out;
  },
};
