// Learned from: dev-a (grid "yes"/"no" sent as JSON true/false; an optional number sent as null when left empty)
// and dev-b (a code typed "30-90-89" sent as "309089" in a path, and typed "309089" sent as "30-90-89" in a form).
// Pattern class: the client coerces a human-entered value to the wire type — boolean words → booleans, digit
// strings with/without a separator mask, empty optional fields → null.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.value-coercion';
const TRUE = new Set(['yes', 'y', 'on', 'true', '1', 'checked']);
const FALSE = new Set(['no', 'n', 'off', 'false', '0', 'unchecked']);

/** a digit-group mask such as "2-2-2" with separator "-" */
function maskOf(v: string): { groups: number[]; sep: string } | undefined {
  const m = /^\d+([ .\/-])\d+(\1\d+)*$/.exec(v);
  if (!m) return undefined;
  return { groups: v.split(m[1]).map((g) => g.length), sep: m[1] };
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A grid input coerced to its wire form: boolean words (yes/no, on/off, y/n) → true/false; digits with a separator mask ↔ digits only (e.g. "30-90-89" ↔ "309089"); empty optional value → null (otherwise the value itself or its number re-format).',
  register() {
    registerFn({ name: 'toBool', arity: 1, heuristic: ID, description: 'yes/no, on/off, y/n, 1/0 → true/false', apply: ([s]) => (TRUE.has(s.trim().toLowerCase()) ? 'true' : FALSE.has(s.trim().toLowerCase()) ? 'false' : undefined) });
    registerFn({ name: 'digitsOnly', arity: 1, heuristic: ID, description: 'remove separators from a digit string', apply: ([s]) => (/^[\d .\/-]+$/.test(s) && /\d/.test(s) ? s.replace(/\D/g, '') : undefined) });
    registerFn({
      name: 'digitMask',
      arity: 1,
      heuristic: ID,
      description: 'format a digit string with params {groups:"2-2-2", sep:"-"}',
      apply: ([s], p) => {
        const d = s.replace(/[ .\/-]/g, '');
        if (!/^\d+$/.test(d) || typeof p.groups !== 'string') return undefined;
        const g = p.groups.split('-').map(Number);
        if (g.reduce((a, b) => a + b, 0) !== d.length) return undefined;
        let i = 0;
        return g.map((n) => d.slice(i, (i += n))).join(String(p.sep ?? '-'));
      },
    });
    registerFn({ name: 'nullIfEmpty', arity: 1, heuristic: ID, description: '"" → null, otherwise unchanged', apply: ([s]) => (s.trim() === '' ? 'null' : s) });
  },
  propose(f) {
    const o = f.obs[0];
    const out: Candidate[] = [];
    const v = o.value;
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      if (iv.secret || iv.value == null) continue;
      const s = String(iv.value);
      const inp = { op: 'input' as const, name };
      if ((v === 'true' || v === 'false') && (TRUE.has(s.toLowerCase()) || FALSE.has(s.toLowerCase())) && s !== v)
        out.push({ expr: { op: 'fn', fn: 'toBool', args: [inp] }, class: 'transformed', note: 'boolean word' });
      if (/^\d{4,}$/.test(v) && maskOf(s) && s.replace(/\D/g, '') === v) out.push({ expr: { op: 'fn', fn: 'digitsOnly', args: [inp] }, class: 'transformed' });
      const mk = maskOf(v);
      if (mk && /^[\d .\/-]+$/.test(s) && s.replace(/\D/g, '') === v.replace(/\D/g, '') && s !== v)
        out.push({ expr: { op: 'fn', fn: 'digitMask', args: [inp], params: { groups: mk.groups.join('-'), sep: mk.sep } }, class: 'transformed' });
      if (v === 'null' && o.jsonType === 'null' && s.trim() === '') {
        // empty → null; the non-empty runs must be explained by the value itself or by its number re-format
        out.push({ expr: { op: 'fn', fn: 'nullIfEmpty', args: [inp] }, class: 'input', note: 'optional: null when empty' });
        for (const x of f.obs) {
          const xs = String(x.run.inputs[name]?.value ?? '');
          if (xs.trim() === '' || x.value === 'null') continue;
          const n = Number(xs.replace(/,/g, ''));
          if (String(n) === x.value && xs !== x.value)
            out.push({ expr: { op: 'fn', fn: 'nullIfEmpty', args: [{ op: 'fn', fn: 'numfmt', args: [inp], params: { dec: 0, group: '', point: '.' } }] }, class: 'transformed', note: 'optional number: null when empty' });
          break;
        }
      }
    }
    return out;
  },
  fixtures: [
    { name: 'yes/no → boolean', runs: [{ value: 'true', inputs: { ai: 'yes' } }, { value: 'false', inputs: { ai: 'no' } }], expect: 'toBool(input.ai)' },
    { name: 'digits only', runs: [{ value: '309089', inputs: { sc: '30-90-89' } }, { value: '200000', inputs: { sc: '20-00-00' } }], expect: 'digitsOnly(input.sc)' },
    { name: 'mask added', runs: [{ value: '30-90-89', inputs: { sc: '309089' } }, { value: '20-00-00', inputs: { sc: '200000' } }], expect: 'digitMask(input.sc; {"groups":"2-2-2","sep":"-"})' },
    { name: 'unrelated booleans stay flagged', runs: [{ value: 'true', inputs: { ai: 'no' } }, { value: 'false', inputs: { ai: 'no' } }], expect: null },
  ],
};
