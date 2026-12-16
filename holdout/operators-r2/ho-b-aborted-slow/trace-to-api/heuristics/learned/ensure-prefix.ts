// Learned from: ho-b-20261124 (an identifier typed either with or without its standard prefix — "1263" or
// "UN3481" — is always sent in canonical prefixed form "UN1263" / "UN3481"). Pattern class: the client canonicalizes
// a code by adding a fixed prefix only when it is missing (classification codes, "#"-tags, country dialing prefixes,
// ticket keys). Plain concatenation would double the prefix when the user already typed it.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.ensure-prefix';

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals a grid input with a constant prefix added only when the input does not already start with it (e.g. "1263" → "UN1263", "UN3481" → "UN3481"). Proposed only when the runs contain both a prefixed and an unprefixed input.',
  register() {
    registerFn({
      name: 'ensurePrefix',
      arity: 1,
      heuristic: ID,
      description: 'prepend params.prefix unless the value already starts with it (case-insensitive); empty stays empty',
      apply: ([s], p) => {
        if (typeof p.prefix !== 'string' || !p.prefix) return undefined;
        const t = s.trim();
        if (!t) return undefined;
        return t.toUpperCase().startsWith(p.prefix.toUpperCase()) ? t : p.prefix + t;
      },
    });
  },
  propose(f) {
    const out: Candidate[] = [];
    const seen = new Set<string>();
    for (const o of f.obs.slice(0, 8)) {
      for (const [name, iv] of Object.entries(o.run.inputs)) {
        if (iv.secret || iv.value == null) continue;
        const s = String(iv.value).trim();
        if (s.length < 2 || o.value === s || !o.value.endsWith(s)) continue;
        const prefix = o.value.slice(0, o.value.length - s.length);
        if (prefix.length > 6 || /\d/.test(prefix) || /^\s+$/.test(prefix)) continue;
        // evidence that the "already prefixed" case matters: some run sends the input unchanged and it starts with the prefix
        const both = f.obs.some((x) => {
          const xs = String(x.run.inputs[name]?.value ?? '').trim();
          return xs && x.value === xs && xs.toUpperCase().startsWith(prefix.toUpperCase());
        });
        if (!both) continue;
        const k = name + '|' + prefix;
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ expr: { op: 'fn', fn: 'ensurePrefix', args: [{ op: 'input', name }], params: { prefix } }, class: 'transformed', note: 'canonical prefix added when missing' });
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'prefix added only when missing',
      runs: [
        { value: 'UN1263', inputs: { code: '1263' } },
        { value: 'UN3481', inputs: { code: 'UN3481' } },
        { value: 'UN1993', inputs: { code: '1993' } },
      ],
      expect: 'ensurePrefix(input.code; {"prefix":"UN"})',
    },
    {
      name: 'always prefixed and never pre-typed: not this pattern (no evidence for the conditional part)',
      runs: [
        { value: 'UN1263', inputs: { code: '1263' } },
        { value: 'UN1993', inputs: { code: '1993' } },
      ],
      expect: null,
    },
    {
      name: 'different prefixes per run: stays flagged',
      runs: [
        { value: 'UN1263', inputs: { code: '1263' } },
        { value: 'NA1993', inputs: { code: '1993' } },
        { value: 'UN3481', inputs: { code: 'UN3481' } },
      ],
      expect: null,
    },
  ],
};
