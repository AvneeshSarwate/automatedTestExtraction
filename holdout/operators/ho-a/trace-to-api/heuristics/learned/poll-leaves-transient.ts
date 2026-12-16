// Learned from: ho-a (after booking, the client re-reads the appointment until an eligibility check finishes; the
// status is "pending_..." while it runs and then becomes one of several outcomes — confirmed / needs review — and
// some runs need no wait at all). Pattern class: poll until a status-like field LEAVES its transient value(s);
// the terminal value differs per run, so "equals the final value" (core.poll.until) cannot express it.
// Transient values = values seen on non-final attempts; they must never appear on a final attempt. The predicate is
// "field not in <transient set>", so an unseen terminal status also stops the poll (it is not a transient value).
import type { Heuristic } from '../../engine/heuristic.ts';
import type { Predicate } from '../../engine/types.ts';

const ID = 'learned.poll.leaves-transient';

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'poll',
  description:
    'Poll stops when a low-cardinality response field (status-like) no longer has one of the transient values seen on non-final attempts; transient and final values must be disjoint, and >= 1 run must actually have waited.',
  proposePoll(p) {
    const out: { until: Predicate; note?: string }[] = [];
    if (!p.runs.some((r) => r.attempts.length >= 2)) return out;
    const locs = new Set<string>();
    for (const r of p.runs) for (const a of r.attempts) for (const k of Object.keys(a)) locs.add(k);
    const cands: { loc: string; transient: string[]; distinct: number }[] = [];
    for (const loc of [...locs].sort()) {
      if (!loc.startsWith('body')) continue; // headers (ETag etc.) are versions, not states
      const transient = new Set<string>(), finals = new Set<string>(), all = new Set<string>();
      let ok = true;
      for (const r of p.runs) {
        const a = r.attempts;
        const last = a[a.length - 1][loc];
        if (last === undefined) {
          ok = false;
          break;
        }
        finals.add(last);
        all.add(last);
        for (const x of a.slice(0, -1)) {
          if (x[loc] === undefined) {
            ok = false;
            break;
          }
          transient.add(x[loc]);
          all.add(x[loc]);
        }
      }
      if (!ok || !transient.size) continue;
      if ([...transient].some((v) => finals.has(v))) continue;
      if (all.size > 6) continue; // not status-like
      if (!/^[A-Za-z][\w -]*$/.test([...all].join(''))) continue; // words, not numbers/timestamps
      cands.push({ loc, transient: [...transient].sort(), distinct: all.size });
    }
    // prefer the field with the fewest transient values, then the shortest path (e.g. $.status over $.a.b.status)
    cands.sort((a, b) => a.transient.length - b.transient.length || a.loc.length - b.loc.length || a.loc.localeCompare(b.loc));
    for (const c of cands)
      out.push({
        until: { op: 'not', p: { op: 'in', left: { op: 'ref', ref: { kind: 'resp', step: p.stepId, loc: c.loc } }, values: c.transient } },
        note: 'until it leaves ' + c.transient.join(', '),
      });
    return out;
  },
};
