// Learned from: ho-a (select / radio labels such as "Prefer not to say", "Self-pay", "Text message (SMS)",
// "Patient illness" sent as enum codes "unknown", "self_pay", "sms", "illness"; and the reverse for UI outcomes:
// response status "insurance_review" shown as "Insurance review"). Pattern class: a client-side enum table that maps
// a human-readable label to an API code (or an API code to a display label). The table is not in any response
// (it lives in the page script), so it is learned from the runs: one entry per observed label.
// Guards against coincidence:
//  - the key must be categorical (fewer distinct values than grid rows — a per-row value is an identifier);
//  - the mapping must be a function on the evidence and produce >= 2 distinct values;
//  - most entries must be lexically related (code is a token/slug of the label or vice versa) — so an unrelated
//    column that happens to partition the rows the same way does not qualify;
//  - an unseen key yields NO value (unknown / flagged), never a default.
import type { Heuristic, Candidate, ObsView } from '../../engine/heuristic.ts';
import type { Expr, SourceRef } from '../../engine/types.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.label-code-map';
const MAX_KEYS = 12;

const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const flat = (s: string) => toks(s).join('');
/** code and label are lexically related: one's alnum form contains the other's, or they share a token (len>=3) */
export function related(a: string, b: string): boolean {
  const fa = flat(a), fb = flat(b);
  if (!fa || !fb) return false;
  if (fa.includes(fb) || fb.includes(fa)) return true;
  const tb = new Set(toks(b).filter((t) => t.length >= 3));
  return toks(a).some((t) => t.length >= 3 && tb.has(t));
}

type Keyed = { key: string; value: string; row: string };

function learnMap(items: Keyed[]): Record<string, string> | undefined {
  const map: Record<string, string> = {};
  for (const it of items) {
    if (it.key === '') return undefined;
    if (it.key in map && map[it.key] !== it.value) return undefined; // not a function
    map[it.key] = it.value;
  }
  const keys = Object.keys(map);
  if (keys.length < 2 || keys.length > MAX_KEYS) return undefined;
  if (new Set(Object.values(map)).size < 2) return undefined;
  const rows = new Set(items.map((i) => i.row)).size;
  if (keys.length >= rows) return undefined; // per-row unique: an identifier, not a category
  // an enum table maps WORDS to WORDS; an identity entry or digit-only keys/values mean a format transform
  // (separators, padding), which a table would only memorize
  if (keys.some((k) => map[k] === k)) return undefined;
  if (keys.some((k) => !/[A-Za-z]{2}/.test(k) || !/[A-Za-z]{2}/.test(map[k]))) return undefined;
  const rel = keys.filter((k) => related(k, map[k])).length;
  if (rel * 2 <= keys.length) return undefined; // most entries must look like label <-> code
  return map;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'A field is a client-side enum translation of a categorical grid input or earlier response value (display label ↔ API code, e.g. "Self-pay" → "self_pay", "insurance_review" → "Insurance review"); the table is learned from the runs, entries must be lexically related, unseen keys stay unknown.',
  register() {
    registerFn({
      name: 'mapValue',
      arity: 1,
      heuristic: ID,
      description: 'look the argument up in params.map (JSON object); unseen key → no value',
      apply: ([k], p) => {
        let m: Record<string, string>;
        try {
          m = typeof p.map === 'string' ? JSON.parse(p.map) : ((p.map ?? {}) as any);
        } catch {
          return undefined;
        }
        return Object.prototype.hasOwnProperty.call(m, k) ? String(m[k]) : undefined;
      },
    });
  },
  propose(f) {
    const out: Candidate[] = [];
    const o = f.obs[0];
    const push = (arg: Expr, map: Record<string, string>, note: string) =>
      out.push({ expr: { op: 'fn', fn: 'mapValue', args: [arg], params: { map: JSON.stringify(map) } }, class: 'transformed', note });
    // (a) categorical grid inputs
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      if (iv.secret) continue;
      const items: Keyed[] = [];
      let ok = true;
      for (const x of f.obs) {
        const v = x.run.inputs[name];
        if (!v || v.secret || v.value == null) {
          ok = false;
          break;
        }
        items.push({ key: String(v.value), value: x.value, row: x.run.rowId });
      }
      const map = ok ? learnMap(items) : undefined;
      if (map) push({ op: 'input', name }, map, 'enum label → code (learned table)');
    }
    // (b) categorical values of earlier responses (e.g. status code → display label for outcomes)
    const refs = new Map<string, SourceRef>();
    for (const s of o.sources) if (s.ref.kind === 'resp' && s.ref.loc !== 'json' && s.ref.loc !== 'raw' && s.value.length <= 40) refs.set(JSON.stringify(s.ref), s.ref);
    for (const ref of refs.values()) {
      const items: Keyed[] = [];
      let ok = true;
      for (const x of f.obs) {
        const v = x.ctx.lookup(ref);
        if (v === undefined) {
          ok = false;
          break;
        }
        items.push({ key: v, value: x.value, row: x.run.rowId });
      }
      const map = ok ? learnMap(items) : undefined;
      if (map) push({ op: 'ref', ref }, map, 'enum code → label (learned table)');
    }
    return out;
  },
  fixtures: [
    {
      name: 'select label → API code, one entry is not a slug',
      runs: [
        { value: 'female', inputs: { sex: 'Female' } },
        { value: 'female', inputs: { sex: 'Female' } },
        { value: 'male', inputs: { sex: 'Male' } },
        { value: 'unknown', inputs: { sex: 'Prefer not to say' } },
        { value: 'unknown', inputs: { sex: 'Prefer not to say' } },
        { value: 'other', inputs: { sex: 'Other' } },
      ],
      expect: 'mapValue(input.sex; {"map":"{\\"Female\\":\\"female\\",\\"Male\\":\\"male\\",\\"Prefer not to say\\":\\"unknown\\",\\"Other\\":\\"other\\"}"})',
    },
    {
      name: 'response code → display label (outcome)',
      runs: [
        { value: 'Insurance review', sources: { 'resp:GET /a/{}#0:body$.status': 'insurance_review' } },
        { value: 'Confirmed', sources: { 'resp:GET /a/{}#0:body$.status': 'confirmed' } },
        { value: 'Confirmed', sources: { 'resp:GET /a/{}#0:body$.status': 'confirmed' } },
      ],
      expect: 'mapValue(resp:GET /a/{}#0:body$.status; {"map":"{\\"insurance_review\\":\\"Insurance review\\",\\"confirmed\\":\\"Confirmed\\"}"})',
    },
    {
      name: 'unrelated column that partitions the rows the same way does not qualify',
      runs: [
        { value: 'x7', inputs: { tier: 'Gold' } },
        { value: 'x7', inputs: { tier: 'Gold' } },
        { value: 'q2', inputs: { tier: 'Silver' } },
      ],
      expect: null,
    },
    {
      name: 'per-row unique key is an identifier, not a category',
      runs: [
        { value: 'self_pay', inputs: { cov: 'Self pay A' } },
        { value: 'insurance', inputs: { cov: 'Insurance B' } },
      ],
      expect: null,
    },
  ],
};
