// Learned from: dev-b (amounts typed "1250" / "85.4" sent as "1,250.00" / "85.40") and dev-a (revenue typed
// "150,000" sent as 150000). Pattern class: the UI re-formats a numeric value before sending it — normalizing
// grouping separators and/or fixing the number of decimals (input masks, currency fields, locale formatting).
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.number-format';

/** parse a human-entered number: "1,250.5", "1250", "1.250,50" (EU), " 85.4 " */
function parseHuman(s: string): number | undefined {
  const t = s.trim().replace(/[\s ]/g, '');
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) || /^[+-]?\d+(\.\d+)?$/.test(t)) return Number(t.replace(/,/g, ''));
  if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) || /^[+-]?\d+,\d+$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  return undefined;
}

function format(n: number, p: { dec?: number; group?: string; point?: string }): string {
  const dec = typeof p.dec === 'number' ? p.dec : -1;
  let s = dec >= 0 ? n.toFixed(dec) : String(n);
  const neg = s.startsWith('-');
  if (neg) s = s.slice(1);
  let [int, frac] = s.split('.');
  if (p.group) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, p.group);
  return (neg ? '-' : '') + int + (frac !== undefined ? (p.point ?? '.') + frac : '');
}

/** infer the target formatting from one formatted value */
function shapeOf(target: string): { dec: number; group: string; point: string } | undefined {
  let m = /^-?\d{1,3}((,\d{3})*)(\.(\d+))?$/.exec(target);
  if (m && (m[1] || m[3] || true)) return { dec: m[4]?.length ?? 0, group: m[1] ? ',' : '', point: '.' };
  m = /^-?\d{1,3}((\.\d{3})+)(,(\d+))?$/.exec(target) ?? /^-?\d+()(,(\d+))$/.exec(target);
  if (m) return { dec: (m[4] ?? m[3])?.length ?? 0, group: m[1] ? '.' : '', point: ',' };
  m = /^-?\d+(\.(\d+))?$/.exec(target);
  if (m) return { dec: m[2]?.length ?? 0, group: '', point: '.' };
  return undefined;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 2, // v2: lossless re-formatting only (no rounding)
  kind: 'explainer',
  description:
    'A numeric field equals a grid input or earlier value re-formatted: grouping separators added/removed and/or a fixed number of decimals (e.g. "1250" → "1,250.00", "150,000" → 150000). Formatting is inferred from the sent value and verified on every run.',
  register() {
    registerFn({
      name: 'numfmt',
      arity: 1,
      heuristic: ID,
      description: 'parse a human-entered number, re-format with params {dec, group, point}',
      apply: ([s], p) => {
        if (typeof p.dec !== 'number') return undefined; // the format must be explicit (no generic one-arg use)
        const n = parseHuman(s);
        if (n !== undefined && Number(n.toFixed(p.dec as number)) !== n) return undefined; // would round: not this pattern
        return n === undefined || !isFinite(n) ? undefined : format(n, p as any);
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    const shape = shapeOf(o.value.trim());
    if (!shape) return [];
    const params = { dec: shape.dec, group: shape.group, point: shape.point } as Record<string, string | number>;
    const out: Candidate[] = [];
    // lossless only: re-formatting may add/remove separators and trailing zeros, never round away digits
    const lossless = (n: number) => Number(n.toFixed(shape.dec)) === n;
    const tryVal = (s: string) => s !== o.value && parseHuman(s) !== undefined && lossless(parseHuman(s)!) && format(parseHuman(s)!, shape) === o.value;
    for (const [name, iv] of Object.entries(o.run.inputs))
      if (!iv.secret && iv.value !== undefined && iv.value !== null && tryVal(String(iv.value)))
        out.push({ expr: { op: 'fn', fn: 'numfmt', args: [{ op: 'input', name }], params }, class: 'transformed', note: 'number re-formatted' });
    for (const s of o.sources)
      if ((s.ref.kind === 'resp' && s.ref.loc !== 'json' && s.ref.loc !== 'raw' && s.ref.loc !== 'status') || s.ref.kind === 'req')
        if (s.value.length <= 24 && tryVal(s.value)) out.push({ expr: { op: 'fn', fn: 'numfmt', args: [{ op: 'ref', ref: s.ref }], params }, class: 'transformed', note: 'number re-formatted' });
    return out;
  },
  fixtures: [
    {
      name: 'grouped currency with 2 decimals from a plain typed amount',
      runs: [
        { value: '1,250.00', inputs: { amount: '1250' } },
        { value: '85.40', inputs: { amount: '85.4' } },
        { value: '48,500.00', inputs: { amount: '48500' } },
      ],
      expect: 'numfmt(input.amount; {"dec":2,"group":",","point":"."})',
    },
    {
      name: 'grouping removed',
      runs: [
        { value: '150000', inputs: { revenue: '150,000' } },
        { value: '1750000', inputs: { revenue: '1,750,000' } },
        { value: '420000', inputs: { revenue: '420000' } },
      ],
      expect: 'numfmt(input.revenue; {"dec":0,"group":"","point":"."})',
    },
    {
      name: 'not a reformat: different number',
      runs: [
        { value: '1,300.00', inputs: { amount: '1250' } },
        { value: '90.00', inputs: { amount: '85.4' } },
      ],
      expect: null,
    },
  ],
};
