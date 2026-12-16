// Learned from: pub-aos (a storefront whose browser code builds "Basic " + base64(username ":" password) itself and
// sends it in an Authorization header and inside request bodies, after the user signs in).
// Pattern class: HTTP Basic credentials computed client-side (RFC 7617). The value is base64 of "<user>:<secret>",
// optionally prefixed by the scheme name. The user part must be explained by an earlier response/request value or a
// grid input, the secret part by a grid input (secret inputs need `--grid` so the engine can verify them in memory).
// Replay rebuilds the header from the same sources, so a freshly registered user gets fresh credentials.
import type { Heuristic, Candidate, FieldContext, ObsView } from '../../engine/heuristic.ts';
import type { Expr } from '../../engine/types.ts';
import { evaluate, matches } from '../../engine/expr.ts';
import { correlate, input } from '../core/explainers.ts';

const ID = 'learned.explain.basic-credentials';
const MAX_EACH = 6;

/** "Basic dXNlcjpwYXNz" -> { prefix: "Basic ", user: "user", pass: "pass" } */
export function splitBasic(v: string): { prefix: string; user: string; pass: string } | undefined {
  const m = /^((?:Basic|basic|BASIC)\s+)?([A-Za-z0-9+/]{4,}={0,2})$/.exec(v);
  if (!m || m[2].length % 4) return undefined;
  const dec = Buffer.from(m[2], 'base64').toString('utf8');
  if (Buffer.from(dec, 'utf8').toString('base64') !== m[2]) return undefined; // not canonical base64 of utf8 text
  if (/[\u0000-\u001f\u007f�]/.test(dec)) return undefined;
  const i = dec.indexOf(':');
  if (i <= 0 || i === dec.length - 1) return undefined;
  return { prefix: m[1] ?? '', user: dec.slice(0, i), pass: dec.slice(i + 1) };
}

const verified = (e: Expr, obs: ObsView[], vals: string[]) => obs.every((o, i) => matches(evaluate(e, o.ctx), vals[i]));
const sub = (f: FieldContext, vals: string[]): FieldContext => ({ ...f, field: f.field + '#part', obs: f.obs.map((o, i) => ({ ...o, value: vals[i] })) });
const hasCheck = (e: Expr, o: ObsView) => evaluate(e, o.ctx).kind !== 'value';

/** verified explanations of one credential part, best first (grid input, then an earlier response, then an earlier request) */
function explainPart(f: FieldContext, vals: string[], allowRefs: boolean): Expr[] {
  const fc = sub(f, vals);
  const got: Candidate[] = [];
  try {
    got.push(...(input.propose?.(fc) ?? []));
  } catch {}
  if (allowRefs)
    try {
      got.push(...(correlate.propose?.(fc) ?? []));
    } catch {}
  const score = (c: Candidate) => {
    const s = JSON.stringify(c.expr);
    if (c.expr.op === 'input') return 0;
    if (s.includes('"kind":"resp"')) return 1;
    return 2;
  };
  const seen = new Set<string>();
  const out: { e: Expr; s: number }[] = [];
  for (const c of got) {
    const k = JSON.stringify(c.expr);
    if (seen.has(k)) continue;
    seen.add(k);
    if (!verified(c.expr, fc.obs, vals)) continue;
    // the value goes through base64: every part must evaluate to a concrete value (no format-only checks)
    if (fc.obs.some((o) => hasCheck(c.expr, o))) continue;
    out.push({ e: c.expr, s: score(c) });
  }
  return out.sort((a, b) => a.s - b.s).slice(0, MAX_EACH).map((x) => x.e);
}

export function proposeBasic(f: FieldContext): Candidate[] {
  const parts = f.obs.map((o) => splitBasic(o.value));
  if (parts.some((p) => !p)) return [];
  const ps = parts as { prefix: string; user: string; pass: string }[];
  if (new Set(ps.map((p) => p.prefix)).size !== 1) return [];
  // credentials that never change are just a constant header: nothing to learn
  if (new Set(f.obs.map((o) => o.value)).size < 2) return [];
  const users = explainPart(f, ps.map((p) => p.user), true);
  const passes = explainPart(f, ps.map((p) => p.pass), false); // the secret half must come from the grid
  const out: Candidate[] = [];
  for (const u of users)
    for (const p of passes) {
      const inner: Expr = { op: 'fn', fn: 'b64', args: [{ op: 'concat', parts: [u, { op: 'const', value: ':' }, p] }] };
      const expr: Expr = ps[0].prefix ? { op: 'concat', parts: [{ op: 'const', value: ps[0].prefix }, inner] } : inner;
      out.push({ expr, class: 'transformed', note: 'HTTP Basic credentials built client-side' });
    }
  return out;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'explainer',
  description:
    'HTTP Basic credentials computed in the browser: the field is [scheme +] base64("<user>:<secret>") where the user part comes from a grid input or an earlier response/request and the secret part is a grid input (verified in memory via --grid).',
  propose(f) {
    return proposeBasic(f);
  },
  fixtures: [
    {
      name: 'Basic header from user + password inputs',
      field: 'header.authorization',
      runs: [
        { value: 'Basic ' + Buffer.from('alice:s3cretA').toString('base64'), inputs: { user: 'alice', password: 's3cretA' } },
        { value: 'Basic ' + Buffer.from('bob:pw-B-22').toString('base64'), inputs: { user: 'bob', password: 'pw-B-22' } },
      ],
      expect: '"Basic " + b64(input.user + ":" + input.password)',
    },
    {
      name: 'user part taken from an earlier response',
      field: 'header.authorization',
      runs: [
        { value: 'Basic ' + Buffer.from('u-7781a:Pw1x').toString('base64'), inputs: { password: 'Pw1x' }, sources: { 'resp:POST /api/register#0:body$.login': 'u-7781a' } },
        { value: 'Basic ' + Buffer.from('u-9q2zz:Zz9y').toString('base64'), inputs: { password: 'Zz9y' }, sources: { 'resp:POST /api/register#0:body$.login': 'u-9q2zz' } },
      ],
      expect: '"Basic " + b64(resp:POST /api/register#0:body$.login + ":" + input.password)',
    },
    {
      name: 'secret half not from the grid stays flagged',
      field: 'header.authorization',
      runs: [
        { value: 'Basic ' + Buffer.from('alice:k8Hd2').toString('base64'), inputs: { user: 'alice' }, sources: { 'resp:GET /api/key#0:body$.k': 'k8Hd2' } },
        { value: 'Basic ' + Buffer.from('bob:Q1w9e').toString('base64'), inputs: { user: 'bob' }, sources: { 'resp:GET /api/key#0:body$.k': 'Q1w9e' } },
      ],
      expect: null,
    },
    {
      name: 'random base64 is not credentials',
      field: 'header.x-token',
      runs: [
        { value: 'Basic ' + Buffer.from('nouser').toString('base64'), inputs: { user: 'alice', password: 'nouser' } },
        { value: 'Basic ' + Buffer.from('other1').toString('base64'), inputs: { user: 'bob', password: 'other1' } },
      ],
      expect: null,
    },
  ],
};
