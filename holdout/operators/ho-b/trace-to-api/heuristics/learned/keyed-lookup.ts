// Learned from: dev-a (producer code taken from the membership whose agency = the chosen agency; accepted total
// from the quote option of the chosen tier) and dev-b (account / payee IDs taken from <select> options chosen by
// their visible label). Pattern class: "pick the record by its label/key" — the user chooses something by a
// human-readable value from the grid and the request carries that record's ID or another attribute. A fixed
// array index ("ORD=1") breaks as soon as the list order or contents change; looking the record up by key
// does not.
import type { Heuristic, Candidate, ObsView } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';
import { decodeEntities } from '../../engine/values.ts';
import type { SourceRef } from '../../engine/types.ts';

const ID = 'learned.explain.keyed-lookup';

type Path = (string | number)[];
const parsePath = (p: string): Path => {
  const out: Path = [];
  for (const m of p.replace(/^\$/, '').matchAll(/\.([^.[\]]+)|\[(\d+)\]|\["([^"]+)"\]/g)) out.push(m[2] !== undefined ? Number(m[2]) : (m[1] ?? m[3]));
  return out;
};
const pathStr = (p: Path) => '$' + p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${x}`)).join('');
const get = (v: any, p: Path) => p.reduce((a, k) => (a == null ? undefined : a[k as any]), v);
const scalar = (v: unknown) => v !== null && v !== undefined && typeof v !== 'object';
const norm = (s: string, ci: boolean) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return ci ? t.toLowerCase() : t;
};

function* leaves(v: any, p: Path = []): Generator<[Path, string]> {
  if (scalar(v)) yield [p, String(v)];
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) yield* leaves(v[k], [...p, Array.isArray(v) ? Number(k) : k]);
}

function options(html: string, select: string): { value: string; label: string }[] {
  const re = new RegExp(`<select\\b[^>]*\\b(?:name|id)\\s*=\\s*["']?${select.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'\\s>][\\s\\S]*?</select>`, 'i');
  const m = re.exec(html);
  if (!m) return [];
  const out: { value: string; label: string }[] = [];
  for (const o of m[0].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)) {
    const v = /\bvalue\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(o[1]);
    const label = decodeEntities(o[2].replace(/<[^>]+>/g, ''));
    out.push({ value: decodeEntities(v ? (v[2] ?? v[3] ?? v[4]) : label), label });
  }
  return out;
}

/** candidate key values the user could have chosen by: non-secret grid inputs */
const keyInputs = (o: ObsView) => Object.entries(o.run.inputs).filter(([, iv]) => !iv.secret && iv.value != null && String(iv.value).trim().length >= 2) as [string, { value: string }][];

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field equals an attribute of the record (JSON array element, or HTML <select> option) whose key/label equals a grid input — the record is looked up by that key at replay instead of by a fixed position.',
  register() {
    registerFn({
      name: 'pickJson',
      arity: 2,
      heuristic: ID,
      description: 'in JSON doc (arg 1) take array params.arr, find the element whose params.key equals arg 2, return its params.field',
      apply: ([doc, key], p) => {
        let v: any;
        try {
          v = JSON.parse(doc);
        } catch {
          return undefined;
        }
        const arr = get(v, parsePath(String(p.arr)));
        if (!Array.isArray(arr)) return undefined;
        const ci = p.ci === true || p.ci === 'true';
        const hit = arr.filter((el) => scalar(get(el, parsePath(String(p.key)))) && norm(String(get(el, parsePath(String(p.key)))), ci) === norm(key, ci));
        if (hit.length !== 1) return undefined; // ambiguous or absent: no value (never guess)
        const out = get(hit[0], parsePath(String(p.field)));
        return scalar(out) ? String(out) : undefined;
      },
    });
    registerFn({
      name: 'pickOption',
      arity: 2,
      heuristic: ID,
      description: 'in HTML (arg 1) find <select name|id=params.select>, return the value of the option whose label equals arg 2',
      apply: ([html, label], p) => {
        const ci = p.ci === true || p.ci === 'true';
        const hit = options(html, String(p.select)).filter((o) => norm(o.label, ci) === norm(label, ci));
        return hit.length === 1 ? hit[0].value : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const target = o.value;
    if (target.length < 1) return [];
    // the value IS a grid input: a plain input explanation is simpler
    if (Object.values(o.run.inputs).some((iv) => !iv.secret && iv.value != null && String(iv.value) === target)) return [];
    const out: Candidate[] = [];
    const seen = new Set<string>();
    const add = (c: Candidate) => {
      const k = JSON.stringify(c.expr);
      if (!seen.has(k)) seen.add(k), out.push(c);
    };
    const docs = new Map<string, { ref: SourceRef; text: string }>();
    for (const s of o.sources)
      if (s.ref.kind === 'resp' && (s.ref.loc === 'json' || s.ref.loc === 'raw') && !docs.has(s.ref.step + '|' + s.ref.loc)) docs.set(s.ref.step + '|' + s.ref.loc, { ref: s.ref, text: s.value });
    // a lookup only means something if the user actually had a choice: some run must offer >= 2 records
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
    for (const { ref, text } of docs.values()) {
      if (ref.kind !== 'resp') continue;
      if (!text.includes(target)) continue;
      if (ref.loc === 'json') {
        let v: any;
        try {
          v = JSON.parse(text);
        } catch {
          continue;
        }
        for (const [p, val] of leaves(v)) {
          if (val !== target) continue;
          // every array index on the path is a possible "record" level
          for (let i = p.length - 1; i >= 0; i--) {
            if (typeof p[i] !== 'number') continue;
            const arrP = p.slice(0, i), el = get(v, p.slice(0, i + 1)), fieldP = p.slice(i + 1);
            if (!hadChoice(ref, pathStr(arrP))) continue;
            for (const [kp, kv] of leaves(el)) {
              if (pathStr(kp) === pathStr(fieldP)) continue;
              for (const [name, iv] of keyInputs(o))
                for (const ci of [false, true])
                  if (norm(kv, ci) === norm(String(iv.value), ci) && (!ci || norm(kv, false) !== norm(String(iv.value), false)))
                    add({
                      expr: { op: 'fn', fn: 'pickJson', args: [{ op: 'ref', ref }, { op: 'input', name }], params: { arr: pathStr(arrP), key: pathStr(kp), field: pathStr(fieldP), ...(ci ? { ci: true } : {}) } },
                      class: 'correlated',
                      note: 'record looked up by key',
                    });
            }
          }
        }
      } else {
        for (const sel of text.matchAll(/<select\b[^>]*\b(?:name|id)\s*=\s*["']?([^"'\s>]+)/gi)) {
          const opts = options(text, sel[1]).filter((x) => x.value === target);
          if (opts.length !== 1) continue;
          for (const [name, iv] of keyInputs(o))
            for (const ci of [false, true])
              if (norm(opts[0].label, ci) === norm(String(iv.value), ci) && (!ci || norm(opts[0].label, false) !== norm(String(iv.value), false)))
                add({ expr: { op: 'fn', fn: 'pickOption', args: [{ op: 'ref', ref }, { op: 'input', name }], params: { select: sel[1], ...(ci ? { ci: true } : {}) } }, class: 'correlated', note: 'option chosen by label' });
        }
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'JSON record by key, position varies',
      runs: [
        { value: 'P1', inputs: { agency: 'A1' }, sources: { 'resp:GET /me#0:json': '{"m":[{"a":"A1","p":"P1"},{"a":"A2","p":"P2"}]}' } },
        { value: 'P2', inputs: { agency: 'A2' }, sources: { 'resp:GET /me#0:json': '{"m":[{"a":"A1","p":"P1"},{"a":"A2","p":"P2"}]}' } },
        { value: 'P3', inputs: { agency: 'A3' }, sources: { 'resp:GET /me#0:json': '{"m":[{"a":"A3","p":"P3"}]}' } },
      ],
      expect: 'pickJson(resp:GET /me#0:json, input.agency; {"arr":"$.m","key":"$.a","field":"$.p"})',
    },
    {
      name: 'single-record lists are not a choice: no lookup by a coincidental attribute',
      runs: [
        { value: 'i1', inputs: { country: 'NL' }, sources: { 'resp:GET /inv#0:json': '{"d":[{"c":"NL","id":"i1"}]}' } },
        { value: 'i2', inputs: { country: 'DE' }, sources: { 'resp:GET /inv#0:json': '{"d":[{"c":"DE","id":"i2"}]}' } },
      ],
      expect: null,
    },
    {
      name: 'select option by label',
      runs: [
        { value: 'acc_1', inputs: { from: 'Current - 44' }, sources: { 'resp:GET /new#0:raw': '<select name="from"><option value="">-</option><option value="acc_1">Current - 44</option><option value="acc_2">Savings - 11</option></select>' } },
        { value: 'acc_2', inputs: { from: 'Savings - 11' }, sources: { 'resp:GET /new#0:raw': '<select name="from"><option value="">-</option><option value="acc_1">Current - 44</option><option value="acc_2">Savings - 11</option></select>' } },
      ],
      expect: 'pickOption(resp:GET /new#0:raw, input.from; {"select":"from"})',
    },
    {
      name: 'no key matches an input: stays flagged',
      runs: [
        { value: 'P1', inputs: { agency: 'ZZ' }, sources: { 'resp:GET /me#0:json': '{"m":[{"a":"A1","p":"P1"},{"a":"A2","p":"P2"}]}' } },
        { value: 'P2', inputs: { agency: 'YY' }, sources: { 'resp:GET /me#0:json': '{"m":[{"a":"A1","p":"P1"},{"a":"A2","p":"P2"}]}' } },
      ],
      expect: null,
    },
  ],
};
