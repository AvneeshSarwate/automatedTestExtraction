// Learned from: ho-b (a code typed either with or without its standard prefix — "1263" or "UN3481" — is always
// sent with the prefix).
// Pattern class: "client normalizes an identifier to carry its scheme prefix": prefix added only when missing.
// Needs evidence of both forms (one run typed without the prefix, one with) — otherwise a plain input or a
// constant-prefix concatenation is the simpler explanation.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.ensure-prefix';
const PREFIX = /^[A-Za-z]{1,6}[-_ #:]?$/;

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals a grid input with a fixed alphabetic scheme prefix added only when the typed value does not already start with it (e.g. "1263" → "UN1263", "UN3481" → "UN3481"); proposed only when both forms occur in the runs.',
  register() {
    registerFn({
      name: 'ensurePrefix',
      arity: 1,
      heuristic: ID,
      description: 'prefix params.prefix unless the value already starts with it (case-insensitive); empty → no value',
      apply: ([s], p) => {
        if (typeof p.prefix !== 'string' || !p.prefix || !s) return undefined;
        const t = s.trim();
        return t.toLowerCase().startsWith(p.prefix.toLowerCase()) ? t : p.prefix + t;
      },
    });
  },
  propose(f) {
    const out: Candidate[] = [];
    const names = new Set<string>();
    for (const x of f.obs) for (const [n, iv] of Object.entries(x.run.inputs)) if (!iv.secret && iv.value) names.add(n);
    for (const name of names) {
      let prefix: string | undefined;
      let added = false, already = false, ok = true;
      for (const x of f.obs) {
        const s = String(x.run.inputs[name]?.value ?? '').trim();
        if (!s) { ok = false; break; }
        if (x.value === s) { already = true; continue; }
        if (x.value.length > s.length && x.value.endsWith(s)) {
          const p = x.value.slice(0, x.value.length - s.length);
          if (!PREFIX.test(p) || (prefix !== undefined && prefix !== p)) { ok = false; break; }
          prefix = p;
          added = true;
          continue;
        }
        ok = false;
        break;
      }
      if (!ok || !prefix || !added || !already) continue;
      // the runs typed with the prefix must actually start with it
      if (!f.obs.every((x) => !(x.value === String(x.run.inputs[name]?.value ?? '').trim()) || x.value.toLowerCase().startsWith(prefix!.toLowerCase()))) continue;
      out.push({ expr: { op: 'fn', fn: 'ensurePrefix', args: [{ op: 'input', name }], params: { prefix } }, class: 'transformed', note: 'scheme prefix added when missing' });
    }
    return out;
  },
  fixtures: [
    {
      name: 'prefix added only when missing',
      runs: [
        { value: 'UN1263', inputs: { un: '1263' } },
        { value: 'UN3481', inputs: { un: 'UN3481' } },
        { value: 'UN1993', inputs: { un: '1993' } },
      ],
      expect: 'ensurePrefix(input.un; {"prefix":"UN"})',
    },
    {
      name: 'value typed with an unrelated prefix stays flagged',
      runs: [
        { value: 'UN1263', inputs: { un: '1263' } },
        { value: 'ID3481', inputs: { un: 'ID3481' } },
        { value: 'UN1993', inputs: { un: 'XX1993' } },
      ],
      expect: null,
    },
  ],
};
