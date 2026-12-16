// Learned from: dev-a / dev-b / pub-toolshop outcomes (UI shows "$667.50" for a response total 667.5,
// "Completed" / "Awaiting authorisation" for COMPLETED / AWAITING_AUTHORISATION, "Referred to underwriting" for REFERRED).
// Pattern class: the UI renders a server value for humans — currency formatting, enum → sentence/title case, or an
// enum → label dictionary. Used mostly to trace UI assertions (outcomes) to the response field behind them.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.display-format';

const words = (s: string) => s.replace(/[_-]+/g, ' ').trim().toLowerCase();
const sentence = (s: string) => {
  const w = words(s);
  return w ? w[0].toUpperCase() + w.slice(1) : undefined;
};
const title = (s: string) => {
  const w = words(s);
  return w ? w.replace(/\b\w/g, (c) => c.toUpperCase()) : undefined;
};
const ENUM = /^[A-Za-z][A-Za-z0-9]*([_-][A-Za-z0-9]+)*$/;

/** "$1,160.75", "€ 12,50", "1.250,00 €", "GBP 12.00" → {pre, num, suf} */
function splitMoney(v: string): { pre: string; num: string; suf: string } | undefined {
  const m = /^(\D*?)(-?\d[\d.,]*\d|\d)(\D*)$/.exec(v);
  if (!m || (!m[1] && !m[3])) return undefined;
  if (!/[^\s\d.,-]/.test(m[1] + m[3])) return undefined; // need a currency symbol/code, not just spaces
  return { pre: m[1], num: m[2], suf: m[3] };
}
function numShape(t: string) {
  let m = /^-?\d{1,3}((,\d{3})*)(\.(\d+))?$/.exec(t);
  if (m) return { dec: m[4]?.length ?? 0, group: m[1] ? ',' : '', point: '.' };
  m = /^-?\d{1,3}((\.\d{3})*)(,(\d+))?$/.exec(t);
  if (m) return { dec: m[4]?.length ?? 0, group: m[1] ? '.' : '', point: ',' };
  m = /^-?\d+(\.(\d+))?$/.exec(t);
  return m ? { dec: m[2]?.length ?? 0, group: '', point: '.' } : undefined;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A displayed value is a server value formatted for humans: currency (symbol + grouped decimals, via numfmt), enum → sentence/title case, or enum → label through a dictionary learned from the runs (every key seen ≥2 times, unseen keys give no value).',
  register() {
    registerFn({ name: 'sentenceCase', arity: 1, heuristic: ID, description: 'ENUM_VALUE → "Enum value"', apply: ([s]) => (ENUM.test(s) ? sentence(s) : undefined) });
    registerFn({ name: 'titleCase', arity: 1, heuristic: ID, description: 'ENUM_VALUE → "Enum Value"', apply: ([s]) => (ENUM.test(s) ? title(s) : undefined) });
    registerFn({
      name: 'label',
      arity: 1,
      partial: true,
      heuristic: ID,
      description: 'dictionary lookup params.map[value]; unknown value → no value',
      apply: ([s], p) => {
        const map = typeof p.map === 'string' ? (JSON.parse(p.map) as Record<string, string>) : undefined;
        return map && Object.prototype.hasOwnProperty.call(map, s) ? map[s] : undefined;
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const out: Candidate[] = [];
    const srcs = o.sources.filter((s) => s.ref.kind === 'resp' && s.ref.loc !== 'json' && s.ref.loc !== 'raw' && s.ref.loc !== 'status' && s.value.length <= 64);
    // currency
    const money = splitMoney(o.value.trim());
    const shape = money && numShape(money.num);
    if (money && shape)
      for (const s of srcs) {
        if (!/^-?\d+(\.\d+)?$/.test(s.value)) continue;
        const n = Number(s.value);
        const fmt = n.toFixed(shape.dec);
        const [i, fr] = fmt.replace('-', '').split('.');
        const txt = (n < 0 ? '-' : '') + (shape.group ? i.replace(/\B(?=(\d{3})+(?!\d))/g, shape.group) : i) + (fr !== undefined ? shape.point + fr : '');
        if (txt !== money.num) continue;
        out.push({
          expr: { op: 'concat', parts: [...(money.pre ? [{ op: 'const' as const, value: money.pre }] : []), { op: 'fn', fn: 'numfmt', args: [{ op: 'ref', ref: s.ref }], params: { ...shape } }, ...(money.suf ? [{ op: 'const' as const, value: money.suf }] : [])] },
          class: 'transformed',
          note: 'currency display',
        });
      }
    // enum label dictionary: same source location in every run, consistent mapping, each key seen in >= 2 runs
    // labels are words, not amounts/ids; and each key must be backed by >= 2 different grid ROWS (repeats of one
    // row prove nothing: a per-row key such as a name or state would turn the dictionary into a row lookup)
    const labelLike = (v: string) => /^[A-Za-z][A-Za-z ,.'()/-]*$/.test(v) && v.length <= 48;
    if (f.obs.length >= 4 && new Set(f.obs.map((x) => x.value)).size >= 2 && f.obs.every((x) => labelLike(x.value)))
      for (const s of srcs) {
        if (!ENUM.test(s.value) || s.value === o.value) continue;
        // keys must be data values (body / html fields), not navigation (paths, redirects, headers)
        if (s.ref.kind !== 'resp' || !/^(body\$|html\.)/.test(s.ref.loc)) continue;
        if (sentence(s.value) === o.value || title(s.value) === o.value) continue; // the case fns cover it (core tries 1-arg fns)
        const map: Record<string, string> = {};
        const seen: Record<string, Set<string>> = {};
        let ok = true;
        for (const x of f.obs) {
          const k = x.ctx.lookup(s.ref);
          if (k === undefined || !ENUM.test(k) || (map[k] !== undefined && map[k] !== x.value)) {
            ok = false;
            break;
          }
          map[k] = x.value;
          (seen[k] ??= new Set()).add(x.run.rowId);
        }
        const keys = Object.keys(map);
        if (!ok || keys.length < 2 || keys.some((k) => seen[k].size < 2) || new Set(Object.values(map)).size !== keys.length) continue;
        out.push({ expr: { op: 'fn', fn: 'label', args: [{ op: 'ref', ref: s.ref }], params: { map: JSON.stringify(Object.fromEntries(keys.sort().map((k) => [k, map[k]]))) } }, class: 'transformed', note: 'enum shown as label' });
      }
    return out;
  },
  fixtures: [
    {
      name: 'currency display of a response total',
      field: 'outcome.total',
      runs: [
        { value: '$1,160.75', sources: { 'resp:GET /q#0:body$.total': '1160.75' } },
        { value: '$667.50', sources: { 'resp:GET /q#0:body$.total': '667.5' } },
      ],
      expect: '"$" + numfmt(resp:GET /q#0:body$.total; {"dec":2,"group":",","point":"."})',
    },
    {
      name: 'enum in sentence case',
      field: 'outcome.status',
      runs: [
        { value: 'Awaiting authorisation', sources: { 'resp:GET /p#0:body$.status': 'AWAITING_AUTHORISATION' } },
        { value: 'Completed', sources: { 'resp:GET /p#0:body$.status': 'COMPLETED' } },
      ],
      expect: 'sentenceCase(resp:GET /p#0:body$.status)',
    },
    {
      name: 'enum label dictionary, every key seen twice',
      field: 'outcome.decision',
      runs: [
        { value: 'Referred to underwriting', sources: { 'resp:GET /q#0:body$.d': 'REFERRED' } },
        { value: 'Referred to underwriting', sources: { 'resp:GET /q#0:body$.d': 'REFERRED' } },
        { value: 'Bound', sources: { 'resp:GET /q#0:body$.d': 'OK' } },
        { value: 'Bound', sources: { 'resp:GET /q#0:body$.d': 'OK' } },
      ],
      expect: 'label(resp:GET /q#0:body$.d; {"map":"{\\"OK\\":\\"Bound\\",\\"REFERRED\\":\\"Referred to underwriting\\"}"})',
    },
    {
      name: 'dictionary with a key backed by one row only is not trusted',
      field: 'outcome.decision',
      runs: [
        { value: 'Referred to underwriting', sources: { 'resp:GET /q#0:body$.d': 'REFERRED' } },
        { value: 'Bound', sources: { 'resp:GET /q#0:body$.d': 'OK' } },
        { value: 'Bound', sources: { 'resp:GET /q#0:body$.d': 'OK' } },
        { value: 'Declined', sources: { 'resp:GET /q#0:body$.d': 'NO' } },
      ],
      expect: null,
    },
  ],
};
