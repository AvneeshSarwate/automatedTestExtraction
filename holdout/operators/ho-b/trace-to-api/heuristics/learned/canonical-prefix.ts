// Learned from: ho-b (a code typed either bare "1263" or already prefixed "UN3481" is always sent prefixed:
// "UN1263", "UN3481"). Pattern class: "normalize to a canonical prefix" — UIs accept identifiers with or without
// their scheme prefix (UN numbers, ticket keys "ABC-12", "INV-" numbers, "#" tags) and send the canonical form.
// Only proposed when the runs show BOTH cases (prefix added, prefix already present); a prefix that is always added
// is plain concatenation and is left to the core explainers.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.canonical-prefix';
const PREFIX_RE = /^[A-Za-z#]{1,6}[-_ :]?$/;

const ensure = (s: string, prefix: string) => (s.toUpperCase().startsWith(prefix.toUpperCase()) ? prefix + s.slice(prefix.length) : prefix + s);

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals a grid input with a fixed prefix added unless the input already carries it (canonical identifier form). Requires runs of both kinds.',
  register() {
    registerFn({
      name: 'ensurePrefix',
      arity: 1,
      heuristic: ID,
      description: 'prepend params.prefix unless arg 1 already starts with it (case-insensitive; prefix normalized)',
      apply: ([s], p) => (typeof p.prefix === 'string' && p.prefix && s.trim() ? ensure(s.trim(), p.prefix) : undefined),
    });
  },
  propose(f) {
    const out: Candidate[] = [];
    const names = new Set<string>();
    for (const o of f.obs) for (const [n, iv] of Object.entries(o.run.inputs)) if (!iv.secret && iv.value) names.add(n);
    for (const name of names) {
      let prefix: string | undefined;
      let added = 0, already = 0, ok = true;
      for (const o of f.obs) {
        const iv = o.run.inputs[name];
        const s = iv && !iv.secret && iv.value != null ? String(iv.value).trim() : '';
        if (!s) {
          ok = false;
          break;
        }
        if (o.value === s) {
          already++;
          continue;
        }
        if (o.value.length > s.length && o.value.endsWith(s)) {
          const p = o.value.slice(0, o.value.length - s.length);
          if (!PREFIX_RE.test(p) || (prefix !== undefined && p !== prefix)) {
            ok = false;
            break;
          }
          prefix = p;
          added++;
        } else {
          ok = false;
          break;
        }
      }
      if (!ok || !prefix || added === 0 || already === 0) continue;
      out.push({ expr: { op: 'fn', fn: 'ensurePrefix', args: [{ op: 'input', name }], params: { prefix } }, class: 'transformed', note: 'canonical prefix ensured' });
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
      name: 'different prefixes: not one canonical form',
      runs: [
        { value: 'UN1263', inputs: { un: '1263' } },
        { value: 'NA1993', inputs: { un: '1993' } },
        { value: 'UN3481', inputs: { un: 'UN3481' } },
      ],
      expect: null,
    },
  ],
};
