// Learned from: dev-a (effective date chosen as TODAY / FIRST_OF_NEXT_MONTH / IN_30_DAYS) and dev-b (execution
// date "N days ahead"). Pattern class: a calendar date the client computes from TODAY — a fixed or input-given
// day offset, the first day of a later month, or one rule per value of a categorical grid input (date pickers,
// "start date" presets). Values are recomputed from the replay date, so they never go stale.
import type { Heuristic, Candidate } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.explain.relative-date';
const DAY = 86400000;
const YMD = /^\d{4}-\d{2}-\d{2}$/;

const toMs = (ymd: string) => Date.parse(ymd + 'T00:00:00Z');
const toYmd = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** rule grammar: "+Nd" (N days, may be negative) | "som+Nm" (first day of the month N months later) */
function applyRule(today: string, rule: string): string | undefined {
  if (!YMD.test(today)) return undefined;
  let m = /^([+-]\d+)d$/.exec(rule);
  if (m) return toYmd(toMs(today) + Number(m[1]) * DAY);
  m = /^som\+(\d+)m$/.exec(rule);
  if (m) {
    const d = new Date(toMs(today));
    return toYmd(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + Number(m[1]), 1));
  }
  return undefined;
}

/** all rules that turn `today` into `target` (day offsets within ±400, month starts up to 12 ahead) */
function rulesFor(today: string, target: string): string[] {
  const out: string[] = [];
  const d = Math.round((toMs(target) - toMs(today)) / DAY);
  if (Math.abs(d) <= 400) out.push((d >= 0 ? '+' : '') + d + 'd');
  for (let n = 1; n <= 12; n++) if (applyRule(today, `som+${n}m`) === target) out.push(`som+${n}m`);
  return out;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 3, // v3: one-day evidence marked for review; // v2: dateRuleByKey is partial (unseen preset → unknown, not wrong)
  kind: 'explainer',
  description:
    'A YYYY-MM-DD field is computed from the request date: today plus a numeric grid input (days), today plus a fixed offset, the first of a later month, or one such rule per value of a categorical grid input. Unseen categories evaluate to unknown.',
  register() {
    registerFn({
      name: 'dateRule',
      arity: 1,
      heuristic: ID,
      description: 'apply params.rule ("+Nd" | "som+Nm") to a YYYY-MM-DD date',
      apply: ([today], p) => applyRule(today, String(p.rule ?? '')),
    });
    registerFn({
      name: 'datePlusDays',
      arity: 2,
      heuristic: ID,
      description: 'YYYY-MM-DD date plus a whole number of days given by the second argument',
      apply: ([today, n]) => (YMD.test(today) && /^-?\d+$/.test(n.trim()) ? toYmd(toMs(today) + Number(n) * DAY) : undefined),
    });
    registerFn({
      name: 'dateRuleByKey',
      arity: 2,
      partial: true,
      heuristic: ID,
      description: 'apply the rule params.map[key] to a YYYY-MM-DD date (unknown key → no value)',
      apply: ([today, key], p) => {
        const map = (p.map ?? {}) as unknown as Record<string, string>;
        const r = typeof map === 'string' ? (JSON.parse(map) as Record<string, string>)[key] : map[key];
        return r === undefined ? undefined : applyRule(today, r);
      },
    });
  },
  propose(f) {
    if (!f.obs.every((o) => YMD.test(o.value))) return [];
    // all runs recorded on ONE calendar day cannot separate "+7 days" from "next Monday" or business-day rules
    const oneDay = new Set(f.obs.map((o) => toYmd(o.req.t))).size === 1;
    const tag = (c: Candidate): Candidate => (oneDay ? { ...c, note: 'review: all runs were recorded on one day — weekday / business-day rules cannot be told apart; rerun on another day' } : c);
    const today = (t: number) => toYmd(t);
    const clock = { op: 'clock', format: 'ymd' } as const;
    const out: Candidate[] = [];
    const o = f.obs[0];
    // (a) numeric input = day offset
    for (const [name, iv] of Object.entries(o.run.inputs)) {
      if (iv.secret || iv.value == null) continue;
      const d = Math.round((toMs(o.value) - toMs(today(o.req.t))) / DAY);
      if (/^-?\d+$/.test(String(iv.value).trim()) && Number(iv.value) === d)
        out.push({ expr: { op: 'fn', fn: 'datePlusDays', args: [clock, { op: 'input', name }] }, class: 'clock', note: 'today + input days' });
    }
    // (b) one rule for every run
    const common = f.obs.map((x) => rulesFor(today(x.req.t), x.value)).reduce((a, b) => a.filter((r) => b.includes(r)));
    for (const rule of prefer(common, f.obs.map((x) => x.value)).filter((r) => r !== '+0d')) out.push( // "+0d" is the plain clock (core)
{ expr: { op: 'fn', fn: 'dateRule', args: [clock], params: { rule } }, class: 'clock' });
    // (c) one rule per value of a low-cardinality categorical input
    for (const name of Object.keys(o.run.inputs)) {
      const groups = new Map<string, typeof f.obs>();
      let ok = true;
      for (const x of f.obs) {
        const iv = x.run.inputs[name];
        if (!iv || iv.secret || iv.value == null || /^-?\d+$/.test(String(iv.value).trim())) {
          ok = false;
          break;
        }
        const k = String(iv.value);
        (groups.get(k) ?? groups.set(k, []).get(k)!).push(x);
      }
      if (!ok || groups.size < 2 || groups.size > 8) continue;
      const rows = new Set(f.obs.map((x) => x.run.rowId)).size;
      if (groups.size >= rows) continue; // a per-row unique value is an identifier, not a category
      const map: Record<string, string> = {};
      for (const [k, xs] of groups) {
        const rs = xs.map((x) => rulesFor(today(x.req.t), x.value)).reduce((a, b) => a.filter((r) => b.includes(r)));
        const pick = prefer(rs, xs.map((x) => x.value))[0];
        if (!pick) {
          ok = false;
          break;
        }
        map[k] = pick;
      }
      if (!ok || new Set(Object.values(map)).size < 2) continue;
      out.push({ expr: { op: 'fn', fn: 'dateRuleByKey', args: [clock, { op: 'input', name }], params: { map: JSON.stringify(map) } }, class: 'clock', note: 'date preset chosen by input' });
    }
    return out.map(tag);
  },
  fixtures: [
    {
      name: 'today + input days',
      runs: [
        { value: '2026-11-29', inputs: { daysAhead: '5' }, t: Date.parse('2026-11-24T10:00:00Z') },
        { value: '2026-12-08', inputs: { daysAhead: '14' }, t: Date.parse('2026-11-24T10:00:00Z') },
      ],
      expect: 'datePlusDays(clock:ymd, input.daysAhead)',
    },
    {
      name: 'preset chosen by a categorical input',
      runs: [
        { value: '2026-11-24', inputs: { start: 'NOW', r: '1' }, t: Date.parse('2026-11-24T10:00:00Z') },
        { value: '2026-11-25', inputs: { start: 'NOW', r: '2' }, t: Date.parse('2026-11-25T10:00:00Z') },
        { value: '2026-12-01', inputs: { start: 'NEXT_MONTH', r: '3' }, t: Date.parse('2026-11-24T10:00:00Z') },
        { value: '2026-12-01', inputs: { start: 'NEXT_MONTH', r: '4' }, t: Date.parse('2026-11-25T10:00:00Z') },
        { value: '2026-12-24', inputs: { start: 'PLUS30', r: '5' }, t: Date.parse('2026-11-24T10:00:00Z') },
        { value: '2026-12-25', inputs: { start: 'PLUS30', r: '6' }, t: Date.parse('2026-11-25T10:00:00Z') },
      ],
      expect: 'dateRuleByKey(clock:ymd, input.start; {"map":"{\\"NOW\\":\\"+0d\\",\\"NEXT_MONTH\\":\\"som+1m\\",\\"PLUS30\\":\\"+30d\\"}"})',
    },
    {
      name: 'unrelated dates stay flagged',
      runs: [
        { value: '2019-03-02', inputs: { x: 'a' }, t: Date.parse('2026-11-24T10:00:00Z') },
        { value: '2021-07-19', inputs: { x: 'b' }, t: Date.parse('2026-11-24T10:00:00Z') },
      ],
      expect: null,
    },
  ],
};

/** tie-break when several rules fit: a target that is always the 1st of a month prefers the month-start rule;
 *  otherwise the day offset (simplest) wins */
function prefer(rules: string[], targets: string[]): string[] {
  const firsts = targets.every((t) => t.endsWith('-01'));
  return [...rules].sort((a, b) => score(a) - score(b));
  function score(r: string) {
    return r.startsWith('som') ? (firsts ? 0 : 2) : 1;
  }
}
