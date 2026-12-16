// Learned from: ho-b-20261124 (a form posts the last 4 digits of the card number the user typed, while the number
// itself is secret and typed with or without spaces). Pattern class: a masked/derived display value — the trailing N
// digits of a (possibly secret) grid input, ignoring separators: card "ending in", account / phone last digits.
// Works for secret inputs when the grid is given (`--grid`): verified in memory, computed live at replay.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.last-digits';

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A short all-digit field equals the last N digits of a longer grid input (secret or not) with separators removed, e.g. "4111 1111 1111 1111" → "1111". The input must have at least N+4 digits, so the field is a strict tail, not the value itself.',
  register() {
    registerFn({
      name: 'lastDigits',
      arity: 1,
      heuristic: ID,
      description: 'last params.n digits of the value after removing every non-digit',
      apply: ([s], p) => {
        const n = typeof p.n === 'number' ? p.n : undefined;
        if (!n) return undefined;
        const d = s.replace(/\D/g, '');
        return d.length >= n + 4 ? d.slice(-n) : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    if (!/^\d{2,6}$/.test(o.value)) return [];
    const n = o.value.length;
    const out: Candidate[] = [];
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      const plain = iv.secret ? (iv as { plain?: string }).plain : iv.value == null ? undefined : String(iv.value);
      if (plain === undefined) continue;
      const d = plain.replace(/\D/g, '');
      if (d.length < n + 4 || !d.endsWith(o.value)) continue;
      out.push({ expr: { op: 'fn', fn: 'lastDigits', args: [{ op: 'input', name }], params: { n } }, class: 'transformed', note: iv.secret ? 'tail of secret input ' + name : 'tail of input' });
    }
    return out;
  },
  fixtures: [
    {
      name: 'last 4 of a number typed with spaces',
      runs: [
        { value: '1111', inputs: { card: '4111 1111 1111 1111' } },
        { value: '4444', inputs: { card: '5555555555554444' } },
        { value: '0002', inputs: { card: '4000 0000 0000 0002' } },
      ],
      expect: 'lastDigits(input.card; {"n":4})',
    },
    {
      name: 'not the tail',
      runs: [
        { value: '1234', inputs: { card: '4111 1111 1111 1111' } },
        { value: '4444', inputs: { card: '5555555555554444' } },
      ],
      expect: null,
    },
  ],
};
