// Learned from: ho-b-20261124 (the UI shows "$64.75" for a response field premiumMinor = 6475, and an offer price
// "$2,291.48" for totalMinor = 229148 of the offer the user picked by its service code). Pattern class: money kept in
// minor units (cents) on the wire and shown divided by 100 with currency formatting — directly, or from the record
// the user chose (looked up by key, as in keyed-lookup's pickJson).
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import type { Expr, SourceRef } from '../../engine/types.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.minor-units-display';

type Path = (string | number)[];
const pathStr = (p: Path) => '$' + p.map((x) => (typeof x === 'number' ? `[${x}]` : `.${x}`)).join('');
const get = (v: any, p: Path) => p.reduce((a, k) => (a == null ? undefined : a[k as any]), v);
const scalar = (v: unknown) => v !== null && v !== undefined && typeof v !== 'object';
function* leaves(v: any, p: Path = []): Generator<[Path, string]> {
  if (scalar(v)) yield [p, String(v)];
  else if (v && typeof v === 'object') for (const k of Object.keys(v)) yield* leaves(v[k], [...p, Array.isArray(v) ? Number(k) : k]);
}

function splitMoney(v: string) {
  const m = /^(\D*?)(-?\d[\d.,]*\d|\d)(\D*)$/.exec(v.trim());
  if (!m || (!m[1] && !m[3]) || !/[^\s\d.,-]/.test(m[1] + m[3])) return undefined;
  const g = /^-?\d{1,3}((,\d{3})*)\.(\d{2})$/.exec(m[2]);
  if (!g) return undefined; // "1,234.56" style with exactly 2 decimals
  return { pre: m[1], num: m[2], suf: m[3], group: g[1] ? ',' : '' };
}
const major = (minor: string) => (/^-?\d+$/.test(minor) ? (Number(minor) / 100).toFixed(2) : undefined);
const group = (s: string, g: string) => {
  const [i, f] = s.split('.');
  return (g ? i.replace(/\B(?=(\d{3})+(?!\d))/g, g) : i) + '.' + f;
};

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A displayed money value ("$1,234.56") equals an integer minor-unit amount from a response divided by 100 and currency-formatted — taken from a field directly, or from the record the user chose in a JSON list (looked up by a key equal to a grid input, >= 2 records).',
  register() {
    registerFn({
      name: 'fromMinor',
      arity: 1,
      heuristic: ID,
      description: 'integer minor units → major units with params.dec decimals (params.dec required)',
      apply: ([s], p) => (typeof p.dec === 'number' && /^-?\d+$/.test(s) ? (Number(s) / 10 ** p.dec).toFixed(p.dec) : undefined),
    });
  },
  propose(f) {
    const o = f.obs[0];
    const money = splitMoney(o.value);
    if (!money) return [];
    const out: Candidate[] = [];
    const wrap = (inner: Expr): Expr => ({
      op: 'concat',
      parts: [
        ...(money.pre ? [{ op: 'const' as const, value: money.pre }] : []),
        { op: 'fn', fn: 'numfmt', args: [{ op: 'fn', fn: 'fromMinor', args: [inner], params: { dec: 2 } }], params: { dec: 2, group: money.group, point: '.' } },
        ...(money.suf ? [{ op: 'const' as const, value: money.suf }] : []),
      ],
    });
    const want = (minor: string) => {
      const m = major(minor);
      return m !== undefined && group(m, money.group) === money.num;
    };
    // direct field
    for (const s of o.sources)
      if (s.ref.kind === 'resp' && /^(body\$|html\.|header\.)/.test(s.ref.loc) && /^\d{3,}$/.test(s.value) && want(s.value)) out.push({ expr: wrap({ op: 'ref', ref: s.ref }), class: 'transformed', note: 'minor units shown as money' });
    // chosen record in a JSON list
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
      for (const [p, val] of leaves(v)) {
        if (!/^\d{3,}$/.test(val) || !want(val)) continue;
        for (let i = p.length - 1; i >= 0; i--) {
          if (typeof p[i] !== 'number') continue;
          const arrP = p.slice(0, i), arr = get(v, arrP), el = get(v, p.slice(0, i + 1)), fieldP = p.slice(i + 1);
          if (!Array.isArray(arr) || arr.length < 2) continue;
          for (const [kp, kv] of leaves(el)) {
            if (pathStr(kp) === pathStr(fieldP)) continue;
            for (const [name, iv] of Object.entries(o.run.inputs)) {
              if (iv.secret || iv.value == null || String(iv.value).length < 2 || String(iv.value) !== kv) continue;
              if (arr.filter((x: any) => String(get(x, kp)) === kv).length !== 1) continue;
              out.push({
                expr: wrap({ op: 'fn', fn: 'pickJson', args: [{ op: 'ref', ref }, { op: 'input', name }], params: { arr: pathStr(arrP), key: pathStr(kp), field: pathStr(fieldP) } }),
                class: 'transformed',
                note: 'minor units of the chosen record shown as money',
              });
            }
          }
        }
      }
    }
    return out;
  },
  fixtures: [
    {
      name: 'premium in cents shown as dollars',
      field: 'outcome.premium',
      runs: [
        { value: '$64.75', sources: { 'resp:GET /ins#0:body$.premiumMinor': '6475' } },
        { value: '$1,147.00', sources: { 'resp:GET /ins#0:body$.premiumMinor': '114700' } },
      ],
      expect: '"$" + numfmt(fromMinor(resp:GET /ins#0:body$.premiumMinor; {"dec":2}); {"dec":2,"group":",","point":"."})',
    },
    {
      name: 'price of the chosen offer',
      field: 'outcome.price',
      runs: [
        { value: '$2,291.48', inputs: { tier: 'STD' }, sources: { 'resp:GET /q#0:json': '{"o":[{"t":"ECO","m":195451},{"t":"STD","m":229148}]}' } },
        { value: '$1,950.00', inputs: { tier: 'ECO' }, sources: { 'resp:GET /q#0:json': '{"o":[{"t":"ECO","m":195000},{"t":"STD","m":229100}]}' } },
      ],
      expect: '"$" + numfmt(fromMinor(pickJson(resp:GET /q#0:json, input.tier; {"arr":"$.o","key":"$.t","field":"$.m"}); {"dec":2}); {"dec":2,"group":",","point":"."})',
    },
    {
      name: 'not a hundredth of any source',
      field: 'outcome.premium',
      runs: [
        { value: '$64.70', sources: { 'resp:GET /ins#0:body$.premiumMinor': '6475' } },
        { value: '$11.00', sources: { 'resp:GET /ins#0:body$.premiumMinor': '114700' } },
      ],
      expect: null,
    },
  ],
};
