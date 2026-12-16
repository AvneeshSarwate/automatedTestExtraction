// Learned from: ho-b-20261124 (a tracking page shows "Held for customs inspection — Felixstowe": the label and the
// location name of the LAST event in a JSON timeline whose length differs per record). Pattern class: "latest entry
// of a history list" — status timelines, audit logs, message threads. A fixed index breaks when the list grows; the
// last element does not.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import type { Expr, SourceRef } from '../../engine/types.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.latest-entry';

type Path = (string | number)[];
const parsePath = (p: string): Path => {
  const out: Path = [];
  for (const m of p.replace(/^\$/, '').matchAll(/\.([^.[\]]+)|\[(\d+)\]|\["([^"]+)"\]/g)) out.push(m[2] !== undefined ? Number(m[2]) : (m[1] ?? m[3]));
  return out;
};
const pathStr = (p: Path) => '$' + p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${x}`)).join('');
const get = (v: any, p: Path) => p.reduce((a, k) => (a == null ? undefined : a[k as any]), v);
const scalar = (v: unknown) => v !== null && v !== undefined && typeof v !== 'object';

function* arrays(v: any, p: Path = []): Generator<[Path, any[]]> {
  if (Array.isArray(v)) {
    yield [p, v];
    for (let i = 0; i < v.length; i++) yield* arrays(v[i], [...p, i]);
  } else if (v && typeof v === 'object') for (const k of Object.keys(v)) yield* arrays(v[k], [...p, k]);
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A value equals one field — or two fields joined by a short constant separator — of the LAST element of a JSON list in an earlier response, when the list length varies across runs (so no fixed index explains it).',
  register() {
    registerFn({
      name: 'lastOf',
      arity: 1,
      heuristic: ID,
      description: 'in JSON doc (arg 1) take array params.arr, return params.field of its last element',
      apply: ([doc], p) => {
        let v: any;
        try {
          v = JSON.parse(doc);
        } catch {
          return undefined;
        }
        const arr = get(v, parsePath(String(p.arr)));
        if (!Array.isArray(arr) || !arr.length) return undefined;
        const out = get(arr[arr.length - 1], parsePath(String(p.field)));
        return scalar(out) ? String(out) : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const target = o.value;
    if (!target) return [];
    const out: Candidate[] = [];
    const docs = new Map<string, SourceRef>();
    for (const s of o.sources) if (s.ref.kind === 'resp' && s.ref.loc === 'json' && !docs.has(s.ref.step)) docs.set(s.ref.step, s.ref);
    for (const ref of docs.values()) {
      const text = o.ctx.lookup(ref);
      if (!text) continue;
      let v: any;
      try {
        v = JSON.parse(text);
      } catch {
        continue;
      }
      for (const [ap, arr] of arrays(v)) {
        if (!arr.length || ap.some((x) => typeof x === 'number')) continue; // top-level lists only (not nested in records)
        // the list length must vary across runs: otherwise a fixed index is the simpler answer
        const lens = new Set(f.obs.map((x) => {
          try {
            const a = get(JSON.parse(x.ctx.lookup(ref) ?? 'null'), ap);
            return Array.isArray(a) ? a.length : -1;
          } catch {
            return -1;
          }
        }));
        if (lens.size < 2 || lens.has(-1)) continue;
        const last = arr[arr.length - 1];
        if (!last || typeof last !== 'object') continue;
        const fields = Object.keys(last).filter((k) => scalar(last[k]) && String(last[k]).length > 0);
        const L = (k: string): Expr => ({ op: 'fn', fn: 'lastOf', args: [{ op: 'ref', ref }], params: { arr: pathStr(ap), field: pathStr([k]) } });
        for (const a of fields) {
          const va = String(last[a]);
          if (va === target) out.push({ expr: L(a), class: 'correlated', note: 'latest list entry' });
          for (const b of fields) {
            if (a === b) continue;
            const vb = String(last[b]);
            if (!target.startsWith(va) || !target.endsWith(vb) || target.length <= va.length + vb.length) continue;
            const sep = target.slice(va.length, target.length - vb.length);
            if (sep.length > 5 || /[A-Za-z0-9]/.test(sep)) continue;
            out.push({ expr: { op: 'concat', parts: [L(a), { op: 'const', value: sep }, L(b)] }, class: 'correlated', note: 'latest list entry' });
          }
        }
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'label and place of the newest event',
      field: 'outcome.last',
      runs: [
        { value: 'Departed — Rotterdam', sources: { 'resp:GET /t#0:json': '{"ev":[{"l":"Booked","p":"Rotterdam"},{"l":"Departed","p":"Rotterdam"}]}' } },
        { value: 'Arrived — Hamburg', sources: { 'resp:GET /t#0:json': '{"ev":[{"l":"Booked","p":"Rotterdam"},{"l":"Departed","p":"Rotterdam"},{"l":"Arrived","p":"Hamburg"}]}' } },
      ],
      expect: 'lastOf(resp:GET /t#0:json; {"arr":"$.ev","field":"$.l"}) + " — " + lastOf(resp:GET /t#0:json; {"arr":"$.ev","field":"$.p"})',
    },
    {
      name: 'list length never varies: not claimed',
      field: 'outcome.last',
      runs: [
        { value: 'Departed — Rotterdam', sources: { 'resp:GET /t#0:json': '{"ev":[{"l":"Booked","p":"X"},{"l":"Departed","p":"Rotterdam"}]}' } },
        { value: 'Arrived — Hamburg', sources: { 'resp:GET /t#0:json': '{"ev":[{"l":"Booked","p":"Y"},{"l":"Arrived","p":"Hamburg"}]}' } },
      ],
      expect: null,
    },
  ],
};
