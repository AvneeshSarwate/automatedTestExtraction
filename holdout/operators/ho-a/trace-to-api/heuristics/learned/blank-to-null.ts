// Learned from: ho-a (optional e-mail field: sent lower-cased when typed, sent as JSON null when left empty).
// Pattern class: an OPTIONAL form input whose blank value is sent as JSON null (not "" and not omitted), and whose
// filled value is the input directly or through one registered 1-arg transform (lower-casing, trimming, ...).
// The core input explainer cannot see this because a blank input evaluates to "" while the request carries null.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import type { Expr } from '../../engine/types.ts';
import { registerFn, FNS, evaluate, matches } from '../../engine/expr.ts';

const ID = 'learned.explain.blank-to-null';

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'An optional grid input that is blank in some runs is sent as JSON null there, and as the input (directly or via one registered transform) otherwise. Needs both blank and filled runs as evidence.',
  register() {
    registerFn({
      name: 'blankToNull',
      arity: 1,
      heuristic: ID,
      description: 'empty / whitespace-only string → JSON null, anything else unchanged',
      apply: ([s]) => (s.trim() === '' ? 'null' : s),
    });
  },
  propose(f) {
    // evidence: at least one null run and one non-null run
    // (fixtures cannot express jsonType, so the flattened value "null" is the signal)
    const nulls = f.obs.filter((o) => o.value === 'null' && (o.jsonType === 'null' || o.jsonType === 'string'));
    const filled = f.obs.filter((o) => o.value !== 'null');
    if (!nulls.length || !filled.length) return [];
    const o = filled[0];
    const out: Candidate[] = [];
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      if (iv.secret || iv.value == null) continue;
      // the input must be blank exactly in the null runs
      const blankEverywhereNull = nulls.every((x) => String(x.run.inputs[name]?.value ?? '').trim() === '');
      const filledEverywhereElse = filled.every((x) => String(x.run.inputs[name]?.value ?? '').trim() !== '');
      if (!blankEverywhereNull || !filledEverywhereElse) continue;
      const inner: Expr[] = [{ op: 'input', name }];
      for (const fn of FNS.values()) if (fn.arity === 1 && fn.name !== 'between' && fn.name !== 'blankToNull') inner.push({ op: 'fn', fn: fn.name, args: [{ op: 'input', name }] });
      for (const e of inner) {
        if (!matches(evaluate(e, o.ctx), o.value)) continue;
        out.push({ expr: { op: 'fn', fn: 'blankToNull', args: [e] }, class: e.op === 'input' ? 'input' : 'transformed', note: 'blank optional input sent as null' });
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'optional e-mail: lower-cased when present, null when blank',
      runs: [
        { value: 'ava@example.com', inputs: { email: 'Ava@Example.com' } },
        { value: 'bo@example.org', inputs: { email: 'bo@example.org' } },
        { value: 'null', inputs: { email: '' } },
      ],
      expect: 'blankToNull(lower(input.email))',
    },
    {
      name: 'null while the input was filled: not this pattern',
      runs: [
        { value: 'ava@example.com', inputs: { email: 'ava@example.com' } },
        { value: 'null', inputs: { email: 'bo@example.org' } },
      ],
      expect: null,
    },
  ],
};
