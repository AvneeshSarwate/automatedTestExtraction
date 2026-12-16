// Learned from: ho-b (an async job is polled while its status is one pending value; it ends in one of several
// terminal values, so no single value marks the final attempt).
// Pattern class: "poll until the status leaves its pending value". Recognized when one response field has the
// same value on every non-final attempt of every run, never has it on a final attempt, and the final attempts
// show >= 2 different values (with one terminal value the core rule already applies).
import type { Heuristic } from '../../engine/heuristic.ts';
import type { Predicate } from '../../engine/types.ts';

const ID = 'learned.poll.leave-pending';

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'poll',
  description:
    'Poll stops when a response field leaves the single pending value it had on every non-final attempt (final attempts carry >= 2 different terminal values, never the pending one).',
  proposePoll(p) {
    const out: { until: Predicate; note?: string }[] = [];
    const multi = p.runs.filter((r) => r.attempts.length >= 2);
    if (multi.length < 2) return out;
    const locs = Object.keys(multi[0].attempts[0]);
    for (const loc of locs) {
      if (loc === 'status' || loc.startsWith('header.')) continue;
      const pending = multi[0].attempts[0][loc];
      if (pending === undefined || pending === '') continue;
      const nonFinalOk = p.runs.every((r) => r.attempts.slice(0, -1).every((a) => a[loc] === pending));
      const finals = p.runs.map((r) => r.attempts[r.attempts.length - 1][loc]);
      if (!nonFinalOk || finals.some((v) => v === undefined || v === pending)) continue;
      if (new Set(finals).size < 2) continue;
      out.push({ until: { op: 'not', p: { op: 'eq', left: { op: 'ref', ref: { kind: 'resp', step: p.stepId, loc } }, value: pending } }, note: 'status left its pending value' });
    }
    return out;
  },
};
