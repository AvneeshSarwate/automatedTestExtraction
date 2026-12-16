// Learned from: ho-a (the test clicks the N-th tile of a day strip — grid column "dayIndex", 1-based — and the request
// carries that day's date from the availability response's days[N-1]). Pattern class: an element chosen BY POSITION
// given in a numeric grid input (N-th result, N-th tile, N-th tab), the request carries an attribute of that element.
// Guards: the position must vary across rows (>= 2 distinct positions) and every run's array must have more than one
// element, otherwise "position" cannot be told from a constant index. The base (0- or 1-based) is learned and fixed.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import type { SourceRef } from '../../engine/types.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.positional-pick';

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

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals an attribute of the array element at the position given by a numeric grid input (N-th tile / result, 0- or 1-based) in an earlier JSON response; looked up by that position at replay.',
  register() {
    registerFn({
      name: 'pickAt',
      arity: 2,
      heuristic: ID,
      description: 'in JSON doc (arg 1) take array params.arr, element at index (arg 2 − params.base), return params.field',
      apply: ([doc, n], p) => {
        if (!/^\d+$/.test(n.trim())) return undefined;
        let v: any;
        try {
          v = JSON.parse(doc);
        } catch {
          return undefined;
        }
        const arr = get(v, parsePath(String(p.arr)));
        const i = Number(n) - Number(p.base ?? 0);
        if (!Array.isArray(arr) || i < 0 || i >= arr.length) return undefined;
        const out = get(arr[i], parsePath(String(p.field)));
        return scalar(out) ? String(out) : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const target = o.value;
    if (!target) return [];
    const nums = Object.entries(o.run.inputs).filter(([, iv]) => !iv.secret && iv.value != null && /^\d+$/.test(String(iv.value).trim()));
    if (!nums.length) return [];
    const out: Candidate[] = [];
    const seen = new Set<string>();
    const multi = (ref: SourceRef, arr: string) =>
      f.obs.every((x) => {
        const d = x.ctx.lookup(ref);
        if (!d) return false;
        try {
          const a = get(JSON.parse(d), parsePath(arr));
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
          const idx = p[i] as number, arrP = p.slice(0, i), fieldP = p.slice(i + 1);
          for (const [name, iv] of nums) {
            const base = Number(iv.value) - idx;
            if (base !== 0 && base !== 1) continue;
            // the position must actually vary across rows
            const positions = new Set(f.obs.map((x) => String(x.run.inputs[name]?.value)));
            if (positions.size < 2) continue;
            if (!multi(s.ref, pathStr(arrP))) continue;
            const expr = { op: 'fn', fn: 'pickAt', args: [{ op: 'ref', ref: s.ref }, { op: 'input', name }], params: { arr: pathStr(arrP), field: pathStr(fieldP), base } } as const;
            const k = JSON.stringify(expr);
            if (!seen.has(k)) seen.add(k), out.push({ expr: expr as any, class: 'correlated', note: 'element chosen by position input' });
          }
        }
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'N-th tile (1-based) of a list',
      runs: [
        { value: '2026-11-26', inputs: { day: '2' }, sources: { 'resp:GET /av#0:json': '{"days":[{"d":"2026-11-25"},{"d":"2026-11-26"},{"d":"2026-11-27"}]}' } },
        { value: '2026-11-27', inputs: { day: '3' }, sources: { 'resp:GET /av#0:json': '{"days":[{"d":"2026-11-25"},{"d":"2026-11-26"},{"d":"2026-11-27"}]}' } },
      ],
      expect: 'pickAt(resp:GET /av#0:json, input.day; {"arr":"$.days","field":"$.d","base":1})',
    },
    {
      name: 'position never varies: not evidence of a positional choice',
      runs: [
        { value: '2026-11-26', inputs: { day: '2' }, sources: { 'resp:GET /av#0:json': '{"days":[{"d":"2026-11-25"},{"d":"2026-11-26"}]}' } },
        { value: '2026-12-02', inputs: { day: '2' }, sources: { 'resp:GET /av#0:json': '{"days":[{"d":"2026-12-01"},{"d":"2026-12-02"}]}' } },
      ],
      expect: null,
    },
  ],
};
