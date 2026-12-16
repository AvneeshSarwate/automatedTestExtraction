// Learned from: ho-a (the test clicks the first ENABLED time button in the "morning"/"afternoon" section; the request
// carries that slot's id; which slot that is differs between repeats because earlier runs took slots). Pattern class:
// "first available record of the chosen category": among the array records whose category attribute equals a grid
// input, take the first one whose boolean availability flag is true (first enabled button / first in-stock variant
// / first open seat), and send one of its attributes. Recomputed from the live response at replay, so it keeps
// working when inventory changes.
// Guards: >= 2 records must share the chosen category in some run (otherwise it is a plain keyed lookup), and the
// flag must have mattered: in some run an earlier record of the same category was unavailable, or the category has
// >= 2 available records and the first one was taken (position alone does not explain all runs).
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.first-available';

type Path = (string | number)[];
const parsePath = (p: string): Path => {
  const out: Path = [];
  for (const m of p.replace(/^\$/, '').matchAll(/\.([^.[\]]+)|\[(\d+)\]|\["([^"]+)"\]/g)) out.push(m[2] !== undefined ? Number(m[2]) : (m[1] ?? m[3]));
  return out;
};
const pathStr = (p: Path) => '$' + p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${x}`)).join('');
const get = (v: any, p: Path) => p.reduce((a, k) => (a == null ? undefined : a[k as any]), v);
const scalar = (v: unknown) => v !== null && v !== undefined && typeof v !== 'object';
function* leaves(v: any, p: Path = []): Generator<[Path, string]> {
  if (scalar(v)) yield [p, String(v)];
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) yield* leaves(v[k], [...p, Array.isArray(v) ? Number(k) : k]);
}

function firstAvail(doc: string, key: string, p: Record<string, unknown>): { index: number; arr: any[] } | undefined {
  let v: any;
  try {
    v = JSON.parse(doc);
  } catch {
    return undefined;
  }
  const arr = get(v, parsePath(String(p.arr)));
  if (!Array.isArray(arr)) return undefined;
  const kp = parsePath(String(p.key)), fp = parsePath(String(p.flag));
  const index = arr.findIndex((el) => scalar(get(el, kp)) && String(get(el, kp)) === key && get(el, fp) === true);
  return index < 0 ? undefined : { index, arr };
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals an attribute of the FIRST record (in response order) whose category attribute equals a grid input and whose boolean availability flag is true — "first enabled option in the chosen section"; recomputed from the live response at replay.',
  register() {
    registerFn({
      name: 'pickFirstAvailable',
      arity: 2,
      heuristic: ID,
      description: 'in JSON doc (arg 1), array params.arr: first element with params.key == arg 2 and params.flag === true; return params.field',
      apply: ([doc, key], p) => {
        const r = firstAvail(doc, key, p);
        if (!r) return undefined;
        const out = get(r.arr[r.index], parsePath(String(p.field)));
        return scalar(out) ? String(out) : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const target = o.value;
    if (!target) return [];
    const inputs = Object.entries(o.run.inputs).filter(([, iv]) => !iv.secret && iv.value != null && String(iv.value).trim() !== '');
    const out: Candidate[] = [];
    const seen = new Set<string>();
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
          const arrP = p.slice(0, i), fieldP = p.slice(i + 1);
          const el = get(v, p.slice(0, i + 1));
          if (!el || typeof el !== 'object') continue;
          const flags = Object.keys(el).filter((k) => typeof el[k] === 'boolean' && el[k] === true);
          for (const [kp, kv] of leaves(el)) {
            if (kp.length !== 1 || pathStr(kp) === pathStr(fieldP)) continue;
            for (const [name, iv] of inputs) {
              if (String(iv.value) !== kv) continue;
              for (const flag of flags) {
                const params = { arr: pathStr(arrP), key: pathStr(kp), flag: '$.' + flag, field: pathStr(fieldP) };
                // evidence that "first available in category" is the mechanism and not a fixed position
                let shared = false, mattered = false;
                for (const x of f.obs) {
                  const d = x.ctx.lookup(s.ref);
                  const key = String(x.run.inputs[name]?.value ?? '');
                  if (!d) continue;
                  let a: any;
                  try {
                    a = get(JSON.parse(d), arrP);
                  } catch {
                    continue;
                  }
                  if (!Array.isArray(a)) continue;
                  const inCat = a.map((e, j) => [e, j] as const).filter(([e]) => e && String(get(e, kp)) === key);
                  if (inCat.length >= 2) shared = true;
                  const r = firstAvail(d, key, params);
                  if (r && inCat.length && inCat[0][1] !== r.index) mattered = true; // first in category was taken
                }
                const positions = new Set(
                  f.obs.map((x) => {
                    const d = x.ctx.lookup(s.ref);
                    const r = d ? firstAvail(d, String(x.run.inputs[name]?.value ?? ''), params) : undefined;
                    return r ? r.index : -1;
                  }),
                );
                if (!shared || (!mattered && positions.size < 2)) continue;
                const expr = { op: 'fn', fn: 'pickFirstAvailable', args: [{ op: 'ref', ref: s.ref }, { op: 'input', name }], params } as const;
                const k = JSON.stringify(expr);
                if (!seen.has(k)) seen.add(k), out.push({ expr: expr as any, class: 'correlated', note: 'first available record in the chosen category' });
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
      name: 'first enabled slot in the chosen section; first one taken in run 2',
      runs: [
        { value: 's3', inputs: { tod: 'pm' }, sources: { 'resp:GET /slots#0:json': '{"slots":[{"id":"s1","p":"am","ok":true},{"id":"s2","p":"am","ok":true},{"id":"s3","p":"pm","ok":true},{"id":"s4","p":"pm","ok":true}]}' } },
        { value: 's4', inputs: { tod: 'pm' }, sources: { 'resp:GET /slots#0:json': '{"slots":[{"id":"s1","p":"am","ok":true},{"id":"s2","p":"am","ok":true},{"id":"s3","p":"pm","ok":false},{"id":"s4","p":"pm","ok":true}]}' } },
        { value: 's1', inputs: { tod: 'am' }, sources: { 'resp:GET /slots#0:json': '{"slots":[{"id":"s1","p":"am","ok":true},{"id":"s2","p":"am","ok":true},{"id":"s3","p":"pm","ok":true},{"id":"s4","p":"pm","ok":true}]}' } },
      ],
      expect: 'pickFirstAvailable(resp:GET /slots#0:json, input.tod; {"arr":"$.slots","key":"$.p","flag":"$.ok","field":"$.id"})',
    },
    {
      name: 'one record per category: a keyed lookup, not a first-available choice',
      runs: [
        { value: 's1', inputs: { tod: 'am' }, sources: { 'resp:GET /slots#0:json': '{"slots":[{"id":"s1","p":"am","ok":true},{"id":"s3","p":"pm","ok":true}]}' } },
        { value: 's3', inputs: { tod: 'pm' }, sources: { 'resp:GET /slots#0:json': '{"slots":[{"id":"s1","p":"am","ok":true},{"id":"s3","p":"pm","ok":true}]}' } },
      ],
      expect: 'pickJson(resp:GET /slots#0:json, input.tod; {"arr":"$.slots","key":"$.p","field":"$.id"})',
    },
  ],
};
