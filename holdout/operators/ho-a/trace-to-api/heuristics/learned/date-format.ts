// Learned from: ho-a (date of birth typed as MM/DD/YYYY, sent as ISO YYYY-MM-DD). Pattern class: the UI shows /
// accepts a localized calendar date and the client converts it to ISO 8601 before sending (date pickers, masked
// inputs). A registered 1-arg fn, so the core input/correlate explainers try it automatically.
// Only the US month-first order is registered: day-first would be ambiguous with it whenever all days are <= 12,
// and the evaluator would then pick whichever was registered first. Add a separate dmy fn only with evidence.
import type { Heuristic } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.lib.date-format';

export function mdyToIso(s: string): string | undefined {
  const m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(s);
  if (!m) return undefined;
  const mo = Number(m[1]), d = Number(m[2]), y = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return undefined;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return undefined; // 02/30 etc.
  return `${m[3]}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'library',
  description: 'Registers mdyToIso: a US-style MM/DD/YYYY date (as typed in a form) converted to ISO YYYY-MM-DD, as clients do before sending dates to an API.',
  register() {
    registerFn({ name: 'mdyToIso', arity: 1, heuristic: ID, description: 'MM/DD/YYYY → YYYY-MM-DD (invalid dates → no value)', apply: ([s]) => mdyToIso(s) });
  },
  fixtures: [
    {
      name: 'typed US date sent as ISO',
      runs: [
        { value: '1988-03-14', inputs: { dob: '03/14/1988' } },
        { value: '1979-11-02', inputs: { dob: '11/02/1979' } },
      ],
      expect: 'mdyToIso(input.dob)',
    },
    {
      name: 'day-first dates are not silently reinterpreted',
      runs: [
        { value: '1988-03-14', inputs: { dob: '14/03/1988' } },
        { value: '1979-11-25', inputs: { dob: '25/11/1979' } },
      ],
      expect: null,
    },
  ],
};
