// Learned from: ho-a (a search returns several people with the same last name; the user clicks the one whose
// date of birth matches the grid's MM/DD/YYYY value, while the JSON carries the date as YYYY-MM-DD). Pattern class:
// "pick the record by its key" (see keyed-lookup.ts) where the key the user sees/types is a REFORMATTED version of
// the record's stored key (date format, case, phone format...). The key is transformed with a registered 1-arg fn
// before the lookup, so replay looks up the record by key instead of by a fixed array position.
// Reuses the pickJson fn registered by learned.explain.keyed-lookup.
import type { Heuristic, Candidate, ObsView } from '../../engine/heuristic.ts';
import type { Expr, SourceRef } from '../../engine/types.ts';
import { FNS } from '../../engine/expr.ts';

const ID = 'learned.explain.keyed-lookup-transformed';

type Path = (string | number)[];
const pathStr = (p: Path) => '$' + p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${x}`)).join('');
const get = (v: any, p: Path) => p.reduce((a, k) => (a == null ? undefined : a[k as any]), v);
const scalar = (v: unknown) => v !== null && v !== undefined && typeof v !== 'object';
const parsePath = (p: string): Path => {
  const out: Path = [];
  for (const m of p.replace(/^\$/, '').matchAll(/\.([^.[\]]+)|\[(\d+)\]|\["([^"]+)"\]/g)) out.push(m[2] !== undefined ? Number(m[2]) : (m[1] ?? m[3]));
  return out;
};
function* leaves(v: any, p: Path = []): Generator<[Path, string]> {
  if (scalar(v)) yield [p, String(v)];
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) yield* leaves(v[k], [...p, Array.isArray(v) ? Number(k) : k]);
}
const keyInputs = (o: ObsView) => Object.entries(o.run.inputs).filter(([, iv]) => !iv.secret && iv.value != null && String(iv.value).trim().length >= 2) as [string, { value: string }][];

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals an attribute of the JSON array record whose key equals a grid input after one registered transform (e.g. a typed MM/DD/YYYY date matched against a stored YYYY-MM-DD) — the record is looked up by the transformed key at replay.',
  propose(f) {
    if (!FNS.has('pickJson')) return [];
    const o = f.obs[0];
    const target = o.value;
    if (!target) return [];
    if (Object.values(o.run.inputs).some((iv) => !iv.secret && iv.value != null && String(iv.value) === target)) return [];
    const fns = [...FNS.values()].filter((x) => x.arity === 1 && x.name !== 'between');
    const out: Candidate[] = [];
    const seen = new Set<string>();
    const hadChoice = (ref: SourceRef, arr: string) =>
      f.obs.some((x) => {
        const doc = x.ctx.lookup(ref);
        if (!doc) return false;
        try {
          const a = get(JSON.parse(doc), parsePath(arr));
          return Array.isArray(a) && a.length >= 2;
        } catch {
          return false;
        }
      });
    const done = new Set<string>();
    for (const s of o.sources) {
      if (s.ref.kind !== 'resp' || s.ref.loc !== 'json' || done.has(s.ref.step) || !s.value.includes(target)) continue;
      done.add(s.ref.step);
      let v: any;
      try {
        v = JSON.parse(s.value);
      } catch {
        continue;
      }
      for (const [p, val] of leaves(v)) {
        if (val !== target) continue;
        for (let i = p.length - 1; i >= 0; i--) {
          if (typeof p[i] !== 'number') continue;
          const arrP = p.slice(0, i), el = get(v, p.slice(0, i + 1)), fieldP = p.slice(i + 1);
          if (!hadChoice(s.ref, pathStr(arrP))) continue;
          for (const [kp, kv] of leaves(el)) {
            if (pathStr(kp) === pathStr(fieldP)) continue;
            for (const [name, iv] of keyInputs(o)) {
              const raw = String(iv.value);
              if (raw === kv) continue; // plain key: keyed-lookup's job
              for (const fn of fns) {
                let t: string | undefined;
                try {
                  t = fn.apply([raw], {});
                } catch {
                  t = undefined;
                }
                if (t === undefined || t === raw || t !== kv) continue;
                const key: Expr = { op: 'fn', fn: fn.name, args: [{ op: 'input', name }] };
                const expr: Expr = { op: 'fn', fn: 'pickJson', args: [{ op: 'ref', ref: s.ref }, key], params: { arr: pathStr(arrP), key: pathStr(kp), field: pathStr(fieldP) } };
                const k = JSON.stringify(expr);
                if (!seen.has(k)) seen.add(k), out.push({ expr, class: 'correlated', note: 'record looked up by transformed key' });
              }
            }
          }
        }
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'record chosen by a reformatted key among same-name records',
      runs: [
        { value: 'p1', inputs: { name: 'Ng', dob: '06/02/1985' }, sources: { 'resp:GET /s#0:json': '{"items":[{"id":"p1","n":"Ng","d":"1985-06-02"},{"id":"p2","n":"Ng","d":"1962-11-19"}]}' } },
        { value: 'p2', inputs: { name: 'Ng', dob: '11/19/1962' }, sources: { 'resp:GET /s#0:json': '{"items":[{"id":"p1","n":"Ng","d":"1985-06-02"},{"id":"p2","n":"Ng","d":"1962-11-19"}]}' } },
      ],
      expect: 'pickJson(resp:GET /s#0:json, mdyToIso(input.dob); {"arr":"$.items","key":"$.d","field":"$.id"})',
    },
    {
      name: 'single-record lists are not a choice',
      runs: [
        { value: 'p1', inputs: { dob: '06/02/1985' }, sources: { 'resp:GET /s#0:json': '{"items":[{"id":"p1","d":"1985-06-02"}]}' } },
        { value: 'p2', inputs: { dob: '11/19/1962' }, sources: { 'resp:GET /s#0:json': '{"items":[{"id":"p2","d":"1962-11-19"}]}' } },
      ],
      expect: null,
    },
  ],
};
