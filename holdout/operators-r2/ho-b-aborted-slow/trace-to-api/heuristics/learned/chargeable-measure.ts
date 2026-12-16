// Learned from: ho-b-20261124 (a freight quote request carries a "chargeable" quantity computed in the browser
// from two typed numbers: the larger of the actual weight and the volume converted at a standard ratio, rounded up
// — air: max(kg, m³ × 167) rounded up to 0.5 kg; sea LCL: max(t, m³) "weight-or-measure"). Pattern class: billing
// quantity = max(actual, volumetric) — used by freight, courier and parcel APIs. Only industry-standard ratios and
// rounding steps are tried (no fitted constants), and both sides of the max must win in some run (evidence that the
// rule matters, not a coincidence with one input).
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.chargeable-measure';

/** [scale of actual, scale of volume] — kg vs m³ (air 1:167 / 1:6000 cm³, road 1:333, courier 1:200 / 1:250), t vs m³ (W/M 1:1) */
const RATIOS: [number, number][] = [
  [1, 167],
  [1, 1000 / 6],
  [1, 200],
  [1, 250],
  [1, 333],
  [0.001, 1],
];
const STEPS = [0, 0.5, 1];

const num = (s: string | undefined) => (s !== undefined && /^\s*\d+(\.\d+)?\s*$/.test(s) ? Number(s) : undefined);
const fmt = (n: number) => String(Number(n.toFixed(6)));
function calc(a: number, b: number, ka: number, kb: number, step: number) {
  const x = Math.max(a * ka, b * kb);
  const r = Number(x.toFixed(9));
  return step ? Math.ceil(r / step - 1e-9) * step : r;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A numeric field equals max(actual × ka, volume × kb) rounded up to a step, for two numeric grid inputs and a standard actual:volume ratio (kg:m³ 167, 166.7, 200, 250, 333; t:m³ 1) — e.g. chargeable weight or revenue tons. Both sides of the max must win in some run.',
  register() {
    registerFn({
      name: 'chargeable',
      arity: 2,
      heuristic: ID,
      description: 'max(arg1 × params.ka, arg2 × params.kb), rounded up to params.step (0 = no rounding)',
      apply: ([a, b], p) => {
        const x = num(a), y = num(b);
        if (x === undefined || y === undefined || typeof p.ka !== 'number' || typeof p.kb !== 'number' || typeof p.step !== 'number') return undefined;
        return fmt(calc(x, y, p.ka, p.kb, p.step));
      },
    });
  },
  propose(f) {
    const o = f.obs[0];
    if (num(o.value) === undefined || f.obs.length < 3) return [];
    const names = Object.keys(o.run.inputs).filter((n) => !o.run.inputs[n].secret);
    for (const an of names)
      for (const bn of names) {
        if (an === bn) continue;
        for (const [ka, kb] of RATIOS)
          for (const step of STEPS) {
            let aWins = false, bWins = false, ok = true;
            for (const x of f.obs) {
              const a = num(String(x.run.inputs[an]?.value ?? '')), b = num(String(x.run.inputs[bn]?.value ?? ''));
              if (a === undefined || b === undefined || fmt(calc(a, b, ka, kb, step)) !== fmt(Number(x.value))) {
                ok = false;
                break;
              }
              if (a * ka > b * kb) aWins = true;
              else if (b * kb > a * ka) bWins = true;
            }
            if (ok && aWins && bWins)
              // first standard ratio/step that explains every run: one answer, no competing near-identical ratios
              return [{ expr: { op: 'fn', fn: 'chargeable', args: [{ op: 'input', name: an }, { op: 'input', name: bn }], params: { ka, kb, step } }, class: 'transformed', note: 'max(actual, volumetric) quantity' }] as Candidate[];
          }
      }
    return [];
  },
  fixtures: [
    {
      name: 'air chargeable weight, both sides win',
      runs: [
        { value: '518', inputs: { kg: '420', cbm: '3.1' } },
        { value: '260', inputs: { kg: '260', cbm: '0.9' } },
        { value: '100.5', inputs: { kg: '75', cbm: '0.6' } },
      ],
      expect: 'chargeable(input.kg, input.cbm; {"ka":1,"kb":167,"step":0.5})',
    },
    {
      name: 'weight-or-measure in tons',
      runs: [
        { value: '6.2', inputs: { kg: '1850', cbm: '6.2' } },
        { value: '5', inputs: { kg: '5000', cbm: '2' } },
        { value: '9.5', inputs: { kg: '3200', cbm: '9.5' } },
      ],
      expect: 'chargeable(input.kg, input.cbm; {"ka":0.001,"kb":1,"step":0})',
    },
    {
      name: 'volume side never wins: plain input explains it, no rule claimed',
      runs: [
        { value: '420', inputs: { kg: '420', cbm: '0.1' } },
        { value: '260', inputs: { kg: '260', cbm: '0.2' } },
      ],
      expect: 'input.kg',
    },
  ],
};
